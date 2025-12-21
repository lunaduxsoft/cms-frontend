import { FieldMasterType } from "@/data/enums/forms.enums";
import FieldCheckbox from "../fields/FieldCheckbox";
import FieldDate from "../fields/FieldDate";
import FieldMultiselect from "../fields/FieldMultiselect";
import FieldNumber from "../fields/FieldNumber";
import FieldRadio from "../fields/FieldRadio";
import FieldSelect from "../fields/FieldSelect";
import FieldText from "../fields/FieldText";
import FieldTextArea from "../fields/FieldTextarea";
import FieldFileUpload from "../fields/FieldFileUpload";

export const fieldComponents: Record<string, any> = {
  [FieldMasterType.TEXT]: FieldText,
  [FieldMasterType.TEXT_AREA]: FieldTextArea,
  [FieldMasterType.NUMBER]: FieldNumber,
  [FieldMasterType.DROPDOWN_SINGLE]: FieldSelect,
  [FieldMasterType.DROPDOWN_MULTI]: FieldMultiselect,
  [FieldMasterType.CHECKBOX_SINGLE]: FieldCheckbox,
  [FieldMasterType.RADIO]: FieldRadio,
  [FieldMasterType.DATE]: FieldDate,
  [FieldMasterType.ALPHA_NUMERIC]: FieldText,
  [FieldMasterType.FILE_UPLOAD]: FieldFileUpload,
};
