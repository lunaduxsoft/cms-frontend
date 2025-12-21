import { useState, useEffect, useCallback } from "react";
import { getRequest } from "@/utils/api-functions";
import { handleFetchError } from "@/utils/shared.utils";
import { MdOutlineCoPresent } from "react-icons/md";
import { useGetCaseByIdQuery } from "@/store/case-management/caseManagementApiSlice";

export const useCaseData = (caseId: string | undefined) => {
  const [caseData, setCaseData] = useState<any | null>(null);
  const [formTabs, setFormTabs] = useState<Record<string, any>>({});
  const [formNames, setFormNames] = useState<string[]>([]);
  const [formFields, setFormFields] = useState<any[]>([]);
  const [formsData, setFormsData] = useState<any[]>([]);
  const [fmr1FormSubmissionId, setFmr1FormSubmissionId] = useState<
    string | null
  >(null);
  const [fmr1MappingId, setFmr1MappingId] = useState<string | null>(null);
  const [fmr1FormId, setFmr1FormId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const {
    data: caseRes,
    refetch: refetchCase,
    isFetching: isFetchingCase,
  } = useGetCaseByIdQuery({ id: caseId as string }, { skip: !caseId });

  const mapCaseAndFetchFirstForm = useCallback(async (caseInfo: any) => {
    setCaseData(caseInfo);

    const mappings = caseInfo?.case_form_type_mapping || [];
    if (!mappings.length) {
      setFormNames([]);
      setFormTabs({});
      setFormFields([]);
      setFormsData([]);
      setFmr1FormSubmissionId(null);
      setFmr1MappingId(null);
      setFmr1FormId(null);
      return;
    }

    const tabLabels = mappings.map((item: any) => item.form_type.name);
    setFormNames(tabLabels);
    const formTabMap: Record<string, any> = {};
    tabLabels.forEach(
      (name: any) =>
        (formTabMap[name] = { label: name, icon: MdOutlineCoPresent })
    );
    setFormTabs(formTabMap);

    const [firstMapping] = mappings;
    const caseFormTypeMappingId = firstMapping.id;
    const formTypeId = firstMapping.form_type.id;

    setFmr1MappingId(null);
    setFmr1FormId(null);
    setFmr1FormSubmissionId(null);
    setFormFields([]);
    setFormsData([]);

    try {
      const mappingRes = await getRequest(
        `/get-form-mapping/form-type-mapping/${caseFormTypeMappingId}/${formTypeId}`
      );
      const firstMappingInfo = mappingRes?.data?.data?.[0];
      if (!firstMappingInfo) return;
      const caseFormMappingId = firstMappingInfo.id;
      const formId = firstMappingInfo.form?.id;

      setFmr1MappingId(caseFormMappingId);
      setFmr1FormId(formId);

      const submissionListRes = await getRequest(
        `/case-form-submissions?caseFormMappingId=${caseFormMappingId}`
      );
      const formSubmissions = submissionListRes?.data?.data || [];
      if (!formSubmissions.length || !formSubmissions[0].rows.length) {
        setFormsData(formSubmissions);
        return;
      }
      setFormsData(formSubmissions);

      const formSubmissionId = formSubmissions[0].rows[0].form_submission_id;
      setFmr1FormSubmissionId(formSubmissionId);

      const individualRes = await getRequest(
        `/individual-form-submission/${formSubmissionId}`
      );
      const pages = individualRes?.data?.data?.pages || [];
      if (!pages.length || !pages[0].formFields) return;

      setFormFields(pages[0].formFields);
    } catch (error) {
      handleFetchError(error);
    }
  }, []);

  useEffect(() => {
    setLoading(isFetchingCase);
  }, [isFetchingCase]);

  useEffect(() => {
    if (!caseRes) {
      setCaseData(null);
      setFormNames([]);
      setFormTabs({});
      setFormFields([]);
      setFormsData([]);
      setFmr1FormSubmissionId(null);
      setFmr1MappingId(null);
      setFmr1FormId(null);
      setLoading(false);
      return;
    }

    const caseInfo = caseRes?.data?.data ?? caseRes?.data ?? caseRes;

    setLoading(true);
    mapCaseAndFetchFirstForm(caseInfo).finally(() => setLoading(false));
  }, [caseRes, mapCaseAndFetchFirstForm]);

  const refetchFormFieldsOnly = useCallback(async () => {
    if (!fmr1FormSubmissionId) return;
    try {
      const individualRes = await getRequest(
        `/individual-form-submission/${fmr1FormSubmissionId}`
      );
      const pages = individualRes?.data?.data?.pages || [];
      if (pages.length > 0 && pages[0].formFields) {
        setFormFields(pages[0].formFields);
      }
    } catch (error) {
      handleFetchError(error);
    }
  }, [fmr1FormSubmissionId]);

  const refetch = useCallback(() => {
    refetchCase();
  }, [refetchCase]);

  return {
    caseData,
    formTabs,
    formNames,
    formFields,
    formsData,
    fmr1FormSubmissionId,
    fmr1MappingId,
    fmr1FormId,
    loading,
    refetch,
    refetchFormFieldsOnly,
  };
};
