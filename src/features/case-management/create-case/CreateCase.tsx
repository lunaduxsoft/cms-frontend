import { Card } from "@/components/ui/card";
import { X } from "lucide-react";
import React, { useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import NavigationButtons from "./NavigationButtons";
import ProgressStepper from "@/components/ui/custom/progress-stepper";
import GenerateForm, { GenerateFormRef } from "./GenerateForm";
import { useForm } from "react-hook-form";
import {
  CaseSubmissionPayload,
  EntityHierarchyPayload,
  FormField,
  FormFieldPayload,
  MainFormData,
  RemainingFormDetail,
  RemainingFormEntry,
  Section,
} from "@/data/interfaces/create-case.interface";
import { extractSections } from "@/features/case-management/utils/create-case.utils";
import { useAddCaseMutation } from "@/store/case-management/caseManagementApiSlice";
import { Button } from "@/components/ui/button";
import { FormRendererDF } from "@/components/forms/FormRendererDF";
import { handleError } from "@/utils/shared.utils";
import { toastApi } from "@/components/toast/ToastProvider";
import { FieldMasterType } from "@/data/enums/shared.enums";
import { useCountContext } from "@/contexts/CountContext";
import { Paragraph } from "@/components/ui/custom/typography";

const CreateCase: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isEntitySelectionMode, setIsEntitySelectionMode] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [matchedRule, setMatchedRule] = useState<any | null>(null);
  const [formSections, setFormSections] = useState<Section[]>([]);
  const [selectedEntityHierarchy, setSelectedEntityHierarchy] = useState<
    EntityHierarchyPayload[]
  >([]);
  const [selectedProductTypeId, setSelectedProductTypeId] = useState<
    string | undefined
  >(undefined);
  const initialQuickAddParam = searchParams.get("quickAdd");
  const addCaseType = initialQuickAddParam === "true" ? 1 : 0;
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File[]>>(
    {}
  );
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const generateFormRef = useRef<GenerateFormRef>(null);

  const {
    register,
    control,
    getValues,
    setValue,
    formState: { errors },
    reset,
    trigger,
    watch,
    setError,
    clearErrors,
  } = useForm({ mode: "onChange" });

  const watchedValues = watch();

  const totalSteps = formSections.length;
  const isLastStep = currentStep === totalSteps - 1;
  const [addCase] = useAddCaseMutation();
  const { refreshAllCounts } = useCountContext();

  const handleFormRuleMatched = (rule: any | null) => {
    setMatchedRule(rule);
    if (rule && isEntitySelectionMode) handleEntitySelectionComplete(rule);
  };

  const handleEntitySelectionContinue = () => {
    if (generateFormRef.current) {
      generateFormRef.current.triggerContinue();
    }
  };

  const handleEntitySelectionComplete = (
    data: {
      rule: any | null;
      entityHierarchy: EntityHierarchyPayload[];
      productTypeId: string | undefined;
      addType?: 0 | 1;
    } | null
  ) => {
    const rule = data?.rule || null;
    const entityHierarchy = data?.entityHierarchy || [];
    const productTypeId = data?.productTypeId;

    setMatchedRule(rule);
    setSelectedEntityHierarchy(entityHierarchy);
    setSelectedProductTypeId(productTypeId);
    if (rule && !isEntitySelectionMode) {
      const sections = extractSections(rule);

      setFormSections(sections);
      setIsEntitySelectionMode(false);
      setCurrentStep(0);
    } else if (rule && isEntitySelectionMode) {
      const sections = extractSections(rule);
      setFormSections(sections);
      setIsEntitySelectionMode(false);
      setCurrentStep(0);
      reset();
    }
  };

  const handleNext = async () => {
    if (isEntitySelectionMode) {
      return;
    }
    const currentStepFields = formSections[currentStep]?.fields || [];
    const fieldNamesToValidate = currentStepFields.map(
      (field) => `fields.${field.id}`
    );
    const isValid = await trigger(fieldNamesToValidate);

    if (!isValid) {
      toastApi.error("Please correct the errors to proceed.");
      return;
    }
    if (isLastStep) {
      setIsSubmitting(true);
      try {
        await handleSubmitCase();
      } catch (error) {
        handleError(error);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep === 0 && !isEntitySelectionMode) {
      setIsEntitySelectionMode(true);
      setMatchedRule(null);
      setFormSections([]);
    } else if (!isEntitySelectionMode) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleCancel = () => {
    navigate(-1);
  };

  const handleSubmitCase = async () => {
    setIsSubmitting(true);

    try {
      const allFormValues = getValues();
      const fieldsData = allFormValues.fields || {};
      const isAtLeastOneFieldFilled = Object.values(fieldsData).some(
        (value) => {
          if (value === null || value === undefined) {
            return false;
          }
          if (typeof value === "string" && value.trim() === "") {
            return false;
          }
          if (Array.isArray(value) && value.length === 0) {
            return false;
          }
          return true;
        }
      );

      if (!isAtLeastOneFieldFilled) {
        toastApi.error("Please fill in at least one field before submitting.");
        setIsSubmitting(false);
        return;
      }
      const validationErrors: Record<string, string> = {};
      const allFormFields: FormField[] = [];
      formSections.forEach((section) => {
        section.fields.forEach((field) => {
          allFormFields.push(field);
        });
      });

      for (const field of allFormFields) {
        const fieldName = field.name;
        let value = allFormValues[fieldName];

        for (const key in allFormValues) {
          const item = allFormValues[key];

          if (typeof item === "object" && item !== null) {
            if (
              Object.prototype.hasOwnProperty.call(item, fieldName) ||
              Object.prototype.hasOwnProperty.call(item, field.id)
            ) {
              value =
                item[fieldName] !== undefined
                  ? item[fieldName]
                  : item[field.id];
              break;
            }
          }
        }
        const isDependentField =
          Array.isArray(field.form_field_dependency) &&
          field.form_field_dependency.length > 0;

        if (
          field.required &&
          !isDependentField &&
          (value === undefined ||
            value === null ||
            value === "" ||
            (Array.isArray(value) && value.length === 0))
        ) {
          if (
            !(
              Array.isArray(value) &&
              value.length === 0 &&
              field.type === "multiSelect"
            )
          ) {
            validationErrors[fieldName] = `${field.label} is required`;
            continue;
          }
        }
        if (
          value === undefined ||
          value === null ||
          value === "" ||
          (Array.isArray(value) && value.length === 0)
        )
          if (
            value === undefined ||
            value === null ||
            value === "" ||
            (typeof value === "string" && value.trim() === "") ||
            (Array.isArray(value) && value.length === 0)
          ) {
            continue;
          }
        if (typeof value === "string") {
          if (field.minLength !== undefined && value.length < field.minLength) {
            validationErrors[
              fieldName
            ] = `${field.label} must be at least ${field.minLength} characters`;
            continue;
          }
          if (field.maxLength !== undefined && value.length > field.maxLength) {
            validationErrors[
              fieldName
            ] = `${field.label} must be no more than ${field.maxLength} characters`;
            continue;
          }
        }
        switch (field.type) {
          case "email":
            if (
              typeof value === "string" &&
              !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
            ) {
              validationErrors[
                fieldName
              ] = `${field.label} must be a valid email address`;
            }
            break;
          case "number":
            const numValue = Number(value);
            if (value !== null && value !== "" && isNaN(numValue)) {
              validationErrors[
                fieldName
              ] = `${field.label} must be a valid number`;
            } else if (!isNaN(numValue)) {
              if (field.min !== undefined && numValue < field.min) {
                validationErrors[
                  fieldName
                ] = `${field.label} must be at least ${field.min}`;
              }
              if (field.max !== undefined && numValue > field.max) {
                validationErrors[
                  fieldName
                ] = `${field.label} must be no more than ${field.max}`;
              }
            }
            break;
          case "date":
            if (
              typeof value === "string" &&
              value &&
              isNaN(Date.parse(value))
            ) {
              validationErrors[
                fieldName
              ] = `${field.label} must be a valid date`;
            }
            break;
        }
      }

      if (Object.keys(validationErrors).length > 0) {
        let errorMessage = "Please fix the following errors:\n";
        Object.entries(validationErrors).forEach(([, message]) => {
          errorMessage += `- ${message}\n`;
        });
        toastApi.warning(errorMessage);
        setIsSubmitting(false);
        return;
      }

      const flattenedValues: Record<string, any> = {};
      Object.entries(allFormValues).forEach(([key, value]) => {
        flattenedValues[key] = value;
        if (typeof value === "object" && value !== null) {
          Object.entries(value).forEach(([nestedKey, nestedValue]) => {
            flattenedValues[nestedKey] = nestedValue;
            flattenedValues[`${key}.${nestedKey}`] = nestedValue;
          });
        }
      });

      let mainFormData: MainFormData | null = null;
      const remainingFormsPayload: RemainingFormEntry[] = [];

      const formTypeMappings = matchedRule?.firstForm?.form_type_mapping || [];

      const remainingFormTypeMappings =
        matchedRule?.remainingForms[0]?.form_type_mapping || [];

      if (formTypeMappings.length > 0) {
        const [firstFormTypeMap] = formTypeMappings;
        if (firstFormTypeMap?.form_mapping?.length > 0) {
          const [firstFormMap] = firstFormTypeMap.form_mapping;
          const formId = firstFormMap?.form?.id;
          const formTypeId = firstFormTypeMap?.form_type?.id;
          const sequenceOrder = firstFormMap?.sequence_order;

          if (formId && formTypeId && sequenceOrder !== undefined) {
            const formFieldsInMap: any[] =
              firstFormMap?.form?.pages?.flatMap(
                (page: any) => page.formFields
              ) || [];

            const currentFormFieldsPayload: FormFieldPayload[] = [];

            for (const originalField of formFieldsInMap) {
              if (originalField.field) {
                const formFieldId = originalField.id;
                const fieldName = originalField.name;
                let rawValue = null;

                const possibleKeys = [
                  fieldName,
                  formFieldId,
                  originalField.field.name,
                  ...Object.keys(allFormValues)
                    .filter((key) => {
                      const item = allFormValues[key];
                      return (
                        typeof item === "object" &&
                        item !== null &&
                        (Object.prototype.hasOwnProperty.call(
                          item,
                          fieldName
                        ) ||
                          Object.prototype.hasOwnProperty.call(
                            item,
                            formFieldId
                          ))
                      );
                    })
                    .map((key) => `${key}.${fieldName}`),
                  ...Object.keys(allFormValues)
                    .filter((key) => {
                      const item = allFormValues[key];
                      return (
                        typeof item === "object" &&
                        item !== null &&
                        (Object.prototype.hasOwnProperty.call(
                          item,
                          fieldName
                        ) ||
                          Object.prototype.hasOwnProperty.call(
                            item,
                            formFieldId
                          ))
                      );
                    })
                    .map((key) => `${key}.${formFieldId}`),
                ];

                for (const key of possibleKeys) {
                  if (
                    key &&
                    Object.prototype.hasOwnProperty.call(flattenedValues, key)
                  ) {
                    rawValue = flattenedValues[key];
                    if (
                      typeof rawValue === "string" &&
                      rawValue.trim() === ""
                    ) {
                      rawValue = null;
                    }
                    break;
                  }
                }
                if (rawValue === null && originalField.rawValue !== undefined)
                  rawValue = originalField.rawValue;

                let formattedValue: any = null;
                const backendFieldType = originalField.field?.type;
                switch (backendFieldType) {
                  case "NUMBER":
                    if (
                      rawValue !== null &&
                      rawValue !== "" &&
                      rawValue !== undefined
                    ) {
                      const num = Number(rawValue);
                      formattedValue = isNaN(num) ? null : num;
                    } else formattedValue = null;
                    break;
                  case "DATE":
                    if (rawValue instanceof Date) {
                      formattedValue = rawValue.toISOString();
                    } else if (typeof rawValue === "string" && rawValue) {
                      const date = new Date(rawValue);
                      formattedValue = isNaN(date.getTime()) ? null : rawValue;
                    } else {
                      formattedValue = null;
                    }
                    break;
                  case "DROPDOWN SINGLE":
                    formattedValue =
                      rawValue !== null &&
                      rawValue !== "" &&
                      rawValue !== undefined
                        ? String(rawValue)
                        : null;
                    break;
                  case "DROPDOWN MULTI":
                    if (Array.isArray(rawValue)) {
                      formattedValue = rawValue
                        .map((item) => String(item))
                        .filter(
                          (item) =>
                            item !== null && item !== undefined && item !== ""
                        );
                    } else formattedValue = [];
                    break;
                  case "BOOLEAN":
                    if (typeof rawValue === "boolean")
                      formattedValue = rawValue;
                    else if (typeof rawValue === "string")
                      formattedValue = rawValue.toLowerCase() === "true";
                    else formattedValue = false;
                    break;
                  case "TEXT":
                  case "TEXT AREA":
                  case "EMAIL":
                  case "TEL":
                  case "PASSWORD":
                    formattedValue =
                      rawValue !== null && rawValue !== undefined
                        ? String(rawValue)
                        : "";
                    break;
                  default:
                    formattedValue = rawValue;
                    break;
                }
                if (
                  formattedValue === null ||
                  (typeof formattedValue === "string" &&
                    formattedValue.trim() === "") ||
                  (Array.isArray(formattedValue) && formattedValue.length === 0)
                ) {
                  continue;
                }
                if (backendFieldType === FieldMasterType.FILE_UPLOAD) {
                  const filesForField = uploadedFiles[formFieldId] || [];
                  currentFormFieldsPayload.push({
                    form_field_id: formFieldId,
                    rawValue: null,
                    filenames: filesForField.map((f) => f.name),
                  });
                } else {
                  currentFormFieldsPayload.push({
                    form_field_id: formFieldId,
                    rawValue: formattedValue,
                  });
                }
              }
            }
            mainFormData = {
              form_type_id: formTypeId,
              form_id: formId,
              sequence_order: sequenceOrder,
              formFields: currentFormFieldsPayload,
            };
          }
        }

        const remainingFormTypeMaps = formTypeMappings.slice(1);
        for (const formTypeMap of remainingFormTypeMaps) {
          const remFormTypeId = formTypeMap?.form_type?.id;
          const remSequenceOrder = formTypeMap?.sequence_order;

          if (remFormTypeId && remSequenceOrder !== undefined) {
            const formsDetails: RemainingFormDetail[] = [];
            const formMappings = formTypeMap?.form_mapping || [];

            for (const formMap of formMappings) {
              const fId = formMap?.form?.id;
              const fSeqOrder = formMap?.sequence_order;

              if (fId && fSeqOrder !== undefined) {
                formsDetails.push({
                  id: fId,
                  sequence_order: fSeqOrder,
                });
              }
            }

            if (formsDetails.length > 0) {
              remainingFormsPayload.push({
                form_type_id: remFormTypeId,
                sequence_order: remSequenceOrder,
                forms: formsDetails,
              });
            }
          }
        }
      }

      if (remainingFormTypeMappings.length > 0) {
        remainingFormTypeMappings.forEach((formTypeMapping: any) => {
          const forms: RemainingFormDetail[] = formTypeMapping.form_mapping.map(
            (formMap: any) => ({
              id: formMap.form.id,
              sequence_order: formMap.sequence_order,
            })
          );

          remainingFormsPayload.push({
            form_type_id: formTypeMapping.form_type.id,
            sequence_order: formTypeMapping.sequence_order,
            forms: forms,
          });
        });
      }

      if (!mainFormData) {
        toastApi.error(
          "Failed to prepare main form data for submission. Please check configuration."
        );
        setIsSubmitting(false);
        return;
      }
      const isQuickAdd: boolean = addCaseType === 1;
      const submissionPayload: CaseSubmissionPayload = {
        entity_hierarchy: selectedEntityHierarchy,
        product_type_id: selectedProductTypeId,
        is_quick_add: isQuickAdd,
        form_data: mainFormData,
        remaining_forms: remainingFormsPayload,
      };

      const formData = new FormData();

      formData.append(
        "entity_hierarchy",
        JSON.stringify(submissionPayload.entity_hierarchy)
      );
      formData.append(
        "product_type_id",
        submissionPayload.product_type_id || ""
      );
      formData.append("is_quick_add", String(submissionPayload.is_quick_add));

      formData.append("form_data", JSON.stringify(submissionPayload.form_data));
      formData.append(
        "remaining_forms",
        JSON.stringify(submissionPayload.remaining_forms)
      );

      Object.values(uploadedFiles || {}).forEach((files: File[]) => {
        files.forEach((file) => {
          formData.append("attachments", file);
        });
      });
      const response = await addCase(formData);
      if (response && "data" in response) {
        if (response.data?.message?.includes("success")) {
          toastApi.success(
            response.data.message || "Case submitted successfully!"
          );
          // Refresh counts after successful case creation
          refreshAllCounts();
          navigate(`/case-management/view-new/${response.data.data.case_id}`);
        } else {
          const errorMessage =
            response.data?.message ||
            "Case submission failed. Please try again.";
          toastApi.error(`${errorMessage}`);
        }
      } else if (response && "error" in response) {
        const errorMessage =
          "data" in response.error
            ? (response.error.data as any).message
            : "Case submission failed. Please try again.";
        toastApi.error(`${errorMessage}`);
      }
    } catch (error: any) {
      toastApi.error(
        error?.response?.data?.message ||
          error.message ||
          "An unexpected error occurred while submitting the case."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-30 z-50">
      <Card className="relative  w-[100%] ml-3 h-[98%] bg-white shadow-lg rounded-2xl flex flex-col overflow-hidden">
        <div className="p-4 py-[10px] border- flex justify-between items-center shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="text-slate-600"
            onClick={() => navigate(-1)}
          >
            <X size={18} />
          </Button>
        </div>

        <div className="flex justify-between items-center border-t border-b px-6 py-2 flex-shrink-0">
          <Paragraph fontWeight="medium">Add Case</Paragraph>
          <NavigationButtons
            step={isEntitySelectionMode ? -1 : currentStep}
            isLastStep={isEntitySelectionMode ? false : isLastStep}
            onBack={isEntitySelectionMode ? undefined : handleBack}
            onNext={
              isEntitySelectionMode ? handleEntitySelectionContinue : handleNext
            }
            onCancel={handleCancel}
            isLoading={isSubmitting}
            isEntitySelectionMode={isEntitySelectionMode}
          />
        </div>
        <div className="w-full md:w-[80%] mx-auto mt-10 h-full max-h-screen overflow-y-auto px-4">
          {/* <PageTitle className="my-5">
            {isEntitySelectionMode
              ? "FMR"
              : formSections[currentStep]?.title || `Step ${currentStep + 1}`}
          </PageTitle> */}

          {isEntitySelectionMode ? (
            <GenerateForm
              ref={generateFormRef}
              onRuleSelected={handleFormRuleMatched}
              initialAddCaseType={addCaseType}
            />
          ) : (
            <div className="pb-[10vh]">
              {(() => {
                const rawFields = formSections[currentStep]?.fields || [];
                const fields = rawFields.map((f) => ({
                  ...f,
                  field_id: f.id,
                }));
                return (
                  <FormRendererDF
                    fields={fields}
                    register={register}
                    control={control}
                    errors={errors}
                    getValues={getValues}
                    watchedValues={watchedValues}
                    truncate={false}
                    setValue={setValue}
                    uploadedFiles={uploadedFiles}
                    setUploadedFiles={setUploadedFiles}
                    fileInputRefs={fileInputRefs}
                    setError={setError}
                    clearErrors={clearErrors}
                  />
                );
              })()}
            </div>
          )}
        </div>
        {!isEntitySelectionMode && (
          <div className="mt-auto py-4 border-t">
            <ProgressStepper
              steps={formSections.map((s) => s.title)}
              currentStep={currentStep}
            />
          </div>
        )}
      </Card>
    </div>
  );
};

export default CreateCase;
