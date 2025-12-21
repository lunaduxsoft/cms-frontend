import SearchSelect from "@/components/ui/custom/search-select";
import SheetModal from "@/components/ui/custom/sheet-modal";
import TabButton from "@/components/ui/custom/tab-button";
import { useGetInvestigationConfigQuery } from "@/store/workspace_settings/customisation/investigationApiSlice";
import { useGetNoticeConfigQuery } from "@/store/workspace_settings/modules/noticesModuleApiSlice";
import { FileSearch, MessageSquareDot, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FaRegListAlt } from "react-icons/fa";
import { useSearchParams } from "react-router-dom";
import { useVariablesModal } from "./hooks/useVariablesModal";
import { toastApi } from "@/components/toast/ToastProvider";
import { SearchBar } from "@/components/ui/custom/search-bar";
import FieldLabel from "@/components/ui/custom/field-label";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { PlaceholderKey } from "@/pages/workspace_settings/templates/CaseTemplateForm";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const FieldList = ({ fields, onCopy, onAdd }: any) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredFields = useMemo(() => {
    if (!searchQuery) return fields;
    return fields.filter((field: any) => {
      const name = field.label || field.name || "";
      return name.toLowerCase().includes(searchQuery.toLowerCase());
    });
  }, [fields, searchQuery]);

  if (!fields || fields.length === 0)
    return (
      <div className="text-sm text-gray-500 mt-2">No fields available.</div>
    );

  return (
    <TooltipProvider delayDuration={500}>
      <div className="flex flex-col flex-1 min-h-0">
        <div className="relative mb-2">
          <SearchBar
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onClear={() => setSearchQuery("")}
            placeholder="Search fields..."
            className="mb-2"
          />
        </div>

        <div className="overflow-y-auto flex-1 min-h-0">
          {filteredFields.length > 0 ? (
            <div className="flex flex-wrap gap-2 relative">
              {filteredFields.map((field: any) => {
                const fieldName = field.label || field.name;

                return (
                  <div
                    key={field.id}
                    className="group relative flex items-center gap-2 px-3 py-1 border border-dotted rounded-full text-sm bg-gray-50 hover:bg-gray-100 transition"
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span
                          className="truncate max-w-[160px] cursor-pointer"
                          onClick={() => onCopy(field)}
                        >
                          {fieldName}
                        </span>
                      </TooltipTrigger>

                      <TooltipContent side="right">{fieldName}</TooltipContent>
                    </Tooltip>

                    <button
                      onClick={() => onAdd(field)}
                      className="p-1 transition"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 text-center text-sm text-gray-500">
              No fields match your search.
            </div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
};

const VariablesModal = ({ isOpen, onClose, onInsertVariable }: any) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("variablesTab") || "Form Types";

  const { data: investigationConfig, isLoading: invLoading } =
    useGetInvestigationConfigQuery();
  const isInvestigationEnabled =
    !invLoading && investigationConfig?.data?.is_enabled;

  const { data: noticeConfig, isLoading: noticeLoading } =
    useGetNoticeConfigQuery();
  const isNoticesEnabled = !noticeLoading && noticeConfig?.data?.is_enabled;
  const { data: entityLevelsData, isLoading: entityLoading } =
    useGetEntityLevelsQuery();

  const activeEntities = useMemo(() => {
    return entityLevelsData?.data?.filter((e: any) => e.is_active) ?? [];
  }, [entityLevelsData]);

  const {
    formData,
    formTypeOptions,
    formOptions,
    formFields,
    handleFormInputChange,
    investigationFormOptions,
    investigationFormFields,
    investigationData,
    handleInvestigationInputChange,
    noticeFormFields,
  } = useVariablesModal(isOpen, investigationConfig, noticeConfig);

  const tabs = useMemo(() => {
    const arr = [
      { icon: <FaRegListAlt />, label: "Form Types" },
      { icon: <FaRegListAlt />, label: "Case Data" },
      { icon: <FaRegListAlt />, label: "Entities" },
    ];

    if (isInvestigationEnabled)
      arr.push({ icon: <FileSearch />, label: "Investigation" });

    if (isNoticesEnabled)
      arr.push({ icon: <MessageSquareDot />, label: "Notices" });

    return arr;
  }, [isInvestigationEnabled, isNoticesEnabled]);
  useEffect(() => {
    const availableTabs = tabs.map((t) => t.label);
    if (!availableTabs.includes(activeTab) && activeTab !== "Form Types") {
      const params = new URLSearchParams(searchParams);
      params.set("variablesTab", "Form Types");
      setSearchParams(params, { replace: true });
    }
  }, [tabs, activeTab]);

  const onTabChange = (label: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("variablesTab", label);
    setSearchParams(params, { replace: false });
  };

  const validateField = (field: any) => {
    const fieldId = field.id;

    const name = field.label || field.name;
    if (!fieldId) {
      toastApi.error("Error: Field ID is missing for this variable.");
      return null;
    }
    return { fieldId, name };
  };

  const handleCopy = (field: any, type: PlaceholderKey) => {
    const valid = validateField(field);
    if (!valid) return;

    const variableString = `[{${valid.name}}]`;
    navigator.clipboard.writeText(variableString);
    toastApi.success(`Copied to clipboard`);

    onInsertVariable(valid.fieldId, valid.name, type, true);
  };

  const handleAdd = (field: any, type: PlaceholderKey) => {
    const valid = validateField(field);
    if (!valid) return;

    onInsertVariable(valid.fieldId, valid.name, type, false);
    toastApi.success("Variable added to template");
  };

  return (
    <SheetModal
      title="Variables"
      isOpen={isOpen}
      onClose={onClose}
      hideFooter
      maxWidth="max-w-[50%]"
    >
      <div className="flex flex-col h-full">
        <div className="flex gap-2 border-b px-4 sticky top-0 bg-white z-10 shrink-0 mb-2 overflow-x-auto">
          {tabs.map((tab: any, index: number) => (
            <TabButton
              key={index}
              label={tab.label}
              icon={tab.icon}
              isActive={activeTab === tab.label}
              onClick={() => onTabChange(tab.label)}
              className="!py-[7px] h-[49px] whitespace-nowrap"
            />
          ))}
        </div>

        <div className="p-4 py-2 flex flex-col flex-1 min-h-0">
          {activeTab === "Form Types" && (
            <div className="flex flex-col flex-1 min-h-0">
              <div className="flex gap-4 pb-4">
                <div className="flex-1">
                  <FieldLabel>Form Type</FieldLabel>
                  <SearchSelect
                    value={formData.formType}
                    onValueChange={(val) => {
                      if (val !== formData.formType) {
                        handleFormInputChange("formType", val as string);
                        handleFormInputChange("formId", "");
                      }
                    }}
                    placeholder="Select Form Type"
                    options={formTypeOptions}
                    search
                  />
                </div>

                <div className="flex-1">
                  <FieldLabel>Form</FieldLabel>
                  <SearchSelect
                    value={formData.formId}
                    onValueChange={(val) => {
                      if (val !== formData.formId) {
                        handleFormInputChange("formId", val as string);
                      }
                    }}
                    placeholder="Select Form"
                    options={formOptions}
                    search
                    disabled={!formData.formType}
                  />
                </div>
              </div>

              {formData.formId && (
                <div className="flex flex-col flex-1 min-h-0">
                  <FieldList
                    fields={formFields}
                    onCopy={(f: any) => handleCopy(f, PlaceholderKey.FORMFIELD)}
                    onAdd={(f: any) => handleAdd(f, PlaceholderKey.FORMFIELD)}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === "Investigation" && (
            <div className="flex flex-col flex-1 min-h-0">
              <div className="pb-4">
                <FieldLabel>Investigation Form</FieldLabel>
                <SearchSelect
                  value={investigationData.formId}
                  onValueChange={(val) => {
                    if (val !== investigationData.formId) {
                      handleInvestigationInputChange("formId", val as string);
                    }
                  }}
                  placeholder="Select Investigation Form"
                  options={investigationFormOptions}
                  search
                />
              </div>

              {investigationData.formId && (
                <div className="flex flex-col flex-1 min-h-0">
                  <FieldList
                    fields={investigationFormFields}
                    onCopy={(f: any) => handleCopy(f, PlaceholderKey.FORMFIELD)}
                    onAdd={(f: any) => handleAdd(f, PlaceholderKey.FORMFIELD)}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === "Notices" && (
            <div className="flex flex-col flex-1 min-h-0">
              <FieldList
                fields={noticeFormFields}
                onCopy={(f: any) => handleCopy(f, PlaceholderKey.FORMFIELD)}
                onAdd={(f: any) => handleAdd(f, PlaceholderKey.FORMFIELD)}
              />
            </div>
          )}

          {activeTab === "Case Data" && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                <div
                  className="group flex items-center gap-2 px-3 py-1 border border-dotted 
                   rounded-full text-sm bg-gray-50 hover:bg-gray-100 transition"
                >
                  <span
                    className="truncate max-w-[160px] cursor-pointer"
                    onClick={() => {
                      navigator.clipboard.writeText(`[{product_type}]`);
                      toastApi.success("Copied to clipboard");
                      onInsertVariable(
                        "product_type",
                        "product_type",
                        PlaceholderKey.CASE,
                        true
                      );
                    }}
                  >
                    Product Type
                  </span>
                  <button
                    onClick={() => {
                      onInsertVariable(
                        "product_type",
                        "product_type",
                        PlaceholderKey.CASE,
                        false
                      );
                      toastApi.success("Product type added");
                    }}
                    className="p-1 transition"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "Entities" && (
            <div className="flex flex-col flex-1 min-h-0">
              {entityLoading ? (
                <div className="text-sm text-gray-500">Loading...</div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {activeEntities.map((ent: any) => (
                    <div
                      key={ent.id}
                      className="group flex items-center gap-2 px-3 py-1 border border-dotted 
                       rounded-full text-sm bg-gray-50 hover:bg-gray-100 transition"
                    >
                      <span
                        className="truncate max-w-[160px] cursor-pointer"
                        onClick={() => {
                          navigator.clipboard.writeText(`[{${ent.name}}]`);
                          toastApi.success("Copied to clipboard");
                          onInsertVariable(
                            ent.name,
                            ent.name,
                            PlaceholderKey.ENTITY_HIERARCHY,
                            true
                          );
                        }}
                      >
                        {ent.name}
                      </span>

                      <button
                        onClick={() => {
                          onInsertVariable(
                            ent.name,
                            ent.name,
                            PlaceholderKey.ENTITY_HIERARCHY,
                            false
                          );
                          toastApi.success(`${ent.name} added`);
                        }}
                        className="p-1 transition"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </SheetModal>
  );
};

export default VariablesModal;
