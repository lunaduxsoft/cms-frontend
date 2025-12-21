import { useState, useMemo, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { postRequestUnauth } from "@/utils/api-functions";
import { fetchUser } from "@/store/auth/authSlice";
import { encryptText } from "@/utils/encryption";
import { toastApi } from "@/components/toast/ToastProvider";

export const useLogin = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state: RootState) => state.auth.user);

  // React Hook Form setup
  const {
    register,
    handleSubmit,
    watch,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm();

  // Captcha states
  const [captchaId, setCaptchaId] = useState<string | null>(null);
  const [captchaSvg, setCaptchaSvg] = useState<string | null>(null);
  const [isCaptchaLoading, setIsCaptchaLoading] = useState(false);

  const LOCAL_STORAGE_KEY = "loginAttempts";

  /** ---------- LocalStorage Helpers ---------- **/
  const getAttemptsForEmail = (email: string): number => {
    try {
      const mapRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!mapRaw) return 0;
      const map = JSON.parse(mapRaw) as Record<string, number>;
      return map[email?.toLowerCase()] || 0;
    } catch {
      return 0;
    }
  };

  const setAttemptsForEmail = (email: string, attempts: number) => {
    try {
      const mapRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
      const map: Record<string, number> = mapRaw ? JSON.parse(mapRaw) : {};
      const key = email?.toLowerCase();
      if (!key) return;
      if (attempts <= 0) delete map[key];
      else map[key] = attempts;
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // ignore
    }
  };

  const incrementAttempts = (email: string) => {
    const current = getAttemptsForEmail(email);
    setAttemptsForEmail(email, current + 1);
    return current + 1;
  };

  const resetAttempts = (email: string) => setAttemptsForEmail(email, 0);

  /** ---------- Captcha ---------- **/
  const emailValue: string = watch("email_id");

  const captchaRequired = useMemo(() => {
    if (!emailValue) return false;
    return getAttemptsForEmail(emailValue) >= 3 || Boolean(captchaId);
  }, [emailValue, captchaId]);

  const fetchCaptcha = async (email: string) => {
    if (!email) return;
    try {
      setIsCaptchaLoading(true);
      const res = await postRequestUnauth("/authentication/generate-captcha", {
        email_id: email,
      });
      if (res.success && res.data?.data) {
        setCaptchaId(res.data.data.captchaId);
        setCaptchaSvg(res.data.data.image);
      }
    } finally {
      setIsCaptchaLoading(false);
    }
  };

  /** ---------- Effects ---------- **/
  useEffect(() => {
    if (user) navigate("/dashboard");
    else if (!user) dispatch(fetchUser());
  }, [dispatch, user, , navigate]);

  useEffect(() => {
    if (emailValue && getAttemptsForEmail(emailValue) >= 3 && !captchaSvg)
      fetchCaptcha(emailValue);

    if (emailValue && getAttemptsForEmail(emailValue) < 3) {
      setCaptchaId(null);
      setCaptchaSvg(null);
      clearErrors("captchaInput");
    }
  }, [emailValue]);

  /** ---------- Submit ---------- **/
  const onSubmit = async (data: any) => {
    try {
      if (captchaRequired && !data.captchaInput) {
        setError("captchaInput", {
          type: "required",
          message: "Captcha is required",
        });
        return;
      }

      const { captchaInput, ...restData } = data || {};
      let encryptedEmail, encryptedPassword;

      if (restData?.email_id)
        encryptedEmail = encryptText(String(restData.email_id));
      if (restData?.password)
        encryptedPassword = encryptText(String(restData.password));

      const payload = {
        ...restData,
        ...(encryptedEmail ? { email_id: encryptedEmail } : {}),
        ...(encryptedPassword ? { password: encryptedPassword } : {}),
        ...(captchaRequired && captchaId
          ? { captcha_input: captchaInput, captcha_id: captchaId }
          : {}),
      };

      const response = await postRequestUnauth(
        "/authentication/log-in",
        payload
      );
      if (response.success && response.data?.data?.id) {
        const userId = response.data.data.id;
        localStorage.setItem("userId", userId);
        await dispatch(fetchUser(userId)).unwrap();
        resetAttempts(emailValue);
        setCaptchaId(null);
        setCaptchaSvg(null);
        toastApi.success("Login successful!");
        const params = new URLSearchParams(location.search);
        const redirectTo = params.get("redirectTo");
        navigate(redirectTo ? decodeURIComponent(redirectTo) : "/dashboard");
      } else {
        throw new Error(response.error || "Login failed. Please try again.");
      }
    } catch (error: any) {
      const message = error?.message || "An unexpected error occurred.";
      const isInvalidCaptcha = message.toLowerCase().includes("captcha");

      if (emailValue) {
        let captchaFetched = false;
        if (isInvalidCaptcha) {
          await fetchCaptcha(emailValue);
          captchaFetched = true;
          setError("captchaInput", {
            type: "validate",
            message: "Invalid captcha. Please try again.",
          });
        }
        const updatedAttempts = incrementAttempts(emailValue);
        if (!captchaFetched && updatedAttempts >= 3)
          await fetchCaptcha(emailValue);
      }

      toastApi.error(message);
    }
  };

  return {
    register,
    handleSubmit,
    onSubmit,
    errors,
    isSubmitting,
    captchaRequired,
    captchaSvg,
    captchaId,
    isCaptchaLoading,
    fetchCaptcha,
    emailValue,
  };
};
