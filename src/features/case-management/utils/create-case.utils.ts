import { FieldMasterType } from "@/data/enums/shared.enums";
import {
  FormField,
  OriginalFieldOption,
  Section,
  TransformedFieldOption,
  ValidationRules,
} from "@/data/interfaces/create-case.interface";
import { Field, FieldDF } from "@/data/interfaces/shared.interface";
import { getSafePattern } from "@/utils/shared.utils";
import { UseFormGetValues } from "react-hook-form";

export const fieldTypeMapping: { [key: string]: string } = {
  "DROPDOWN SINGLE": "select",
  NUMBER: "number",
  "TEXT AREA": "textarea",
  DATE: "date",
  "DROPDOWN MULTI": "multiSelect",
  TEXT: "text",
  EMAIL: "email",
  TEL: "tel",
  PASSWORD: "password",
  RADIO: "radio",
  ALPHA_NUMERIC: FieldMasterType.ALPHA_NUMERIC,
  "FILE UPLOAD": FieldMasterType.FILE_UPLOAD,
};

export function extractSections(data: any): Section[] {
  const result: Section[] = [];
  let currentSection: Section = { title: "Step 1", fields: [] };
  const formTypeMappings = data?.firstForm.form_type_mapping || [];

  for (const formType of formTypeMappings) {
    const formMappings = formType.form_mapping || [];
    for (const formMap of formMappings) {
      const pages = formMap?.form?.pages || [];
      for (const page of pages) {
        const formFields: FormField[] = page?.formFields || [];
        formFields.sort(
          (a, b) => (a.sequence_order || 0) - (b.sequence_order || 0)
        );

        for (const field of formFields) {
          let validationRules: ValidationRules = {};
          if (
            field.validation_rules &&
            typeof field.validation_rules === "string"
          ) {
            try {
              validationRules = JSON.parse(field.validation_rules);
            } catch (e) {
              console.error(
                "Failed to parse validation_rules:",
                field.validation_rules,
                e
              );
            }
          }
          const fieldType = field.field?.type
            ? fieldTypeMapping[field.field.type] || field.field.type
            : undefined;
          const transformedOptions: TransformedFieldOption[] | undefined =
            field.field?.options?.map((option: OriginalFieldOption) => ({
              value: option.id,
              label: option.name,
              ...option,
            }));

          const formField: FormField = {
            ...field,
            label: field.field?.name || field.name,
            name: field.name,
            placeholder: field.placeholder || "",
            field: field.field,
            type: fieldType,
            options: transformedOptions,
            required: validationRules.required || validationRules.mandatory,
            minLength: validationRules.minLength,
            maxLength: validationRules.maxLength,
            gridCols: 4,
          };

          if (!field.field) {
            if (currentSection.fields.length > 0) {
              result.push(currentSection);
            }
            currentSection = {
              title: formField.label || "Untitled Section",
              fields: [],
            };
          } else {
            currentSection.fields.push(formField);
          }
        }
      }
    }
  }
  if (currentSection.fields.length > 0) {
    result.push(currentSection);
  }
  return result;
}

export function formatFormData(data: any) {
  const formattedData: Record<string, string | number | null>[] = [];

  if (!Array.isArray(data) || data.length === 0) {
    return formattedData;
  }

  data.forEach((productTypeData) => {
    if (
      productTypeData.form_types &&
      Array.isArray(productTypeData.form_types)
    ) {
      productTypeData.form_types.forEach((formType: any) => {
        if (
          formType.case_form_mappings &&
          Array.isArray(formType.case_form_mappings)
        ) {
          formType.case_form_mappings.forEach((caseFormMapping: any) => {
            if (
              caseFormMapping.form &&
              caseFormMapping.form.pages &&
              Array.isArray(caseFormMapping.form.pages)
            ) {
              caseFormMapping.form.pages.forEach((page: any) => {
                if (page.formFields && Array.isArray(page.formFields)) {
                  page.formFields.forEach((formField: any) => {
                    const fieldName = formField.name;
                    let { submittedValue } = formField;

                    if (formField.field && formField.field.options) {
                      if (formField.field.type === "DROPDOWN SINGLE") {
                        const selectedOption = formField.field.options.find(
                          (option: any) => option.id === submittedValue
                        );
                        submittedValue = selectedOption
                          ? selectedOption.name
                          : submittedValue;
                      } else if (formField.field.type === "DROPDOWN MULTI") {
                        if (Array.isArray(submittedValue)) {
                          if (submittedValue.length > 0) {
                            const namesArray = submittedValue.map(
                              (id: string) => {
                                const selectedOption =
                                  formField.field.options.find(
                                    (option: any) => option.id === id
                                  );
                                return selectedOption
                                  ? selectedOption.name
                                  : id;
                              }
                            );
                            submittedValue = namesArray.join(", ");
                          } else {
                            submittedValue = null;
                          }
                        }
                      }
                    }

                    formattedData.push({
                      [fieldName]:
                        submittedValue === undefined ? null : submittedValue,
                    });
                  });
                }
              });
            }
          });
        }
      });
    }
  });

  return formattedData;
}

