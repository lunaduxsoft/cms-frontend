import React from "react";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CreationRuleBuilderSkeleton from "@/components/ui/skeleton/CreationRuleBuilderSkeleton";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import SearchSelect from "@/components/ui/custom/search-select";
import { NotificationActionType, TatType } from "@/data/enums/workflows.enums";
import { ActionEditor } from "../../creation-rules/ActionEditor";
import { useTimeTriggerRuleBuilder } from "../hooks/useTimeTriggerRuleBuilder";
import RuleBuilder from "./RuleBuilder";
import FormModal from "@/components/forms/FormModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus } from "lucide-react";
import { iconMap } from "@/utils/icon-map";
import { Button } from "@/components/ui/button";

interface TimeTriggerRuleBuilderProps {
  onClose?: () => void;
  id?: string;
  nextSequenceOrder?: number;
  canWrite: boolean;
}

const TimeTriggerRuleBuilder: React.FC<TimeTriggerRuleBuilderProps> = ({
  onClose,
  id,
  nextSequenceOrder,
  canWrite,
}) => {
  const {
    state,
    actions,
    loading,
    dynamicFormNames,
    dynamicFormFields,
    formTypes,
    BEFORE_AFTER_OPTIONS,
    handleSubmit,
    handleAddAction,
    handleActionDataChange,
    handleRemoveAction,
    handleFormTypeChange,
    handleFormNameChange,
    handleTriggerTypeChange,
    updateState,
    handleRulesChange,
  } = useTimeTriggerRuleBuilder({ id, nextSequenceOrder, onClose });
  const ChevronDownIcon = iconMap["ChevronDown"];

  if (loading.isLoading) {
    return <CreationRuleBuilderSkeleton />;
  }

  return (
    <div>
      <FormModal
        title={`${id ? "Edit" : "Add New"} Time Trigger Rule`}
        onClose={() => onClose?.()}
        onSave={() =>
          handleSubmit({ preventDefault: () => {} } as React.FormEvent)
        }
      >
        <div>
          <div className="space-y-4">
            <div>
              <Label>
                Name <span className="text-red-500">*</span>
              </Label>
              <Input
                value={state.name}
                onChange={(e) => updateState({ name: e.target.value })}
                placeholder="Enter Name"
                className="lg:max-w-1/4"
                required
                disabled={!canWrite}
                maxLength={255}
              />
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                value={state.description}
                onChange={(e) => updateState({ description: e.target.value })}
                placeholder="Enter Description"
                className="lg:max-w-2/3"
                disabled={!canWrite}
                maxLength={1000}
              />
            </div>

            <div className="space-y-2">
              <Label>
                TAT Type <span className="text-red-500">*</span>
              </Label>
              <RadioGroup
                value={state.tatType}
                onValueChange={(val: TatType) => updateState({ tatType: val })}
                className="flex gap-6 mt-2"
                disabled={!canWrite}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem
                    value={TatType.SUB_STATUS_TAT}
                    id="sub_status_tat"
                  />
                  <Label htmlFor="sub_status_tat">Status TAT</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value={TatType.USER_TAT} id="user_tat" />
                  <Label htmlFor="user_tat">User TAT</Label>
                </div>
              </RadioGroup>
            </div>
            <div>
              <Paragraph fontWeight="medium">When</Paragraph>
              <RuleBuilder
                rules={state.rules}
                onChange={handleRulesChange}
                disabled={!canWrite}
              />
            </div>
          </div>
          <div className="my-6">
            <Paragraph fontWeight="medium">Filter the Triggers</Paragraph>
            <RadioGroup
              value={state.triggerType}
              onValueChange={handleTriggerTypeChange}
              className="mt-2"
              disabled={!canWrite}
            >
              <div className="flex items-center space-x-3">
                <RadioGroupItem value="TAT" id="filter-tat" />
                <Label
                  htmlFor="filter-tat"
                  className="font-normal flex-1 cursor-pointer"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-3">
                    <div className="flex items-center gap-2">
                      <SmallText
                        variant={
                          state.triggerType !== "TAT" ? "muted" : "default"
                        }
                      >
                        If TAT date matches
                      </SmallText>
                    </div>
                    <div className="flex items-center flex-wrap gap-3">
                      <Select
                        value={state.tatOffsetDirection}
                        onValueChange={(value) =>
                          updateState({ tatOffsetDirection: value })
                        }
                        disabled={state.triggerType !== "TAT" || !canWrite}
                      >
                        <SelectTrigger className="w-28">
                          <SelectValue placeholder="Before" />
                        </SelectTrigger>
                        <SelectContent>
                          {BEFORE_AFTER_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        className="w-20"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={
                          state.tatOffsetDays === null
                            ? ""
                            : state.tatOffsetDays
                        }
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw === "") {
                            updateState({ tatOffsetDays: null });
                            return;
                          }
                          if (!/^\d+$/.test(raw)) {
                            return;
                          }
                          const num = Number(raw);
                          if (num > 365) return;
                          updateState({ tatOffsetDays: num });
                        }}
                        onBlur={() => {
                          if (
                            state.tatOffsetDays === null ||
                            state.tatOffsetDays === null
                          ) {
                            updateState({ tatOffsetDays: 0 });
                          }
                        }}
                        disabled={state.triggerType !== "TAT" || !canWrite}
                      />

                      <SmallText
                        variant={
                          state.triggerType !== "TAT" ? "muted" : "default"
                        }
                      >
                        Days from TAT Due Date
                      </SmallText>
                    </div>
                  </div>
                </Label>
              </div>
              <div className="flex items-start flex-wrap gap-3">
                <RadioGroupItem
                  value="FORM_FIELD"
                  id="filter-form"
                  className="mt-3"
                />
                <Label
                  htmlFor="filter-form"
                  className="font-normal flex-1 cursor-pointer"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-2">
                    <div className="flex items-center gap-2">
                      <SmallText
                        variant={
                          state.triggerType !== "FORM_FIELD"
                            ? "muted"
                            : "default"
                        }
                      >
                        If
                      </SmallText>
                    </div>
                    <div className="flex flex-wrap gap-3 w-full">
                      <SearchSelect
                        value={state.selectedFormTypeId}
                        onValueChange={handleFormTypeChange}
                        placeholder="Select form type"
                        options={formTypes || []}
                        className="min-w-[12rem] flex-1"
                        search
                        disabled={
                          state.triggerType !== "FORM_FIELD" || !canWrite
                        }
                      />
                      <SearchSelect
                        value={state.selectedFormNameId}
                        onValueChange={handleFormNameChange}
                        placeholder={
                          loading.loadingFormNames
                            ? "Loading forms..."
                            : "Select form name"
                        }
                        options={dynamicFormNames || []}
                        className="min-w-[12rem] flex-1"
                        search
                        disabled={
                          state.triggerType !== "FORM_FIELD" ||
                          !state.selectedFormTypeId ||
                          loading.loadingFormNames ||
                          !canWrite
                        }
                      />
                      <SearchSelect
                        value={state.formFieldId}
                        onValueChange={(v) =>
                          updateState({ formFieldId: v as string })
                        }
                        placeholder={
                          loading.loadingFormFields
                            ? "Loading fields..."
                            : "Select field"
                        }
                        options={dynamicFormFields}
                        className="min-w-[12rem] flex-1"
                        search
                        disabled={
                          state.triggerType !== "FORM_FIELD" ||
                          !state.selectedFormNameId ||
                          loading.loadingFormFields ||
                          !canWrite
                        }
                        allowSelectAll={true}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                      <SmallText
                        variant={
                          state.triggerType !== "FORM_FIELD"
                            ? "muted"
                            : "default"
                        }
                      >
                        is
                      </SmallText>
                      <Select
                        value={state.tatOffsetDirection}
                        onValueChange={(value) =>
                          updateState({ tatOffsetDirection: value })
                        }
                        disabled={
                          state.triggerType !== "FORM_FIELD" || !canWrite
                        }
                      >
                        <SelectTrigger className="w-28">
                          <SelectValue placeholder="Before" />
                        </SelectTrigger>
                        <SelectContent>
                          {BEFORE_AFTER_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        className="w-20"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        value={
                          state.formFieldTatOffsetDays === null
                            ? ""
                            : state.formFieldTatOffsetDays
                        }
                        onChange={(e) => {
                          const raw = e.target.value;
                          if (raw === "") {
                            updateState({ formFieldTatOffsetDays: null });
                            return;
                          }
                          if (!/^\d+$/.test(raw)) {
                            return;
                          }
                          const num = Number(raw);
                          if (num > 365) return;
                          updateState({ formFieldTatOffsetDays: num });
                        }}
                        onBlur={() => {
                          if (
                            state.formFieldTatOffsetDays === null ||
                            state.formFieldTatOffsetDays === null
                          ) {
                            updateState({ formFieldTatOffsetDays: 0 });
                          }
                        }}
                        disabled={
                          state.triggerType !== "FORM_FIELD" || !canWrite
                        }
                      />
                      <SmallText
                        variant={
                          state.triggerType !== "FORM_FIELD"
                            ? "muted"
                            : "default"
                        }
                      >
                        Days from TAT Due Date
                      </SmallText>
                    </div>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </div>
          <div className="my-4">
            <Paragraph fontWeight="medium">Actions</Paragraph>
            <div className="mb-4 space-y-4">
              {actions.map((action, index) => (
                <ActionEditor
                  key={`${action.notification_action_type}-${index}`}
                  action={action}
                  onActionChange={(updatedAction) =>
                    handleActionDataChange(updatedAction, index)
                  }
                  onRemove={() => handleRemoveAction(index)}
                  disabled={!canWrite}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-fit flex items-center gap-2"
                    disabled={!canWrite}
                  >
                    <Plus className="w-4 h-4 text-primary" /> Add New Action{" "}
                    <ChevronDownIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem
                    onClick={() =>
                      handleAddAction(NotificationActionType.EMAIL)
                    }
                    disabled={!canWrite}
                  >
                    Send Email
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() =>
                      handleAddAction(
                        "SYSTEM_NOTIFICATION" as NotificationActionType
                      )
                    }
                    disabled={!canWrite}
                  >
                    Send Notification
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </FormModal>
    </div>
  );
};

export default TimeTriggerRuleBuilder;
