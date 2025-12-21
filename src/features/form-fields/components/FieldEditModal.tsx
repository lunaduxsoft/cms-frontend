import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { fieldTypeOptions } from "@/data/fields/masterlist/field";
import {
  LucideRectangleHorizontal,
  X,
  ListChecks,
  ShieldCheck,
  CalendarIcon,
} from "lucide-react";
import { getRequest, postRequest, putRequest } from "@/utils/api-functions";
import PageLoader from "@/components/ui/custom/page-loader";
import { dropdownInputs, FieldMasterType } from "@/data/enums/shared.enums";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import SearchSelect from "@/components/ui/custom/search-select";
import TabButton from "@/components/ui/custom/tab-button";
import { OptionsInput } from "./OptionsInput";
import { useGetAllDepartmentGroupsQuery } from "@/store/workspace_settings/team/departmentGroupSlice";
import { Input } from "@/components/ui/input-sanitize";
import { TextareaInput } from "@/components/ui/custom/sanitized-textarea";
import { toastApi } from "@/components/toast/ToastProvider";
import { handleError, normalizeDefault } from "@/utils/shared.utils";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import FieldLabel from "@/components/ui/custom/field-label";

interface fieldEditModalProps {
  editableFieldId: string;
  setEditableField: (field: any | null) => void;
  onSuccess: () => void;
}

const validationKeyMap: Record<string, string> = {
  greater_than: "greater_than_today",
  less_than: "lesser_than_today",
  greater_equal: "greater_than_or_equal_to_today",
  less_equal: "lesser_than_or_equal_to_today",
  current_date: "current_date",
};

