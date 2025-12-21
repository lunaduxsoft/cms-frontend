import { useState, useEffect, useMemo, useCallback } from "react";
import { getRequest } from "@/utils/api-functions";
import {
  ConfiguredFormType,
  SelectedForm,
  AvailableFormType,
} from "@/data/interfaces/form-rules.interface";

export const useFormTypeConfiguration = (
  data: any[] | undefined,
  onSave: (payload: any[]) => void
) => {
  const [configuredTypes, setConfiguredTypes] = useState<ConfiguredFormType[]>(
    []
  );
  const [availableFormTypes, setAvailableFormTypes] = useState<
    AvailableFormType[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [configuringType, setConfiguringType] =
    useState<ConfiguredFormType | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const configuredTypeIds = useMemo(
    () => new Set(configuredTypes.map((ct) => ct.id)),
    [configuredTypes]
  );

  useEffect(() => {
    const fetchFormTypesAndForms = async () => {
      setLoading(true);
      try {
        const response = await getRequest(`/form-type/get-forms/list`);
        if (!response.success) throw new Error("Failed to fetch form types");
        const responseData = response.data.data;
        const formattedFormTypes: AvailableFormType[] = responseData.map(
          (item: any) => ({
            id: item.id,
            name: item.name,
            forms: item.forms.map((form: any) => ({
              id: form.id.toString(),
              name: form.name,
            })),
          })
        );
        setAvailableFormTypes(formattedFormTypes);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFormTypesAndForms();
  }, []);

  useEffect(() => {
    if (data && availableFormTypes.length > 0) {
      const initialConfig = data
        .map((item, index) => {
          const formType = availableFormTypes.find(
            (ft) => ft.id === item.form_type.id
          );
          return {
            id: item.form_type.id,
            name: formType?.name || "Unknown",
            sequence_order: item.sequence_order || index + 1,
            selected_forms: (item.form_mapping || []).map(
              (fm: any, formIndex: number) => ({
                form_id: fm.form.id,
                name: fm.form.name,
                sequence_order: fm.sequence_order || formIndex + 1,
              })
            ),
            all_available_forms_for_type: formType?.forms || [],
          };
        })
        .sort((a, b) => a.sequence_order - b.sequence_order);
      setConfiguredTypes(initialConfig);
    }
  }, [data, availableFormTypes]);

  const triggerSave = useCallback(
    (newConfiguredTypes: ConfiguredFormType[]) => {
      const payload = newConfiguredTypes.map((ct, index) => ({
        form_type: { id: ct.id, name: ct.name },
        is_default: false,
        sequence_order: index + 1,
        form_mapping: ct.selected_forms.map((sf, formIndex) => ({
          form: { id: sf.form_id, name: sf.name },
          sequence_order: formIndex + 1,
        })),
      }));
      onSave(payload);
    },
    [onSave]
  );

  const handleCheckboxChange = (
    type: ConfiguredFormType | AvailableFormType,
    checked: boolean
  ) => {
    let newConfiguredTypes;

    if (checked) {
      if (!configuredTypes.some((ct) => ct.id === type.id)) {
        const newType: ConfiguredFormType = {
          id: type.id,
          name: type.name,
          sequence_order: configuredTypes.length + 1,
          selected_forms: [],
          all_available_forms_for_type: "forms" in type ? type.forms : [],
        };
        newConfiguredTypes = [...configuredTypes, newType];
      } else {
        newConfiguredTypes = [...configuredTypes];
      }
    } else {
      newConfiguredTypes = configuredTypes.filter((ct) => ct.id !== type.id);
    }
    const resequenced = newConfiguredTypes.map((t, i) => ({
      ...t,
      sequence_order: i + 1,
    }));
    setConfiguredTypes(resequenced);
    triggerSave(resequenced);
  };

  const openConfigureModal = (type: ConfiguredFormType) => {
    setConfiguringType(type);
    setIsModalOpen(true);
  };

  const handleSaveFormsForType = (newSelectedForms: SelectedForm[]) => {
    if (!configuringType) return;
    const newConfiguredTypes = configuredTypes.map((ct) =>
      ct.id === configuringType.id
        ? { ...ct, selected_forms: newSelectedForms }
        : ct
    );
    setConfiguredTypes(newConfiguredTypes);
    triggerSave(newConfiguredTypes);
  };

  const handleDragStart = (index: number) => setDraggedIndex(index);
  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    const newList = [...configuredTypes];
    const [draggedItem] = newList.splice(draggedIndex, 1);
    newList.splice(targetIndex, 0, draggedItem);
    const resequencedList = newList.map((item, index) => ({
      ...item,
      sequence_order: index + 1,
    }));
    setConfiguredTypes(resequencedList);
    triggerSave(resequencedList);
    setDraggedIndex(null);
  };
  const handleDragEnd = () => setDraggedIndex(null);

  const allAvailableTypesToShow = useMemo(
    () => availableFormTypes.filter((type) => !configuredTypeIds.has(type.id)),
    [availableFormTypes, configuredTypeIds]
  );

  return {
    configuredTypes,
    loading,
    error,
    isModalOpen,
    configuringType,
    draggedIndex,
    allAvailableTypesToShow,
    handleCheckboxChange,
    openConfigureModal,
    handleSaveFormsForType,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
    setIsModalOpen,
  };
};