interface FieldNameValuePair {
  [key: string]: string | number | null;
}

interface SectionNew {
  title: string;
  fields: FieldNameValuePair[];
}

export function formatFormData1(data: any): SectionNew[] {
  const sections: SectionNew[] = [];

  if (!Array.isArray(data) || data.length === 0) {
    return sections;
  }

  let currentSection: SectionNew | null = null;

  data.forEach((productTypeData: any) => {
    if (
      productTypeData.form_types &&
      Array.isArray(productTypeData.form_types)
    ) {
      productTypeData.form_types.forEach((formType: any) => {
        if (
          formType.case_form_mappings &&
          Array.isArray(formType.case_form_mappings)
        ) {
          formType.case_form_mappings.forEach((caseFormMapping: any) => {
            if (
              caseFormMapping.form &&
              caseFormMapping.form.pages &&
              Array.isArray(caseFormMapping.form.pages)
            ) {
              caseFormMapping.form.pages.forEach((page: any) => {
                if (page.formFields && Array.isArray(page.formFields)) {
                  const formFieldsToProcess = [...page.formFields];
                  formFieldsToProcess.sort(
                    (a: any, b: any) =>
                      (a.sequence_order || 0) - (b.sequence_order || 0)
                  );

                  formFieldsToProcess.forEach((formField: any) => {
                    const fieldName = formField.name;
                    let { submittedValue } = formField;

                    if (formField.field === null) {
                      if (currentSection !== null) {
                        sections.push(currentSection);
                      }
                      currentSection = {
                        title: fieldName || "Untitled Section",
                        fields: [],
                      };
                    } else {
                      if (currentSection === null) {
                        currentSection = {
                          title: "FMR",
                          fields: [],
                        };
                      }

                      if (formField.field && formField.field.options) {
                        if (formField.field.type === "DROPDOWN SINGLE") {
                          const selectedOption = formField.field.options.find(
                            (option: any) => option.id === submittedValue
                          );
                          submittedValue = selectedOption
                            ? selectedOption.name
                            : submittedValue;
                        } else if (formField.field.type === "DROPDOWN MULTI") {
                          if (Array.isArray(submittedValue)) {
                            if (submittedValue.length > 0) {
                              const namesArray = submittedValue.map(
                                (id: string) => {
                                  const selectedOption =
                                    formField.field.options.find(
                                      (option: any) => option.id === id
                                    );
                                  return selectedOption
                                    ? selectedOption.name
                                    : id;
                                }
                              );
                              submittedValue = namesArray.join(", ");
                            } else {
                              submittedValue = null;
                            }
                          }
                        }
                      }

                      currentSection.fields.push({
                        [fieldName]:
                          submittedValue === undefined ? null : submittedValue,
                      });
                    }
                  });
                }
              });
            }
          });
        }
      });
    }
  });

  if (currentSection !== null) {
    sections.push(currentSection);
  }

  return sections;
}

