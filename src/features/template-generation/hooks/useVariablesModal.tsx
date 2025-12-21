import { sharedFormsService } from "@/shared/services/sharedForms.service";
import { useEffect, useState, useMemo } from "react";

export const useVariablesModal = (
  isModalOpen: boolean,
  investigationConfig: any,
  noticeConfig: any
) => {
  const [formTypes, setFormTypes] = useState<any[]>([]);
  const [forms, setForms] = useState<any[]>([]);
  const [formFields, setFormFields] = useState<any[]>([]);
  const [formData, setFormData] = useState({ formType: "", formId: "" });

  const [investigationForms, setInvestigationForms] = useState<any[]>([]);
  const [investigationFormFields, setInvestigationFormFields] = useState<any[]>(
    []
  );
  const [investigationData, setInvestigationData] = useState({
    formId: "",
  });

  const [noticeFormFields, setNoticeFormFields] = useState<any[]>([]);

  useEffect(() => {
    if (!isModalOpen) return;
    const load = async () => {
      const res = await sharedFormsService.getFormTypes();
      setFormTypes(res?.data || []);
    };
    load();
  }, [isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return;
    if (!formData.formType) {
      setForms([]);
      return;
    }
    const load = async () => {
      const res = await sharedFormsService.getFormsByFormType(
        formData.formType
      );
      setForms(res?.data || []);
    };
    load();
  }, [formData.formType]);

  useEffect(() => {
    if (!isModalOpen) return;
    if (!formData.formId) {
      setFormFields([]);
      return;
    }
    const load = async () => {
      const res = await sharedFormsService.getFormFields(formData.formId);
      const allFields = res?.pages?.[0]?.formFields || [];
      const validFields = allFields.filter((f: any) => f.field !== null);
      setFormFields(validFields);
    };
    load();
  }, [formData.formId]);

  const investigationFormTypeId = investigationConfig?.data?.form_type_id;
  const investigationMapping = useMemo(
    () =>
      investigationConfig?.data?.investigation_configuration_form_mapping ?? [],
    [investigationConfig?.data?.investigation_configuration_form_mapping]
  );

  const investigationAllowedFormIds = useMemo(
    () => new Set(investigationMapping.map((m: any) => m.form_id)),
    [investigationMapping]
  );

  useEffect(() => {
    if (!isModalOpen) return;
    if (!investigationFormTypeId) {
      setInvestigationForms([]);
      return;
    }
    const load = async () => {
      const res = await sharedFormsService.getFormsByFormType(
        investigationFormTypeId
      );
      const allForms = res?.data || [];
      setInvestigationForms(
        allForms.filter((f: any) => investigationAllowedFormIds.has(f.id))
      );
    };
    load();
  }, [investigationFormTypeId]);

  useEffect(() => {
    if (!isModalOpen) return;
    if (!investigationData.formId) {
      setInvestigationFormFields([]);
      return;
    }
    const load = async () => {
      const res = await sharedFormsService.getFormFields(
        investigationData.formId
      );
      const allFields = res?.pages?.[0]?.formFields || [];
      const validFields = allFields.filter((f: any) => f.field !== null);
      setInvestigationFormFields(validFields);
    };
    load();
  }, [investigationData.formId]);

  const noticeFormId = noticeConfig?.data?.form_id;

  useEffect(() => {
    if (!isModalOpen) return;
    if (!noticeFormId) {
      if (noticeFormFields.length !== 0) setNoticeFormFields([]);
      return;
    }
    const load = async () => {
      const res = await sharedFormsService.getFormFields(noticeFormId);
      const allFields = res?.pages?.[0]?.formFields || [];
      const validFields = allFields.filter((f: any) => f.field !== null);
      setNoticeFormFields(validFields);
    };
    load();
  }, [noticeFormId]);

  const formTypeOptions = formTypes.map((t: any) => ({
    id: t.id,
    name: t.name,
  }));
  const formOptions = forms.map((f: any) => ({
    id: f.id,
    name: f.name,
  }));

  const investigationFormOptions = investigationForms.map((f: any) => ({
    id: f.id,
    name: f.name,
  }));

  const handleFormInputChange = (key: string, val: string) =>
    setFormData((p) => ({ ...p, [key]: val }));

  const handleInvestigationInputChange = (key: string, val: string) =>
    setInvestigationData((p) => ({ ...p, [key]: val }));

  return {
    formData,
    formOptions,
    formTypeOptions,
    formFields,
    handleFormInputChange,

    investigationFormOptions,
    investigationFormFields,
    handleInvestigationInputChange,
    investigationData,

    noticeFormFields,
  };
};
