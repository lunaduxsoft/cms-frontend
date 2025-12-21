import { toastApi } from "@/components/toast/ToastProvider";
import { SmallText } from "@/components/ui/custom/typography";
import { FieldMasterType } from "@/data/enums/shared.enums";
import {
  FormField,
  PayloadField,
} from "@/data/interfaces/create-case.interface";
import { Field, FieldDF, LogsUser } from "@/data/interfaces/shared.interface";
import { deleteRequest, getRequestWithBlob } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";

interface AssignedUser {
  first_name: string;
  middle_name?: string | null;
  last_name: string;
  email_id: string;
}

export interface WorkflowUser {
  id: string;
  sequence_order: number;
  assigned_user: AssignedUser | null;
}

export interface SelectOption {
  id: string;
  value: string;
  name: string;
  label: React.ReactNode;
}

export function mapWorkflowUsersToOptions(
  users: WorkflowUser[] | undefined
): SelectOption[] {
  if (!users || users.length === 0) return [];

  return users
    .filter((user) => user.assigned_user)
    .map((user) => {
      const { first_name, middle_name, last_name, email_id } =
        user.assigned_user!;
      const fullName = [first_name, middle_name, last_name]
        .filter(Boolean)
        .join(" ");

      return {
        id: user.id,
        value: user.id,
        name: `${fullName} (${email_id})`,
        label: (
          <div className="flex gap-4">
            <SmallText className="mt-[2px]">{user.sequence_order}</SmallText>
            <div className="flex flex-col">
              <SmallText>{fullName}</SmallText>
              <SmallText variant="muted">{email_id}</SmallText>
            </div>
          </div>
        ),
      };
    });
}

export function normalizeFieldValue(
  field: FormField,
  rawValue: unknown,
  uploadedFiles: Record<string, File[]>
): PayloadField | null {
  const hadOriginalValue =
    field.submittedValue !== null && field.submittedValue !== undefined;
  const isNowEmpty =
    rawValue === null || rawValue === undefined || rawValue === "";

  if (field.type === FieldMasterType.FILE_UPLOAD) {
    const files = uploadedFiles[field.id] || [];
    if (!files.length) return null;
    return {
      form_field_id: field.id,
      rawValue: null,
      filenames: files.map((f) => f.name),
    };
  }

  if (hadOriginalValue && isNowEmpty) {
    return { form_field_id: field.id, rawValue: null };
  }

  if (isNowEmpty) {
    return null;
  }

  if (field.type === "number") {
    const num = Number(rawValue);
    return isNaN(num) ? null : { form_field_id: field.id, rawValue: num };
  }

  if (field.type === "checkbox" && typeof rawValue === "boolean") {
    return { form_field_id: field.id, rawValue: rawValue ? "yes" : "no" };
  }

  if (
    field.type === "date" &&
    rawValue instanceof Date &&
    !isNaN(rawValue.getTime())
  ) {
    return { form_field_id: field.id, rawValue: rawValue.toISOString() };
  }

  return { form_field_id: field.id, rawValue: String(rawValue) };
}

export const handleDocumentDownload = async (
  key: string,
  filename: string,
  mimetype: string
) => {
  try {
    const downloadUrl = `/document/download?key=${key}`;
    const response = await getRequestWithBlob(downloadUrl, {
      responseType: "blob",
    });

    if (response.success && response.data instanceof Blob) {
      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: mimetype })
      );
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } else {
      toastApi.error("Failed to download file. Unexpected response format.");
    }
  } catch (error) {
    console.error("Download failed:", error);
    toastApi.error("Failed to download file.");
  }
};
export const handleDocumentDelete = async (key: string) => {
  try {
    const deleteUrl = `/document/delete?key=${key}`;
    const response = await deleteRequest(deleteUrl);
    if (response.success) {
      toastApi.success(
        response.data.message || "Document deleted successfully!"
      );
    } else {
      const errorMessage =
        response.error ||
        response.error?.message ||
        "Failed to delete document. Unexpected response.";
      toastApi.error(errorMessage);
    }
    return response;
  } catch (error) {
    handleError(error);
  }
};

