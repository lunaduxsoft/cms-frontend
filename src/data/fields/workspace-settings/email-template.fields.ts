import { Field } from "@/data/interfaces/shared.interface";

export const emailTemplateFormFields = ({
  templateTypes,
  placeholders,
  selectedTemplateType,
}: // setValue,
// watch,
{
  templateTypes: any[];
  placeholders: any;
  selectedTemplateType: string;
  // setValue: (name: string, value: any) => void;
  // watch: (name: string) => any;
}): Field[] => [
  {
    name: "template_type",
    label: "Template Type",
    type: "select",
    gridCols: 2,
    required: true,
    options: templateTypes.map((type) => ({
      value: type.key,
      label: `${type.label}`,
    })),
    placeholder: "Select template type",
  },
  {
    name: "subject",
    label: "Subject",
    type: "textarea",
    gridCols: 4,
    required: true,
    placeholder: "Enter email subject",
  },
  {
    name: "body",
    label: "Body",
    type: "richtext",
    gridCols: 4,
    required: true,
    placeholder: "Enter email body content",
    placeholders: selectedTemplateType
      ? [
          ...(placeholders?.common_placeholders || []),
          ...(placeholders?.template_specific_placeholders || []),
        ]
      : [],
    // onPlaceholderInsert: (placeholder: string) => {
    //   const currentBody = watch("body") || "";
    //   setValue("body", `${currentBody}{{ ${placeholder} }}`);
    // },
  },
];