const FieldEditModal: React.FC<fieldEditModalProps> = ({
  editableFieldId,
  setEditableField,
  onSuccess,
}) => {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [formFieldId, setFormFieldId] = useState<string | null>(null);
  const [masterFieldId, setMasterFieldId] = useState<string | null>(null);
  const [currentFieldData, setCurrentFieldData] = useState<any | null>(null);
  const [visibilitySelectValue, setVisibilitySelectValue] = useState("");
  const [editPermissionSelectValue, setEditPermissionSelectValue] =
    useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPermissionsLoading, setIsPermissionsLoading] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [originalFieldData, setOriginalFieldData] = useState<any | null>(null);
  const [dateValidation, setDateValidation] = useState<string>("");
  const [originalDateValidation, setOriginalDateValidation] =
    useState<string>("");
  const [formFieldDetails, setFormFieldDetails] = useState<any>(null);
  const [isFieldLoading, setIsFieldLoading] = useState(false);

  const { data: departmentGroupsResponse } = useGetAllDepartmentGroupsQuery();
  const departmentGroups = departmentGroupsResponse?.data ?? [];

  const { data: levelsResponse, isLoading: isLoadingLevels } =
    useGetEntityLevelsQuery();

  useEffect(() => {
    const fetchFieldDetails = async () => {
      if (!editableFieldId) return;
      setIsFieldLoading(true);
      try {
        const response = await getRequest(
          `/forms/formFields/${editableFieldId}`
        );
        if (response.success) {
          setFormFieldDetails(response.data);
        } else {
          toastApi.error("Failed to load form field details.");
        }
      } catch (error: any) {
        handleError(error);
      } finally {
        setIsFieldLoading(false);
      }
    };

    fetchFieldDetails();
  }, [editableFieldId]);

  const availableLevels = useMemo(() => {
    if (!levelsResponse?.data) return [];
    return [...levelsResponse.data]
      .filter((level) => level.is_active)
      .sort((a, b) => a.level_hierarchy - b.level_hierarchy);
  }, [levelsResponse]);

  const fetchData = async (currentFormFieldId: string) => {
    if (!currentFormFieldId) return;
    setIsPermissionsLoading(true);

    try {
      const response = await getRequest(
        `/form-field-permissions/${currentFormFieldId}`
      );
      if (response.success && Array.isArray(response.data.data)) {
        const viewGroups = response.data.data
          .filter((p: any) => p.permission === "VIEW" && p.group?.id)
          .map((p: any) => ({ id: p.group.id, name: p.group.name }));

        const editGroups = response.data.data
          .filter((p: any) => p.permission === "EDIT" && p.group?.id)
          .map((p: any) => ({ id: p.group.id, name: p.group.name }));

        setCurrentFieldData((prevData: any) => {
          if (!prevData) return null;
          const updatedData = {
            ...prevData,
            visibilityGroups: [
              ...new Map(
                [...(prevData.visibilityGroups || []), ...viewGroups].map(
                  (g) => [g.id, g]
                )
              ).values(),
            ],
            editPermissionGroups: [
              ...new Map(
                [...(prevData.editPermissionGroups || []), ...editGroups].map(
                  (g) => [g.id, g]
                )
              ).values(),
            ],
          };
          setOriginalFieldData(structuredClone(updatedData));
          return updatedData;
        });
      } else {
        toastApi.warning("Could not load field permissions.");
      }
    } catch (error: any) {
      toastApi.error(error?.message || "Error fetching field permissions.");
    } finally {
      setIsPermissionsLoading(false);
    }
  };

  useEffect(() => {
    if (!formFieldDetails?.data) return;

    const apiField = formFieldDetails.data;
    setFormFieldId(apiField.id);
    setMasterFieldId(apiField.field?.id || null);

    const rules =
      typeof apiField.validation_rules === "string"
        ? JSON.parse(apiField.validation_rules)
        : apiField.validation_rules || {};

    const activeDateKey = Object.keys(validationKeyMap).find(
      (key) => rules[validationKeyMap[key]]
    );

    const parsedData = {
      isMandatory: rules.mandatory ?? false,
      disable: rules.disable ?? false,
      minLength: rules.minLength ?? "",
      maxLength: rules.maxLength ?? "",
      highlight: rules.highlight ?? false,
      validate_unique: rules.validate_unique ?? "NONE",

      name: apiField.name || "",
      fieldName: apiField.field?.name || "",
      type: apiField.field?.type || "",
      defaultValue: apiField.default_value ?? "",
      options: apiField.field?.options || [],

      enableQuickAdd: apiField.isQuickAddEnabled,
      isQuickView: apiField.is_quick_view,
      isInternalFormField: apiField.is_internal_form_field,
      level_hierarchy_id: apiField.level_hierarchy_id,

      visibilityGroups: [],
      editPermissionGroups: [],
    };

    setCurrentFieldData(parsedData);
    setOriginalFieldData(structuredClone(parsedData));
    setDateValidation(activeDateKey || "");
    setOriginalDateValidation(activeDateKey || "");

    fetchData(apiField.id);
  }, [formFieldDetails]);

  const isDirty = () => {
    if (!currentFieldData || !originalFieldData) return false;
    switch (activeTab) {
      case 0:
        return (
          currentFieldData.name !== originalFieldData.name ||
          JSON.stringify(currentFieldData.defaultValue) !==
            JSON.stringify(originalFieldData.defaultValue) ||
          JSON.stringify(currentFieldData.options) !==
            JSON.stringify(originalFieldData.options) ||
          currentFieldData.level_hierarchy_id !==
            originalFieldData.level_hierarchy_id
        );
      case 1:
        return (
          currentFieldData.isMandatory !== originalFieldData.isMandatory ||
          String(currentFieldData.minLength) !==
            String(originalFieldData.minLength) ||
          String(currentFieldData.maxLength) !==
            String(originalFieldData.maxLength) ||
          dateValidation !== originalDateValidation ||
          currentFieldData.enableQuickAdd !==
            originalFieldData.enableQuickAdd ||
          currentFieldData.isQuickView !== originalFieldData.isQuickView ||
          currentFieldData.validate_unique !==
            originalFieldData.validate_unique ||
          currentFieldData.tooltip !== originalFieldData.tooltip
        );
      case 2:
        const viewGroupsChanged =
          JSON.stringify(
            [...(currentFieldData.visibilityGroups || [])].sort()
          ) !==
          JSON.stringify(
            [...(originalFieldData.visibilityGroups || [])].sort()
          );
        const editGroupsChanged =
          JSON.stringify(
            [...(currentFieldData.editPermissionGroups || [])].sort()
          ) !==
          JSON.stringify(
            [...(originalFieldData.editPermissionGroups || [])].sort()
          );
        return viewGroupsChanged || editGroupsChanged;
      default:
        return false;
    }
  };

  const handleTabChange = (nextTabIndex: number) => {
    if (nextTabIndex === activeTab) return;
    if (isDirty()) {
      toastApi.warning("Please save changes you made in this tab", {
        action: {
          label: "Change anyway",
          onClick: () => {
            setCurrentFieldData(structuredClone(originalFieldData));
            setDateValidation(originalDateValidation);
            setActiveTab(nextTabIndex);
          },
        },
      });
    } else {
      setActiveTab(nextTabIndex);
    }
  };

  const handleFieldChange = (key: string, value: any) => {
    if (!currentFieldData) return;
    const updatedValue =
      key === "isMandatory" || key === "enableQuickAdd"
        ? typeof value === "boolean"
          ? value
          : value?.target?.checked ?? false
        : value;
    setCurrentFieldData({ ...currentFieldData, [key]: updatedValue });
  };

  const handleAddGroup = (
    groupType: "visibilityGroups" | "editPermissionGroups",
    groupId: string
  ) => {
    if (!groupId || !currentFieldData) return;
    const currentGroups = currentFieldData[groupType] || [];
    const groupObj = departmentGroups.find((g: any) => g.id === groupId);
    if (!groupObj) return;

    if (!currentGroups.some((g: any) => g.id === groupObj.id)) {
      handleFieldChange(groupType, [...currentGroups, groupObj]);
    }

    if (groupType === "visibilityGroups") setVisibilitySelectValue("");
    else setEditPermissionSelectValue("");
  };

  const handleRemoveGroup = (
    groupType: "visibilityGroups" | "editPermissionGroups",
    groupIdToRemove: string
  ) => {
    if (!currentFieldData) return;
    handleFieldChange(
      groupType,
      (currentFieldData[groupType] || []).filter(
        (g: { id: string; name: string }) => g.id !== groupIdToRemove
      )
    );
  };

  const shouldShowOptions =
    currentFieldData?.type && dropdownInputs.includes(currentFieldData.type);

  const handleClose = () => {
    setEditableField(null);
    setCurrentFieldData(null);
    setOriginalFieldData(null);
  };

  const submitGeneralTab = async () => {
    if (!formFieldId) {
      toastApi.error("Form Field ID is missing.");
      return;
    }
    if (!currentFieldData?.name?.trim()) {
      toastApi.error("Field Label is required.");
      return;
    }

    setIsSubmitting(true);

    const nameChanged = currentFieldData.name !== originalFieldData.name;
    const defaultValueChanged =
      JSON.stringify(currentFieldData.defaultValue) !==
      JSON.stringify(originalFieldData.defaultValue);
    const optionsChanged =
      shouldShowOptions &&
      JSON.stringify(currentFieldData.options) !==
        JSON.stringify(originalFieldData.options);
    const fetchFromChanged =
      currentFieldData.level_hierarchy_id !==
      originalFieldData.level_hierarchy_id;

    const apiCalls: Promise<any>[] = [];

    if (nameChanged || defaultValueChanged || fetchFromChanged) {
      const formFieldPayload = {
        id: formFieldId,
        name: currentFieldData.name.trim(),
        default_value: normalizeDefault(currentFieldData.defaultValue),
        level_hierarchy_id: currentFieldData.level_hierarchy_id || null,
      };
      apiCalls.push(
        putRequest(`/forms/formfields/${formFieldId}`, formFieldPayload)
      );
    }

    if (optionsChanged) {
      if (!masterFieldId) {
        toastApi.error("Master Field ID is missing, cannot update options.");
        setIsSubmitting(false);
        return;
      }

      const changedOptions = currentFieldData.options.filter(
        (currentOpt: any) => {
          const originalOpt = originalFieldData.options.find(
            (o: any) => o.id === currentOpt.id
          );
          return (
            !originalOpt ||
            currentOpt.is_active !== originalOpt.is_active ||
            currentOpt.name !== originalOpt.name
          );
        }
      );

      if (changedOptions.length > 0) {
        const fieldPayload = {
          options: changedOptions.map((opt: any) => ({
            id: opt.id,
            name: opt.name.trim(),
            is_active:
              typeof opt.is_active === "boolean" ? opt.is_active : true,
          })),
        };
        apiCalls.push(putRequest(`/field/${masterFieldId}`, fieldPayload));
      }
    }

    if (apiCalls.length === 0) {
      toastApi.info("No changes to save.");
      setIsSubmitting(false);
      return;
    }

    try {
      const responses = await Promise.all(apiCalls);
      const allSuccess = responses.every((res) => res.success);

      if (allSuccess) {
        toastApi.success("Field updated successfully.");
        setOriginalFieldData(structuredClone(currentFieldData));
        onSuccess();
      } else {
        const firstError = responses.find((res) => !res.success);
        toastApi.error(
          firstError?.data?.message ||
            firstError?.error?.message ||
            "An error occurred during update."
        );
      }
    } catch (error: any) {
      toastApi.error(error?.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitPropertiesTab = async () => {
    if (!formFieldId) {
      toastApi.error("Field ID is missing.");
      return;
    }

    setIsSubmitting(true);
    const validationRules: { [key: string]: any } = {};
    if (currentFieldData.isMandatory) validationRules.mandatory = true;
    if (currentFieldData.disable) validationRules.disable = true;
    if (currentFieldData.minLength)
      validationRules.minLength = parseInt(currentFieldData.minLength, 10);
    if (currentFieldData.maxLength)
      validationRules.maxLength = parseInt(currentFieldData.maxLength, 10);
    if (dateValidation)
      validationRules[validationKeyMap[dateValidation]] = true;
    if (currentFieldData.highlight) validationRules.highlight = true;
    if (currentFieldData.validate_unique !== "NONE") {
      validationRules.validate_unique = currentFieldData.validate_unique;
    } else {
      validationRules.validate_unique = "NONE";
    }

    try {
      const payload = {
        validation_rules: validationRules,
        isQuickAddEnabled: currentFieldData.enableQuickAdd ?? false,
        tooltip: currentFieldData.tooltip ?? "",
        id: formFieldId,
        is_internal_form_field: currentFieldData.isInternalFormField ?? false,
        is_quick_view: currentFieldData.isQuickView ?? false,
      };

      const response = await putRequest(
        `/forms/formfields/${formFieldId}`,
        payload
      );
      if (response.success) {
        toastApi.success(
          response.data?.message || "Properties updated successfully."
        );
        setOriginalFieldData(structuredClone(currentFieldData));
        setOriginalDateValidation(dateValidation);
        onSuccess();
      } else
        toastApi.error(
          response?.data?.message || "Failed to update properties."
        );
    } catch (error: any) {
      toastApi.error(error?.message || "An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitPermissionsTab = async () => {
    if (!formFieldId) {
      toastApi.error("Field ID is missing.");
      return;
    }

    setIsSubmitting(true);
    const group_permissions = [
      ...(currentFieldData.visibilityGroups || []).map((g: any) => ({
        group_id: g.id,
        permission: "VIEW",
      })),
      ...(currentFieldData.editPermissionGroups || []).map((g: any) => ({
        group_id: g.id,
        permission: "EDIT",
      })),
    ];
    try {
      const response = await postRequest(`/form-field-permissions`, {
        form_field_id: formFieldId,
        group_permissions,
      });
      if (response.success) {
        toastApi.success(
          response.data?.message || "Permissions updated successfully."
        );
        setOriginalFieldData(structuredClone(currentFieldData));
        onSuccess();
      } else
        toastApi.error(
          response?.data?.message || "Failed to update permissions."
        );
    } catch (error: any) {
      toastApi.error(
        error?.response?.data?.message || error?.message || "An error occurred."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSave = () => {
    switch (activeTab) {
      case 0:
        submitGeneralTab();
        break;
      case 1:
        submitPropertiesTab();
        break;
      case 2:
        submitPermissionsTab();
        break;
      default:
        toastApi.error("Cannot save from this tab.");
    }
  };

  const tabs = [
    {
      label: "General",
      icon: <LucideRectangleHorizontal className="mr-2 h-4 w-4" />,
      index: 0,
    },
    {
      label: "Properties",
      icon: <ListChecks className="mr-2 h-4 w-4" />,
      index: 1,
    },
    {
      label: "Permissions",
      icon: <ShieldCheck className="mr-2 h-4 w-4" />,
      index: 2,
    },
  ];

  const validationOptions = [
    { id: "greater_equal", name: "Greater Than or Equal to Today" },
    { id: "less_equal", name: "Less Than or Equal to Today" },
    { id: "greater_than", name: "Greater Than Today" },
    { id: "less_than", name: "Less Than Today" },
    { id: "current_date", name: "Is Today" },
  ];

  const renderDefaultValueInput = () => {
    switch (currentFieldData.type) {
      case FieldMasterType.TEXT:
      case FieldMasterType.EMAIL:
      case FieldMasterType.PASSWORD:
        return (
          <div>
            <FieldLabel htmlFor="defaultValue" showStar>
              Default Value
            </FieldLabel>
            <Input
              id="defaultValue"
              value={currentFieldData.defaultValue || ""}
              onChange={(e) =>
                handleFieldChange("defaultValue", e.target.value)
              }
              type="text"
            />
          </div>
        );
      case FieldMasterType.NUMBER:
        return (
          <div>
            <FieldLabel htmlFor="defaultValue" showStar>
              Default Value
            </FieldLabel>
            <Input
              id="defaultValue"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={currentFieldData.defaultValue ?? ""}
              onChange={(e) =>
                handleFieldChange(
                  "defaultValue",
                  e.target.value.replace(/[^0-9]/g, "")
                )
              }
            />
          </div>
        );
      case FieldMasterType.TEXT_AREA:
        return (
          <div>
            <FieldLabel htmlFor="defaultValue" showStar>
              Default Value
            </FieldLabel>
            <TextareaInput
              id="defaultValue"
              value={currentFieldData.defaultValue || ""}
              onChange={(e) =>
                handleFieldChange("defaultValue", e.target.value)
              }
            />
          </div>
        );
      case FieldMasterType.DATE:
        return (
          <div>
            <FieldLabel htmlFor="defaultValue" showStar>
              Default Value
            </FieldLabel>
            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !currentFieldData.defaultValue && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {currentFieldData.defaultValue
                    ? format(new Date(currentFieldData.defaultValue), "PPP")
                    : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  captionLayout="dropdown"
                  selected={
                    currentFieldData.defaultValue
                      ? new Date(currentFieldData.defaultValue)
                      : undefined
                  }
                  onSelect={(date) => {
                    handleFieldChange("defaultValue", date?.toISOString());
                    setIsPopoverOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>
        );
      case FieldMasterType.DROPDOWN_SINGLE:
      case FieldMasterType.DROPDOWN_MULTI:
      case FieldMasterType.RADIO:
        return (
          <div>
            <FieldLabel htmlFor="defaultValue" showStar>
              Default Value
            </FieldLabel>
            <SearchSelect
              value={currentFieldData.defaultValue || ""}
              onValueChange={(value) =>
                handleFieldChange("defaultValue", value)
              }
              placeholder="Select a default option"
              options={
                currentFieldData.options
                  ?.filter((option: any) => option.name)
                  ?.map((option: any) => ({
                    id: option.name,
                    name: option.name,
                  })) ?? []
              }
              search={true}
              multi={false}
              className="w-full"
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <SheetModal
      title="Edit Form Field"
      isOpen={Boolean(editableFieldId)}
      onClose={handleClose}
      onSave={handleSave}
      isSaving={isSubmitting}
    >
      {isFieldLoading && (
        <div className="p-8">
          <PageLoader />
        </div>
      )}
      {!isFieldLoading && currentFieldData && (
        <>
          <div className="border-b px-8 flex items-center gap-4">
            {tabs.map(({ label, icon, index }) => (
              <TabButton
                key={index}
                label={label}
                icon={icon}
                isActive={activeTab === index}
                onClick={() => handleTabChange(index)}
              />
            ))}
          </div>
          <div className="p-8 pt-6 max-h-[calc(100vh-30vh)] overflow-y-auto custom-scrollbar">
            {activeTab === 0 && (
              <div className="space-y-4">
                <div>
                  <FieldLabel htmlFor="fieldLabel" showStar>
                    Field Label
                  </FieldLabel>
                  <Input
                    id="fieldLabel"
                    value={currentFieldData.name || ""}
                    onChange={(e) => handleFieldChange("name", e.target.value)}
                    disabled={isSubmitting}
                    type="text"
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="fieldName" showStar>
                    Field Name
                  </FieldLabel>
                  <Input
                    id="fieldName"
                    value={currentFieldData.fieldName || ""}
                    disabled
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="fieldType" showStar>
                    Field Type
                  </FieldLabel>
                  <Select
                    value={currentFieldData.type || ""}
                    onValueChange={(value) => handleFieldChange("type", value)}
                    disabled
                  >
                    <SelectTrigger id="fieldType" className="w-full mt-1">
                      <SelectValue placeholder="Select Field Type" />
                    </SelectTrigger>
                    <SelectContent>
                      {(fieldTypeOptions || []).map(
                        (option: { value: string; label: string }) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>
                {shouldShowOptions && (
                  <OptionsInput
                    key={formFieldId}
                    name="options"
                    label="Field Options"
                    required={true}
                    optionsAsObjects={true}
                    updateMode={true}
                    setValue={(fieldName: string, value: unknown) => {
                      handleFieldChange(fieldName, value);
                    }}
                    getValues={
                      ((...args: any[]) => {
                        if (args.length === 0) return currentFieldData;
                        return currentFieldData?.[args[0]];
                      }) as any
                    }
                    error={undefined}
                    onSuccessfulToggle={onSuccess}
                  />
                )}
                {renderDefaultValueInput()}
                {currentFieldData?.type === FieldMasterType.TEXT && (
                  <div>
                    <Label>Fetch From</Label>
                    <SearchSelect
                      value={currentFieldData.level_hierarchy_id || ""}
                      onValueChange={(value) =>
                        handleFieldChange("level_hierarchy_id", value)
                      }
                      placeholder="Select level"
                      options={
                        availableLevels?.map((option: any) => ({
                          id: option.level_hierarchy,
                          name: option.name,
                        })) ?? []
                      }
                      search={true}
                      multi={false}
                      disabled={isLoadingLevels}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            )}
            {activeTab === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isMandatory"
                      checked={currentFieldData.isMandatory || false}
                      onCheckedChange={(checked) =>
                        handleFieldChange("isMandatory", checked)
                      }
                      disabled={isSubmitting}
                    />
                    <Label htmlFor="isMandatory">Mandatory</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="disable"
                      checked={currentFieldData.disable || false}
                      onCheckedChange={(checked) =>
                        handleFieldChange("disable", checked)
                      }
                      disabled={isSubmitting}
                    />
                    <Label htmlFor="disable">Disable</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="enableQuickAdd"
                      checked={currentFieldData.enableQuickAdd || false}
                      onCheckedChange={(checked) =>
                        handleFieldChange("enableQuickAdd", checked)
                      }
                      disabled={isSubmitting}
                    />
                    <Label htmlFor="enableQuickAdd">Enable in Quick Add</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isQuickView"
                      checked={currentFieldData.isQuickView || false}
                      onCheckedChange={(checked) =>
                        handleFieldChange("isQuickView", checked)
                      }
                      disabled={isSubmitting}
                    />
                    <Label htmlFor="isQuickView">Enable in Quick View</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isInternalFormField"
                      checked={currentFieldData.isInternalFormField || false}
                      onCheckedChange={(checked) =>
                        handleFieldChange("isInternalFormField", checked)
                      }
                      disabled={isSubmitting}
                    />
                    <Label htmlFor="isInternalFormField">
                      Internal Form Field
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="highlight"
                      checked={currentFieldData.highlight || false}
                      onCheckedChange={(checked) =>
                        handleFieldChange("highlight", checked)
                      }
                      disabled={isSubmitting}
                    />
                    <Label htmlFor="highlight">Highlight</Label>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="validate_unique"
                        checked={
                          currentFieldData.validate_unique === "HARD_STOP" ||
                          currentFieldData.validate_unique === "SOFT_STOP"
                        }
                        onCheckedChange={(checked) => {
                          if (!checked) {
                            handleFieldChange("validate_unique", "NONE");
                          } else {
                            const newValue =
                              currentFieldData.validate_unique === "NONE"
                                ? "HARD_STOP"
                                : currentFieldData.validate_unique;
                            handleFieldChange("validate_unique", newValue);
                          }
                        }}
                        disabled={isSubmitting}
                      />
                      <Label htmlFor="validate_unique">Validate Unique</Label>
                    </div>

                    {currentFieldData.validate_unique !== "NONE" && (
                      <div className="ml-6 mt-2">
                        <RadioGroup
                          value={currentFieldData.validate_unique}
                          onValueChange={(value) =>
                            handleFieldChange("validate_unique", value)
                          }
                          className="flex gap-6"
                          disabled={isSubmitting}
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem
                              value="HARD_STOP"
                              id="vu-hard-stop"
                            />
                            <Label htmlFor="vu-hard-stop">Hard Stop</Label>
                          </div>

                          <div className="flex items-center space-x-2">
                            <RadioGroupItem
                              value="SOFT_STOP"
                              id="vu-soft-stop"
                            />
                            <Label htmlFor="vu-soft-stop">Soft Stop</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    )}
                  </div>
                </div>
                {!dropdownInputs.includes(currentFieldData?.type) &&
                  currentFieldData?.type !== "DATE" && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="minLength">Min Length</Label>
                        <Input
                          id="minLength"
                          type="number"
                          min="0"
                          value={currentFieldData.minLength ?? ""}
                          onChange={(e) =>
                            handleFieldChange("minLength", e.target.value)
                          }
                          placeholder="e.g., 5"
                          className="mt-1"
                          disabled={isSubmitting}
                        />
                      </div>
                      <div>
                        <Label htmlFor="maxLength">Max Length</Label>
                        <Input
                          id="maxLength"
                          type="number"
                          min={
                            currentFieldData.minLength
                              ? parseInt(currentFieldData.minLength, 10) || 0
                              : 0
                          }
                          value={currentFieldData.maxLength ?? ""}
                          onChange={(e) =>
                            handleFieldChange("maxLength", e.target.value)
                          }
                          placeholder="e.g., 100"
                          className="mt-1"
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>
                  )}
                {currentFieldData?.type === "DATE" && (
                  <div>
                    <Label className="mb-1">Date Validation</Label>
                    <SearchSelect
                      value={dateValidation}
                      onValueChange={(v) => setDateValidation(v as string)}
                      placeholder="Select validation"
                      options={validationOptions}
                      className="max-w-[380px]"
                      search={true}
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="tooltip">Tooltip</Label>
                  <TextareaInput
                    id="tooltip"
                    value={currentFieldData.tooltip || ""}
                    onChange={(e) =>
                      handleFieldChange("tooltip", e.target.value)
                    }
                    placeholder="Enter help text shown to users"
                    className="mt-1"
                    rows={3}
                    disabled={isSubmitting}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Provide helpful information about this field.
                  </p>
                </div>
              </div>
            )}
            {activeTab === 2 && (
              <div className="space-y-6">
                <div>
                  <Label htmlFor="visibilitySelect">View</Label>
                  <div className="border p-2 rounded-lg mt-1">
                    <Select
                      value={visibilitySelectValue}
                      onValueChange={(value) => {
                        handleAddGroup("visibilityGroups", value);
                      }}
                      disabled={isSubmitting || isPermissionsLoading}
                    >
                      <SelectTrigger
                        id="visibilitySelect"
                        className="w-full mt-1 border-none shadow-none focus:ring-0"
                      >
                        <SelectValue placeholder="Select Group to Add Visibility" />
                      </SelectTrigger>
                      <SelectContent>
                        {(departmentGroups || []).map((opt: any) => (
                          <SelectItem
                            key={opt.id}
                            value={opt.id}
                            disabled={(
                              currentFieldData.visibilityGroups || []
                            ).some((g: any) => g.id === opt.id)}
                          >
                            {opt.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <div className="flex flex-wrap gap-2 mt-3 p-1">
                      {(currentFieldData.visibilityGroups || []).map(
                        (group: { id: string; name: string }) => (
                          <Badge
                            key={group.id}
                            variant="secondary"
                            className="border font-light border-border text-primary rounded-md px-2 py-1 text-sm"
                          >
                            {group.name}
                            <button
                              type="button"
                              className="ml-1.5 p-0.5 cursor-pointer rounded-full text-primary hover:text-destructive hover:bg-destructive/10 focus:outline-none focus:ring-1 focus:ring-ring focus:ring-offset-1"
                              onClick={() =>
                                handleRemoveGroup("visibilityGroups", group.id)
                              }
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        )
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <Label htmlFor="editPermissionSelect">Edit</Label>
                  <div className="border p-2 rounded-lg mt-1 bg-background">
                    <Select
                      value={editPermissionSelectValue}
                      onValueChange={(value) => {
                        handleAddGroup("editPermissionGroups", value);
                      }}
                      disabled={isSubmitting || isPermissionsLoading}
                    >
                      <SelectTrigger
                        id="editPermissionSelect"
                        className="w-full mt-1 border-none shadow-none focus:ring-0"
                      >
                        <SelectValue placeholder="Select Group to Add Edit Permission" />
                      </SelectTrigger>
                      <SelectContent>
                        {(departmentGroups || []).map((opt: any) => (
                          <SelectItem
                            key={opt.id}
                            value={opt.id}
                            disabled={(
                              currentFieldData.editPermissionGroups || []
                            ).some((g: any) => g.id === opt.id)}
                          >
                            {opt.name}
                          </SelectItem>
                        ))}
                        {departmentGroups.length === 0 && (
                          <p className="p-4 text-sm text-muted-foreground">
                            No department groups found.
                          </p>
                        )}
                      </SelectContent>
                    </Select>
                    <div className="flex flex-wrap gap-2 mt-3 p-1">
                      {(currentFieldData.editPermissionGroups || []).map(
                        (group: { id: string; name: string }) => (
                          <Badge
                            key={group.id}
                            variant="secondary"
                            className="border font-light border-border text-primary rounded-md px-2 py-1 text-sm"
                          >
                            {group.name}
                            <button
                              type="button"
                              className="ml-1.5 p-0.5 cursor-pointer rounded-full text-primary hover:text-destructive hover:bg-destructive/10 focus:outline-none focus:ring-1 focus:ring-ring focus:ring-offset-1"
                              onClick={() =>
                                handleRemoveGroup(
                                  "editPermissionGroups",
                                  group.id
                                )
                              }
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </SheetModal>
  );
};

export default FieldEditModal;
