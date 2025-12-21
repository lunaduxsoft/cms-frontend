import React, { useState, useRef, useEffect } from "react";
import Container from "@/components/ui/custom/container";
import AlertMessage from "@/components/ui/custom/alert";
import PageTitle from "@/components/ui/custom/page-title";
import MainView from "./MainView";
import ChangePassword from "./ChangePassword";
import MyAccountSkeleton from "@/components/ui/skeleton/MyAccountSkeleton";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchUser } from "@/store/auth/authSlice";

const MyAccount: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, loading } = useSelector((state: RootState) => state.auth);
  const [changePasswordModal, setChangePasswordModal] =
    useState<boolean>(false);
  const formRef = useRef<HTMLFormElement>(null);

  const openChangePasswordModal = () => {
    setChangePasswordModal(true);
  };

  const closeChangePasswordModal = () => {
    setChangePasswordModal(false);
  };

  useEffect(() => {
    dispatch(fetchUser());
  }, [dispatch]);

  return (
    <>
      <Container className="overflow-y-auto h-full pr-4">
        <div>
          <PageTitle>My Account</PageTitle>
          <AlertMessage className="mt-2 mb-6">
            Manage your profile details, change your password, and view assigned
            roles and groups.
          </AlertMessage>
        </div>
        {loading || !user ? (
          <MyAccountSkeleton />
        ) : (
          <MainView user={user} onOpenSheet={openChangePasswordModal} />
        )}
      </Container>
      <ChangePassword
        isOpen={changePasswordModal}
        onClose={closeChangePasswordModal}
        formRef={formRef}
      />
    </>
  );
};

export default MyAccount;