export function processModalFormDetails(
  fetchedModalFormDetails: any | null
): any {
  if (!fetchedModalFormDetails || !fetchedModalFormDetails.pages) {
    return [];
  }

  return fetchedModalFormDetails.pages.map((page: any) => {
    const processedFormFields: FormField[] = (page.formFields || [])
      .sort(
        (a: any, b: any) => (a.sequence_order || 0) - (b.sequence_order || 0)
      )
      .map((field: any) => {
        let validationRules: ValidationRules = {};
        if (
          field.validation_rules &&
          typeof field.validation_rules === "string"
        ) {
          try {
            validationRules = JSON.parse(field.validation_rules);
          } catch (e) {
            console.error(
              "Failed to parse validation_rules for field:",
              field.name,
              e
            );
          }
        }

        const fieldType = field.field?.type
          ? fieldTypeMapping[field.field.type] || field.field.type.toLowerCase()
          : undefined;

        const transformedOptions: TransformedFieldOption[] | undefined =
          field.field?.options?.map((option: OriginalFieldOption) => ({
            value: option.id,
            label: option.name,
            ...option,
          }));

        return {
          ...field,
          label: field.field?.name || field.name,
          name: field.name,
          placeholder: field.placeholder || "",
          type: fieldType,
          options: transformedOptions,
          required: validationRules.required || validationRules.mandatory,
          minLength: validationRules.minLength,
          maxLength: validationRules.maxLength,
          gridCols: field.gridCols || 4,
          submittedValue: field.submittedValue ?? null,
          attachments: field.attachments || [],
        };
      });

    return {
      ...page,
      formFields: processedFormFields,
    };
  });
}
export function extractAllFormFields(data: any): any[] {
  const formFields: any[] = [];

  function traverse(node: any) {
    if (typeof node !== "object" || node === null) {
      return;
    }

    if (Array.isArray(node)) {
      node.forEach((item: any) => traverse(item));
    } else {
      if (
        node.id &&
        typeof node.name === "string" &&
        typeof node.sequence_order === "number" &&
        Object.prototype.hasOwnProperty.call(node, "submittedValue")
      ) {
        formFields.push(node);
      }

      for (const key in node) {
        if (Object.prototype.hasOwnProperty.call(node, key)) {
          traverse(node[key]);
        }
      }
    }
  }

  traverse(data);
  return formFields;
}

export function extractSectionsQuickAdd(data: any, isQuick: number): Section[] {
  const result: Section[] = [];
  let currentSection: Section = { title: "Step 1", fields: [] };
  const formTypeMappings = data?.firstForm.form_type_mapping || [];
  for (const formType of formTypeMappings) {
    const formMappings = formType.form_mapping || [];
    for (const formMap of formMappings) {
      const pages = formMap?.form?.pages || [];
      for (const page of pages) {
        let formFields: FormField[] = page?.formFields || [];
        if (isQuick === 0) {
          formFields = formFields.filter(
            (field) => field.isQuickAddEnabled === true
          );
        }
        formFields.sort(
          (a, b) => (a.sequence_order || 0) - (b.sequence_order || 0)
        );
        for (const field of formFields) {
          let validationRules: ValidationRules = {};
          if (
            field.validation_rules &&
            typeof field.validation_rules === "string"
          ) {
            try {
              validationRules = JSON.parse(field.validation_rules);
            } catch (e) {
              console.error(
                "Failed to parse validation_rules:",
                field.validation_rules,
                e
              );
            }
          }
          const fieldType = field.field?.type
            ? fieldTypeMapping[field.field.type] || field.field.type
            : undefined;
          const transformedOptions: TransformedFieldOption[] | undefined =
            field.field?.options?.map((option: OriginalFieldOption) => ({
              value: option.id,
              label: option.name,
              ...option,
            }));

          const formField: FormField = {
            ...field,
            label: field.field?.name || field.name,
            name: field.name,
            placeholder: field.placeholder || "",
            field: field.field,
            type: fieldType,
            options: transformedOptions,
            required: validationRules.required || validationRules.mandatory,
            minLength: validationRules.minLength,
            maxLength: validationRules.maxLength,
            gridCols: 4,
          };

          if (!field.field) {
            if (currentSection.fields.length > 0) {
              result.push(currentSection);
            }
            currentSection = {
              title: formField.label || "Untitled Section",
              fields: [],
            };
          } else {
            currentSection.fields.push(formField);
          }
        }
      }
    }
  }
  if (currentSection.fields.length > 0) {
    result.push(currentSection);
  }
  return result;
}

