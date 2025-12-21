import { useState, useEffect } from "react";
import { useSelector, shallowEqual } from "react-redux";
import { useDispatch } from "react-redux";
import { RootState, AppDispatch } from "@/store/store";
import { getRequest } from "@/utils/api-functions";
import { transformApiPermissions } from "@/features/teams/roles/utils/permissionUtils";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { handleError } from "@/utils/shared.utils";

export const usePermissionsData = () => {
  const dispatch: AppDispatch = useDispatch();
  const [allPermissions, setAllPermissions] = useState<any[]>([]);
  const [permissionsMap, setPermissionsMap] = useState<any[]>([]);
  const [isLoadingPermissions, setIsLoadingPermissions] = useState(true);

  const formTypes = useSelector(
    (state: RootState) => state.masterList.data.FormType,
    shallowEqual
  );

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "FormType" }));

    const fetchPermissions = async () => {
      try {
        setIsLoadingPermissions(true);
        const response = await getRequest("/permission");
        const permissionsList = response?.data?.data || response?.data || [];

        if (Array.isArray(permissionsList)) {
          setAllPermissions(permissionsList);
          const transformedData = transformApiPermissions(response);
          setPermissionsMap(transformedData);
        } else {
          setAllPermissions([]);
          setPermissionsMap([]);
        }
      } catch (error) {
        handleError(error);
        setAllPermissions([]);
        setPermissionsMap([]);
      } finally {
        setIsLoadingPermissions(false);
      }
    };

    fetchPermissions();
  }, [dispatch]);

  const isInitialLoading =
    !formTypes || formTypes.length === 0 || isLoadingPermissions;

  return {
    allPermissions,
    permissionsMap,
    isLoadingPermissions,
    formTypes,
    isInitialLoading,
  };
};
