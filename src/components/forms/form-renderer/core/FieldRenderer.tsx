import React, { memo } from "react";
import { Control, UseFormRegister } from "react-hook-form";
import { ParsedFieldDF } from "./useFormEngine";
import { fieldComponents } from "../config/fieldComponent";
import { FieldMasterType } from "@/data/enums/forms.enums";

interface FieldRendererProps {
  field: ParsedFieldDF;
  control: Control<any>;
  register: UseFormRegister<any>;
  [key: string]: any;
}

export const FieldRenderer: React.FC<FieldRendererProps> = memo(
  ({ field, control, ...rest }) => {
    const typeKey = field.type || FieldMasterType.TEXT;
    const Component =
      fieldComponents[typeKey] || fieldComponents[FieldMasterType.TEXT];

    return <Component field={field} control={control} {...rest} />;
  }
);