export const validateFormFields = (
  allFormFields: FormField[],
  getValues: UseFormGetValues<any>
): Record<string, string> => {
  const validationErrors: Record<string, string> = {};

  for (const field of allFormFields) {
    const fieldName = `fields.${field.id}`;
    const value = getValues(fieldName);

    const isEmpty =
      value === undefined ||
      value === null ||
      value === "" ||
      (Array.isArray(value) && value.length === 0);

    if (field.required && isEmpty) {
      validationErrors[fieldName] = `${field.label} is required`;
      continue;
    }

    if (isEmpty) {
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
        if (isNaN(numValue)) {
          validationErrors[fieldName] = `${field.label} must be a valid number`;
        } else if (field.min !== undefined && numValue < field.min) {
          validationErrors[
            fieldName
          ] = `${field.label} must be at least ${field.min}`;
        } else if (field.max !== undefined && numValue > field.max) {
          validationErrors[
            fieldName
          ] = `${field.label} must be no more than ${field.max}`;
        }
        break;
      case "date":
        if (
          typeof value === "string" &&
          value &&
          isNaN(new Date(value).getTime())
        ) {
          validationErrors[fieldName] = `${field.label} must be a valid date`;
        }
        break;
    }
  }

  return validationErrors;
};

export const getParsedValidationRules = (field: Field) => {
  const rules: any = {};
  const label = field.name;
  let parsedRules: any = {};

  if (field.validation_rules) {
    try {
      parsedRules =
        typeof field.validation_rules === "string"
          ? JSON.parse(field.validation_rules)
          : field.validation_rules || {};
    } catch (e) {
      console.error(
        `Failed to parse validation_rules for field "${label}":`,
        e
      );
    }
  }

  if (parsedRules.required) {
    rules.required =
      typeof parsedRules.required === "string"
        ? parsedRules.required
        : `Field is required`;
  }
  if (parsedRules.mandatory) {
    rules.mandatory =
      typeof parsedRules.mandatory === "string"
        ? parsedRules.mandatory
        : `Field is required`;
  }

  if (parsedRules.minLength !== undefined) {
    rules.minLength = {
      value: parsedRules.minLength,
      message: `Field must be at least ${parsedRules.minLength} characters`,
    };
  }

  if (parsedRules.maxLength !== undefined) {
    rules.maxLength = {
      value: parsedRules.maxLength,
      message: `Field must be no more than ${parsedRules.maxLength} characters`,
    };
  }

  const fieldType = field.field.type.toLowerCase();

  if (fieldType === "number" && parsedRules.min !== undefined) {
    rules.min = {
      value: parsedRules.min,
      message: `Field must be at least ${parsedRules.min}`,
    };
  }

  if (fieldType === "number" && parsedRules.max !== undefined) {
    rules.max = {
      value: parsedRules.max,
      message: `Field must be no more than ${parsedRules.max}`,
    };
  }
  if (parsedRules.pattern && parsedRules.pattern.value) {
    const safePattern = getSafePattern(parsedRules.pattern.value);
    if (safePattern) {
      rules.pattern = {
        value: safePattern,
        message: parsedRules.pattern.message || `Field format is invalid`,
      };
    } else {
      console.warn(
        "Rejected potentially unsafe regex pattern:",
        parsedRules.pattern.value
      );
    }
  } else if (fieldType === "email") {
    rules.pattern = {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: `Field must be a valid email address`,
    };
  }

  return rules;
};
export const getParsedValidationRulesFMR1 = (field: Field) => {
  const rules: any = {};
  const fieldName = `fields.${field.id}`;
  const label = fieldName;
  let parsedRules: any = {};

  if (field.validation_rules) {
    try {
      parsedRules =
        typeof field.validation_rules === "string"
          ? JSON.parse(field.validation_rules)
          : field.validation_rules || {};
    } catch (e) {
      console.error(
        `Failed to parse validation_rules for field "${label}":`,
        e
      );
    }
  }

  if (parsedRules.required) {
    rules.required =
      typeof parsedRules.required === "string"
        ? parsedRules.required
        : `This Field is required`;
  }
  if (parsedRules.mandatory) {
    rules.mandatory =
      typeof parsedRules.mandatory === "string"
        ? parsedRules.mandatory
        : `Field is required`;
  }

  if (parsedRules.minLength !== undefined) {
    rules.minLength = {
      value: parsedRules.minLength,
      message: `This Field must be at least ${parsedRules.minLength} characters`,
    };
  }

  if (parsedRules.maxLength !== undefined) {
    rules.maxLength = {
      value: parsedRules.maxLength,
      message: `This Field must be no more than ${parsedRules.maxLength} characters`,
    };
  }

  const fieldType = field?.type?.toLowerCase();

  if (fieldType === "number" && parsedRules.min !== undefined) {
    rules.min = {
      value: parsedRules.min,
      message: `This Field must be at least ${parsedRules.min}`,
    };
  }

  if (fieldType === "number" && parsedRules.max !== undefined) {
    rules.max = {
      value: parsedRules.max,
      message: `This Field must be no more than ${parsedRules.max}`,
    };
  }

  if (parsedRules.pattern && parsedRules.pattern.value) {
    const safePattern = getSafePattern(parsedRules.pattern.value);
    if (safePattern) {
      rules.pattern = {
        value: safePattern,
        message: parsedRules.pattern.message || `This Field format is invalid`,
      };
    } else {
      console.warn(
        "Rejected potentially unsafe regex pattern:",
        parsedRules.pattern.value
      );
    }
  } else if (fieldType === "email") {
    rules.pattern = {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: `This Field must be a valid email address`,
    };
  }

  return rules;
};

