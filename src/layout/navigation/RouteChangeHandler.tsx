import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { resetToNormal, setActiveView } from "@/store/sidebar/navigationSlice";
import { AppDispatch } from "@/store/store";

const useAppDispatch: () => AppDispatch = useDispatch;

const RouteChangeHandler = () => {
  const location = useLocation();
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(resetToNormal());
    dispatch(setActiveView(0));
  }, [location.pathname, dispatch]);

  return null;
};

export default RouteChangeHandler;
