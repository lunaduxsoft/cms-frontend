import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { getRequest } from "@/utils/api-functions";
import { MasterDataItem, MasterKey } from "@/data/interfaces/shared.interface";
import { handleError } from "@/utils/shared.utils";
import { useLazyGetAllDepartmentGroupsQuery } from "@/store/workspace_settings/team/departmentGroupSlice";

interface OptionType {
  id: string;
  label: string;
  value: string;
}

export const useTaskListFormTypes = () => {
  const dispatch = useDispatch<AppDispatch>();

  const [formNames, setFormNames] = useState<OptionType[]>([]);
  const [loadingFormNames, setLoadingFormNames] = useState(false);
  const [selectedFormTypeId, setSelectedFormTypeId] = useState<string>("");
  const [groups, setGroups] = useState<OptionType[]>([]);

  const [triggerGetAllDepartmentGroups] = useLazyGetAllDepartmentGroupsQuery();

  const formTypes = useSelector(
    (state: RootState) => state.masterList.data.FormType
  ) as MasterDataItem[];

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "FormType" as MasterKey }));
  }, [dispatch]);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const response = await triggerGetAllDepartmentGroups().unwrap();
        const data = response?.data || [];
        setGroups(
          data.map((g: any) => ({
            id: g.id,
            label: g.name,
            value: g.id,
          }))
        );
      } catch (err) {
        handleError(err);
      }
    };

    fetchGroups();
  }, [triggerGetAllDepartmentGroups]);

  const fetchFormNames = useCallback(async (formTypeId: string) => {
    if (!formTypeId) {
      setFormNames([]);
      return;
    }
    setLoadingFormNames(true);
    try {
      const response = await getRequest(`/forms/form-type/${formTypeId}`);
      const forms = response?.data?.data || [];
      setFormNames(
        forms.map((f: any) => ({
          id: f.id,
          label: f.name,
          value: f.id,
        }))
      );
    } catch (err) {
      handleError(err);
    } finally {
      setLoadingFormNames(false);
    }
  }, []);

  const handleFormTypeChange = useCallback(
    (formTypeId: string) => {
      setSelectedFormTypeId(formTypeId);
      fetchFormNames(formTypeId);
    },
    [fetchFormNames]
  );

  return {
    formTypes:
      formTypes?.map((ft) => ({
        id: ft.id,
        label: ft.name,
        value: ft.id,
      })) || [],
    formNames,
    groups,
    loadingFormNames,
    selectedFormTypeId,
    handleFormTypeChange,
  };
};
