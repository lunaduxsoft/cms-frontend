import React, { useEffect, useState } from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Label } from "@/components/ui/label";
import SearchSelect from "@/components/ui/custom/search-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { MasterDataItem, MasterKey } from "@/data/interfaces/shared.interface";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import { getRequest } from "@/utils/api-functions";
import {
  useAddCopydownMutation,
  useGetCopydownByIdQuery,
  useUpdateCopydownMutation,
} from "@/store/workspace_settings/form-fields/copydownApiSlice";
import { Input } from "@/components/ui/input";
import { toastApi } from "@/components/toast/ToastProvider";
import { handleError } from "@/utils/shared.utils";
import { StopType } from "@/data/enums/form-fields.enums";

interface ApiFieldOption {
  id: string;
  name: string;
}

export interface ApiField {
  id: string;
  name: string;
  field: {
    name: string;
    type: string;
    options: ApiFieldOption[];
  };
}

interface FormName {
  id: string;
  name: string;
  formTypeId: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  fields: ApiField[];
  formId: string;
  copyDownId?: string | null;
}

const AddEditCopyCopyDown: React.FC<Props> = ({
  isOpen,
  onClose,
  fields,
  formId,
  copyDownId,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [copyFromFieldId, setCopyFromFieldId] = useState<string>("");
  const [restrictionType, setRestrictionType] = useState<string>("same_form");
  const [copyToFieldId, setCopyToFieldId] = useState<string>("");
  const [sameFormValidation, setSameFormValidation] = useState<string>("");

  const [selectedFormTypeId, setSelectedFormTypeId] = useState<string>("");
  const [selectedFormNameId, setSelectedFormNameId] = useState<string>("");
  const [anotherFormFieldId, setAnotherFormFieldId] = useState<string>("");
  const [anotherFormValidation, setAnotherFormValidation] =
    useState<string>("");

  const [setValue, setSetValue] = useState<number | string>("");
  const [isRollOver, setIsRollOver] = useState<boolean>(false);
  const [stopType, setStopType] = useState<StopType>(StopType.SOFT_STOP);

  const formFields = fields.filter((f) =>
    ["DATE", "TEXT", "TEXT AREA", "NUMBER", "DROPDOWN SINGLE"].includes(
      f.field?.type
    )
  );

  const [dynamicFormNames, setDynamicFormNames] = useState<FormName[]>([]);
  const [dynamicFormFields, setDynamicFormFields] = useState<ApiField[]>([]);
  const [loadingFormNames, setLoadingFormNames] = useState<boolean>(false);
  const [loadingFormFields, setLoadingFormFields] = useState<boolean>(false);

  const isEditMode = Boolean(copyDownId);

  const formTypes = useSelector(
    (state: RootState) => state.masterList.data.FormType
  ) as MasterDataItem[];

  const validationKeyMap: Record<string, string> = {
    greater_than: "greater_than_selected_date",
    less_than: "lesser_than_selected_date",
    greater_equal: "greater_than_or_equal_to_selected_date",
    less_equal: "lesser_than_or_equal_to_selected_date",
    copy_as_is: "copy_as_is",
    set_value: "set_value",
    value_to_be_selected: "value_to_be_selected",
  };

  useEffect(() => {
    dispatch(fetchMasterDataUnpaginated({ key: "FormType" as MasterKey }));
  }, [dispatch]);

  const { data: existingCopydownRes } = useGetCopydownByIdQuery(
    { id: copyDownId! },
    { skip: !isEditMode }
  );

  useEffect(() => {
    if (isEditMode && existingCopydownRes?.data) {
      const { data } = existingCopydownRes;
      setCopyFromFieldId(data.copy_from_field_id || "");

      const isSameForm = !data.copy_to_form_id && !data.copy_to_form_type_id;
      setRestrictionType(isSameForm ? "same_form" : "another_form");

      const validationEntry = Object.entries(validationKeyMap).find(
        ([, ruleKey]) => data.rules && ruleKey in data.rules
      );

      if (validationEntry) {
        const [validationId] = validationEntry;
        if (isSameForm) {
          setSameFormValidation(validationId);
        } else {
          setAnotherFormValidation(validationId);
        }
        if (validationId === "set_value") {
          setSetValue(data.value);
        }
        if (validationId === "value_to_be_selected") {
          setSetValue(data.value);
          setStopType(data.stop_type || StopType.SOFT_STOP);
        }
      }

      if (data.is_roll_over !== undefined) {
        setIsRollOver(data.is_roll_over);
      }

      if (isSameForm) {
        setCopyToFieldId(data.copy_to_field_id || "");
      } else {
        setSelectedFormTypeId(data.copy_to_form_type_id || "");
        setSelectedFormNameId(data.copy_to_form_id || "");
        setAnotherFormFieldId(data.copy_to_field_id || "");
        fetchFormsByType(data.copy_to_form_type_id);
        fetchFieldsByForm(data.copy_to_form_id);
      }
    }
  }, [existingCopydownRes, isEditMode]);

  const [addCopydown, { isLoading: isAddingCopydown }] =
    useAddCopydownMutation();
  const [updateCopydown, { isLoading: isUpdatingCopydown }] =
    useUpdateCopydownMutation();

  const fetchFormsByType = async (formTypeId: string) => {
    if (!formTypeId) return;
    setLoadingFormNames(true);
    try {
      const response = await getRequest(`/forms/form-type/${formTypeId}`);
      setDynamicFormNames(response.data.data || []);
    } catch (error) {
      handleError(error);
      setDynamicFormNames([]);
    } finally {
      setLoadingFormNames(false);
    }
  };

  const fetchFieldsByForm = async (formId: string, fieldType?: string) => {
    if (!formId) return;
    setLoadingFormFields(true);
    const url = fieldType
      ? `/forms/formfields/formId/${formId}?fieldType=${fieldType}`
      : `/forms/formfields/formId/${formId}`;
    try {
      const response = await getRequest(url);
      setDynamicFormFields(response.data.data || []);
    } catch (error) {
      handleError(error);
      setDynamicFormFields([]);
    } finally {
      setLoadingFormFields(false);
    }
  };

  const resetForm = () => {
    setCopyFromFieldId("");
    setRestrictionType("same_form");
    setCopyToFieldId("");
    setSameFormValidation("");
    setSelectedFormTypeId("");
    setSelectedFormNameId("");
    setAnotherFormFieldId("");
    setAnotherFormValidation("");
    setDynamicFormNames([]);
    setDynamicFormFields([]);
    setSetValue("");
    setIsRollOver(false);
    setStopType(StopType.SOFT_STOP);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFormTypeChange = (value: string | string[]) => {
    const formTypeId = Array.isArray(value) ? value[0] : value;
    setSelectedFormTypeId(formTypeId);
    setSelectedFormNameId("");
    setAnotherFormFieldId("");
    setDynamicFormNames([]);
    setDynamicFormFields([]);
    if (formTypeId) {
      fetchFormsByType(formTypeId);
    }
  };

  const handleFormNameChange = (value: string | string[]) => {
    const formNameId = Array.isArray(value) ? value[0] : value;
    setSelectedFormNameId(formNameId);
    setAnotherFormFieldId("");
    setDynamicFormFields([]);
    if (formNameId) {
      // const fromFieldType = fields.find((f) => f.id === copyFromFieldId)?.field
      //   .type;
      // const typesToMatch = ["DATE", "TEXT", "TEXT AREA", "NUMBER", "DROPDOWN SINGLE"];
      fetchFieldsByForm(
        formNameId
        // typesToMatch.includes(fromFieldType!) ? fromFieldType : undefined
      );
    }
  };

  const onSubmit = async () => {
    if (!copyFromFieldId) {
      toastApi.error("Select Copy From field.");
      return;
    }

    const validationType =
      restrictionType === "same_form"
        ? sameFormValidation
        : anotherFormValidation;

    if (!validationType) {
      toastApi.error("Set Form validation.");
      return;
    }

    if (restrictionType === "same_form") {
      if (!copyToFieldId) {
        toastApi.error("Select Copy To field.");
        return;
      }
      if (copyFromFieldId === copyToFieldId) {
        toastApi.error("Fields cannot be the same.");
        return;
      }
    } else if (
      !selectedFormTypeId ||
      !selectedFormNameId ||
      !anotherFormFieldId
    ) {
      toastApi.error("Please fill all fields for 'another form' restriction.");
      return;
    }

    if (
      validationType === "set_value" ||
      validationType === "value_to_be_selected"
    ) {
      const numericValue = Number(setValue);
      if (
        setValue === "" ||
        isNaN(numericValue) ||
        numericValue < -30 ||
        numericValue > 30
      ) {
        toastApi.error(
          "Please enter a valid number between -30 and +30 for the value."
        );
        return;
      }
    }

    const getRulesPayload = () => {
      if (!validationType) return {};
      const ruleKey = validationKeyMap[validationType];
      return { [ruleKey]: true };
    };

    const payload = {
      copy_from_form_id: formId,
      copy_from_field_id: copyFromFieldId,
      is_same_form: restrictionType === "same_form",
      rules: getRulesPayload(),
      ...((validationType === "set_value" ||
        validationType === "value_to_be_selected") && {
        value: Number(setValue),
      }),
      ...(validationType === "value_to_be_selected" && {
        stop_type: stopType,
      }),
      ...(validationType === "copy_as_is" && { is_roll_over: isRollOver }),
      ...(restrictionType === "same_form"
        ? {
            copy_to_field_id: copyToFieldId,
          }
        : {
            copy_to_form_type_id: selectedFormTypeId,
            copy_to_form_id: selectedFormNameId,
            copy_to_field_id: anotherFormFieldId,
          }),
    };

    try {
      let response;
      if (isEditMode) {
        const { copy_from_form_id, ...updatePayload } = payload;
        response = await updateCopydown({
          id: copyDownId!,
          data: updatePayload,
        }).unwrap();
      } else {
        response = await addCopydown(payload).unwrap();
      }
      if (response.statusCode === 200 || response.statusCode === 201) {
        toastApi.success(
          response.message ||
            `Copydown ${isEditMode ? "updated" : "added"} successfully!`
        );
        handleClose();
      } else {
        toastApi.error(
          response.message ||
            `Failed to ${isEditMode ? "update" : "add"} Copydown.`
        );
      }
    } catch (error: any) {
      handleError(error);
    }
  };

  const validationOptions = [
    { id: "greater_than", name: "Should be greater than selected date" },
    { id: "less_than", name: "Should be less than selected date" },
    {
      id: "greater_equal",
      name: "Should be greater or equal to selected date",
    },
    { id: "less_equal", name: "Should be less or equal to selected date" },
    { id: "copy_as_is", name: "Copy as is" },
    { id: "set_value", name: "Set Value" },
    { id: "value_to_be_selected", name: "Value to be selected for" },
  ];

  const selectedCopyFromField = fields.find((f) => f.id === copyFromFieldId);
  const selectedFieldType = selectedCopyFromField?.field?.type;

  let availableValidationOptions: typeof validationOptions = [];
  if (selectedFieldType === "DATE") {
    availableValidationOptions = validationOptions;
  } else if (
    ["TEXT", "TEXT AREA", "NUMBER", "DROPDOWN SINGLE"].includes(
      selectedFieldType!
    )
  ) {
    availableValidationOptions = validationOptions.filter(
      (opt) => opt.id === "copy_as_is"
    );
  }

  useEffect(() => {
    if (isEditMode) return;

    if (
      ["TEXT", "TEXT AREA", "NUMBER", "DROPDOWN SINGLE"].includes(
        selectedFieldType!
      )
    ) {
      setSameFormValidation("copy_as_is");
      setAnotherFormValidation("copy_as_is");
    }
  }, [
    isEditMode,
    copyFromFieldId,
    availableValidationOptions,
    selectedFieldType,
  ]);

  const copyToFields = fields.filter(
    (f) =>
      f.id !== copyFromFieldId &&
      (!selectedFieldType || f.field.type === selectedFieldType)
  );

  return (
    <SheetModal
      title={isEditMode ? "Edit Copy Down" : "Add Copy Down"}
      isOpen={isOpen}
      onClose={handleClose}
      onSave={onSubmit}
      saveText={isEditMode ? "Save Changes" : "Submit"}
      maxWidth="max-w-4xl"
      isSaving={isAddingCopydown || isUpdatingCopydown}
    >
      <div className="p-6">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/2 space-y-6 border-r pr-6">
            <div className="border-b pb-4">
              <h4 className="scroll-m-20 text-xl tracking-tight">Copy From</h4>
            </div>
            <div>
              <Label>
                Copy From Field<span className="text-red-500 ml-1">*</span>
              </Label>
              <SearchSelect
                value={copyFromFieldId}
                onValueChange={(v) => setCopyFromFieldId(v as string)}
                placeholder="Select copy from field"
                options={formFields}
                className="max-w-[380px]"
                search={true}
              />
            </div>

            {anotherFormValidation === "copy_as_is" && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="perform-rollover"
                    checked={isRollOver}
                    onCheckedChange={(checked) =>
                      setIsRollOver(checked as boolean)
                    }
                  />
                  <Label htmlFor="perform-rollover">Perform roll-over</Label>
                </div>
              </div>
            )}
          </div>

          <div className="lg:w-1/2 max-w-1/2 space-y-6">
            <div className="border-b pb-4">
              <h4 className="scroll-m-20 text-xl tracking-tight">Copy To</h4>
            </div>
            <RadioGroup
              value={restrictionType}
              onValueChange={setRestrictionType}
              className="space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="same_form" id="same_form" />
                  <Label htmlFor="same_form">
                    Restriction based on field value from selected form
                  </Label>
                </div>

                {restrictionType === "same_form" && (
                  <div className="ml-6 space-y-4">
                    <div>
                      <Label>
                        Select Field
                        <span className="text-red-500 ml-1">*</span>
                      </Label>
                      <SearchSelect
                        value={copyToFieldId}
                        onValueChange={(v) => setCopyToFieldId(v as string)}
                        placeholder="Select copy to field"
                        options={copyToFields}
                        disabled={!copyFromFieldId}
                        className="w-full max-w-[380px]"
                        search={true}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>
                        Validation<span className="text-red-500 ml-1">*</span>
                      </Label>
                      <SearchSelect
                        value={sameFormValidation}
                        onValueChange={(v) =>
                          setSameFormValidation(v as string)
                        }
                        placeholder="Select validation"
                        options={availableValidationOptions}
                        disabled={
                          !copyFromFieldId ||
                          [
                            "TEXT",
                            "TEXT AREA",
                            "NUMBER",
                            "DROPDOWN SINGLE",
                          ].includes(selectedFieldType!)
                        }
                        className="max-w-[380px]"
                        search={true}
                      />
                    </div>

                    {(sameFormValidation === "set_value" ||
                      sameFormValidation === "value_to_be_selected") && (
                      <div className="space-y-2">
                        <Label htmlFor="set-value-input">
                          Value (-30 to +30)
                          <span className="text-red-500 ml-1">*</span>
                        </Label>
                        <Input
                          id="set-value-input"
                          type="number"
                          value={setValue}
                          onChange={(e) => setSetValue(e.target.value)}
                          placeholder="Enter day offset"
                          min="-30"
                          max="30"
                          className="max-w-[380px]"
                        />
                      </div>
                    )}

                    {sameFormValidation === "value_to_be_selected" && (
                      <div className="space-y-4">
                        <RadioGroup
                          value={stopType}
                          onValueChange={(value) =>
                            setStopType(value as StopType)
                          }
                          className="space-y-2"
                        >
                          <Label>Stop Type</Label>
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem
                                value={StopType.SOFT_STOP}
                                id="soft_stop_same_form"
                              />
                              <Label htmlFor="soft_stop_same_form">
                                Soft Stop
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem
                                value={StopType.HARD_STOP}
                                id="hard_stop_same_form"
                              />
                              <Label htmlFor="hard_stop_same_form">
                                Hard Stop
                              </Label>
                            </div>
                          </div>
                        </RadioGroup>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="another_form" id="another_form" />
                  <Label htmlFor="another_form">
                    Restriction based on field value from another form
                  </Label>
                </div>

                {restrictionType === "another_form" && (
                  <div className="ml-6 space-y-4">
                    <div className="space-y-2">
                      <Label>
                        Form Type<span className="text-red-500 ml-1">*</span>
                      </Label>
                      <SearchSelect
                        value={selectedFormTypeId}
                        onValueChange={handleFormTypeChange}
                        placeholder="Select form type"
                        options={formTypes || []}
                        className="max-w-[380px]"
                        search={true}
                        disabled={!copyFromFieldId}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>
                        Form Name<span className="text-red-500 ml-1">*</span>
                      </Label>
                      <SearchSelect
                        value={selectedFormNameId}
                        onValueChange={handleFormNameChange}
                        placeholder={
                          loadingFormNames
                            ? "Loading forms..."
                            : "Select form name"
                        }
                        options={dynamicFormNames || []}
                        disabled={
                          !selectedFormTypeId ||
                          loadingFormNames ||
                          !copyFromFieldId
                        }
                        className="max-w-[380px]"
                        search={true}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>
                        Select Field
                        <span className="text-red-500 ml-1">*</span>
                      </Label>
                      <SearchSelect
                        value={anotherFormFieldId}
                        onValueChange={(v) =>
                          setAnotherFormFieldId(v as string)
                        }
                        placeholder={
                          loadingFormFields
                            ? "Loading fields..."
                            : "Select field"
                        }
                        options={dynamicFormFields}
                        disabled={
                          !selectedFormNameId ||
                          loadingFormFields ||
                          !copyFromFieldId
                        }
                        className="max-w-[380px]"
                        search={true}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>
                        Validation<span className="text-red-500 ml-1">*</span>
                      </Label>
                      <SearchSelect
                        value={anotherFormValidation}
                        onValueChange={(v) =>
                          setAnotherFormValidation(v as string)
                        }
                        placeholder="Select validation"
                        options={availableValidationOptions}
                        disabled={
                          !copyFromFieldId ||
                          [
                            "TEXT",
                            "TEXT AREA",
                            "NUMBER",
                            "DROPDOWN SINGLE",
                          ].includes(selectedFieldType!)
                        }
                        className="max-w-[380px]"
                        search={true}
                      />
                    </div>

                    {(anotherFormValidation === "set_value" ||
                      anotherFormValidation === "value_to_be_selected") && (
                      <div className="space-y-2">
                        <Label htmlFor="set-value-input">
                          Value (-30 to +30)
                          <span className="text-red-500 ml-1">*</span>
                        </Label>
                        <Input
                          id="set-value-input"
                          type="number"
                          value={setValue}
                          onChange={(e) => setSetValue(e.target.value)}
                          placeholder="Enter day offset"
                          min="-30"
                          max="30"
                          className="max-w-[380px]"
                        />
                      </div>
                    )}

                    {anotherFormValidation === "value_to_be_selected" && (
                      <div className="space-y-4">
                        <RadioGroup
                          value={stopType}
                          onValueChange={(value) =>
                            setStopType(value as StopType)
                          }
                          className="space-y-2"
                        >
                          <Label>Stop Type</Label>
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem
                                value={StopType.SOFT_STOP}
                                id="soft_stop_same_form"
                              />
                              <Label htmlFor="soft_stop_same_form">
                                Soft Stop
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem
                                value={StopType.HARD_STOP}
                                id="hard_stop_same_form"
                              />
                              <Label htmlFor="hard_stop_same_form">
                                Hard Stop
                              </Label>
                            </div>
                          </div>
                        </RadioGroup>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </RadioGroup>
          </div>
        </div>
      </div>
    </SheetModal>
  );
};

export default AddEditCopyCopyDown;