export const getParsedValidationRulesFMR1DF = (field: FieldDF) => {
  const rules: any = {};
  const fieldName = `fields.${field.id}`;
  const label = fieldName;
  let parsedRules: any = {};

  if (field.validation_rules) {
    try {
      parsedRules =
        typeof field.validation_rules === "string"
          ? JSON.parse(field.validation_rules)
          : field.validation_rules || {};
    } catch (e) {
      console.error(
        `Failed to parse validation_rules for field "${label}":`,
        e
      );
    }
  }

  const isDependentField =
    Array.isArray(field.form_field_dependency) &&
    field.form_field_dependency.length > 0;

  if (parsedRules.required && !isDependentField) {
    rules.required =
      typeof parsedRules.required === "string"
        ? parsedRules.required
        : `This Field is required`;
  }
  if (parsedRules.mandatory && !isDependentField) {
    rules.required =
      typeof parsedRules.mandatory === "string"
        ? parsedRules.mandatory
        : `Field is required`;
  }
  if (parsedRules.disable) {
    rules.disabled = true;
  }

  if (parsedRules.minLength !== undefined) {
    rules.minLength = {
      value: parsedRules.minLength,
      message: `This Field must be at least ${parsedRules.minLength} characters`,
    };
  }

  if (parsedRules.maxLength !== undefined) {
    rules.maxLength = {
      value: parsedRules.maxLength,
      message: `This Field must be no more than ${parsedRules.maxLength} characters`,
    };
  }

  const fieldType = field?.type?.toLowerCase();

  if (fieldType === "number" && parsedRules.min !== undefined) {
    rules.min = {
      value: parsedRules.min,
      message: `This Field must be at least ${parsedRules.min}`,
    };
  }

  if (fieldType === "number" && parsedRules.max !== undefined) {
    rules.max = {
      value: parsedRules.max,
      message: `This Field must be no more than ${parsedRules.max}`,
    };
  }

  if (parsedRules.pattern && parsedRules.pattern.value) {
    const safePattern = getSafePattern(parsedRules.pattern.value);
    if (safePattern) {
      rules.pattern = {
        value: safePattern,
        message: parsedRules.pattern.message || `This Field format is invalid`,
      };
    } else {
      console.warn(
        "Rejected potentially unsafe regex pattern:",
        parsedRules.pattern.value
      );
    }
  } else if (fieldType === "email") {
    rules.pattern = {
      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      message: `This Field must be a valid email address`,
    };
  }

  return rules;
};

export const normalizeFields = (fields: any[]) => {
  return fields.map((f) => {
    let formattedOptions = f.options;

    if (f.options && ["select", "multiSelect", "radioGroup"].includes(f.type)) {
      formattedOptions = f.options.map((opt: any) => ({
        id: opt.id || opt.value,
        name: opt.label,
        label: opt.label,
        value: opt.value,
      }));
    }
    return {
      ...f,
      options: formattedOptions,
    };
  });
};