export const transformFieldsForRenderer = (
  fields: any[],
  formEntryType: string,
  gridCols?: number
): FieldDF[] => {
  return fields.map((f) => {
    let required = false;
    let parsedValidationRules: any = f.validation_rules;

    if (typeof f.validation_rules === "string") {
      try {
        parsedValidationRules = JSON.parse(f.validation_rules);
      } catch (error) {
        parsedValidationRules = {};
      }
    }

    if (
      parsedValidationRules?.required === true ||
      parsedValidationRules?.mandatory === true
    ) {
      required = true;
    }

    let type: Field["type"] = "text";
    let resolvedGridCols = (gridCols ??
      (formEntryType === "SINGLE" ? 2 : 4)) as 1 | 2 | 3 | 4 | "full";

    if (!f.field) {
      type = "section";
      resolvedGridCols = 4;
    } else {
      switch (f.field.type.toUpperCase()) {
        case FieldMasterType.TEXT:
          type = "text";
          break;
        case FieldMasterType.TEXT_AREA:
          type = "textarea";
          break;
        case FieldMasterType.DATE:
          type = "date";
          break;
        case FieldMasterType.DROPDOWN_SINGLE:
          type = "select";
          break;
        case FieldMasterType.DROPDOWN_MULTI:
          type = "multiSelect";
          break;
        case FieldMasterType.RADIO:
          type = "radioGroup";
          break;
        case FieldMasterType.CHECKBOX_SINGLE:
          type = "checkbox";
          break;
        case FieldMasterType.CHECKBOX_MULTI:
          type = "checkboxGroup";
          break;
        case FieldMasterType.NUMBER:
          type = "number";
          break;
        case FieldMasterType.EMAIL:
          type = "email";
          break;
        case FieldMasterType.PASSWORD:
          type = "password";
          break;
        case FieldMasterType.ALPHA_NUMERIC:
          type = FieldMasterType.ALPHA_NUMERIC;
          break;
        case FieldMasterType.FILE_UPLOAD:
          type = FieldMasterType.FILE_UPLOAD;
          break;
        default:
          type = "text";
      }
    }

    let options;
    if (
      f.field?.options &&
      (type === "select" || type === "multiSelect" || type === "radioGroup")
    ) {
      options = f.field.options.map((opt: { name: string; id: string }) => ({
        label: opt.name,
        value: opt.id,
      }));
    }

    let defaultValueForField: any = f.submittedValue ?? f.default_value ?? "";
    if (f.field?.type.toUpperCase() === FieldMasterType.CHECKBOX_SINGLE) {
      const val = f.submittedValue ?? f.default_value;
      defaultValueForField = val === "yes" || val === true;
    }

    return {
      id: f.id,
      label: f.name || "",
      name: f.name,
      placeholder: `Enter ${f.name}`,
      required,
      type,
      options,
      gridCols: resolvedGridCols,
      defaultValue: defaultValueForField,
      validation_rules: f.validation_rules,
      tooltip: f.tooltip,
      form_field_dependency: f.form_field_dependency,
      form_field_copy_down_to: f.form_field_copy_down_to,
      attachments: f.attachments || [],
      submittedValue: f.submittedValue ?? null,
      field_id: f.id,
      entity_value: f?.entity_value || null,
    };
  });
};

export const mergeStructureWithData = (structure: any, data: any) => {
  if (!structure?.pages || !data?.pages) {
    return structure;
  }
  const dataFieldsMap = new Map();
  data.pages.forEach((page: any) => {
    page.formFields?.forEach((field: any) => {
      dataFieldsMap.set(field.id, {
        submittedValue: field.submittedValue,
        attachments: field.attachments || [],
      });
    });
  });
  const mergedPages = structure.pages.map((page: any) => ({
    ...page,
    formFields: page.formFields?.map((field: any) => {
      const dataField = dataFieldsMap.get(field.id);
      return {
        ...field,
        submittedValue: dataField
          ? dataField.submittedValue
          : field.submittedValue,
        attachments: dataField?.attachments ?? field.attachments ?? [],
      };
    }),
  }));
  return {
    ...structure,
    pages: mergedPages,
    form_submission_id: data.form_submission_id,
  };
};

export const formatCaseAuditLogAction = (
  actionType: string,
  performedBy: LogsUser,
  assignedTo?: LogsUser | null
) => {
  const performer = `${performedBy.first_name} ${performedBy.last_name}`;

  if (actionType === "REASSIGNED" && assignedTo) {
    return (
      <>
        <span>{performer}</span> reassigned the case to{" "}
        <span>
          {assignedTo.first_name} {assignedTo.last_name}
        </span>
      </>
    );
  }

  return (
    <>
      <span>{performer}</span> {actionType.toLowerCase().replace(/_/g, " ")}
    </>
  );
};
