import React, { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { ChevronDown, ChevronUp } from "lucide-react";
import { CtaConfig } from "@/data/interfaces/workflow.interface";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SmallText } from "@/components/ui/custom/typography";
import { iconMap } from "@/utils/icon-map";
import { CTA_TOOLTIPS } from "@/data/constants/fraud-workflow.constants";

interface CtaConfigState {
  key: string;
  label?: string | undefined | null;
  allow_user_selection: boolean;
  allow_group_selection: boolean;
  allow_multiple_group_selection: boolean;
  is_active: boolean;
}

interface SetCtaModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  levelIndex: number | null;
  availableCtas: string[];
  initialCtaConfig: CtaConfig[];
  onUpdate: (newCtaConfig: CtaConfig[]) => void;
}

const SetCtaModal: React.FC<SetCtaModalProps> = ({
  isOpen,
  onOpenChange,
  levelIndex,
  availableCtas,
  initialCtaConfig,
  onUpdate,
}) => {
  const [currentCtaConfig, setCurrentCtaConfig] = useState<CtaConfigState[]>(
    []
  );

  const [editingCtaKey, setEditingCtaKey] = useState<string | null>(null);
  const TooltipIcon = iconMap["Tooltip"];
  useEffect(() => {
    if (isOpen) {
      const newState = availableCtas.map((ctaKey) => {
        const existingConfig = initialCtaConfig.find((c) => c.key === ctaKey);
        if (existingConfig) {
          return { ...existingConfig, is_active: true };
        }
        return {
          key: ctaKey,
          label: null,
          allow_user_selection: true,
          allow_group_selection: true,
          allow_multiple_group_selection: false,
          is_active: false,
        };
      });
      setCurrentCtaConfig(newState);
      setEditingCtaKey(null);
    }
  }, [isOpen, initialCtaConfig, availableCtas]);

  const handlePrimaryCheckboxChange = (ctaKey: string, checked: boolean) => {
    setCurrentCtaConfig((prev) => {
      return prev.map((cta) => {
        return cta.key === ctaKey ? { ...cta, is_active: checked } : cta;
      });
    });

    if (!checked && editingCtaKey === ctaKey) {
      setEditingCtaKey(null);
    }
  };

  const handleConfigChange = (
    ctaKey: string,
    field: keyof Omit<CtaConfig, "key">,
    value: string | boolean
  ) => {
    setCurrentCtaConfig((prev) =>
      prev.map((cta) => (cta.key === ctaKey ? { ...cta, [field]: value } : cta))
    );
  };

  const handleUpdateClick = () => {
    const activeCtas = currentCtaConfig
      .filter((cta) => cta.is_active)
      .map(({ is_active, ...rest }) => rest);

    onUpdate(activeCtas);
    onOpenChange(false);
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  const getCtaLabel = (cta: string): string => {
    return cta
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  return (
    <SheetModal
      title={`Configure CTAs for Level ${
        levelIndex !== null ? levelIndex + 1 : ""
      }`}
      isOpen={isOpen}
      onClose={handleClose}
      onSave={handleUpdateClick}
      saveText="Update CTAs"
    >
      <div className="grid gap-3 p-4 overflow-y-auto max-h-[75vh]">
        {currentCtaConfig.map((ctaConfig) => {
          const { key: ctaKey, is_active: isSelected } = ctaConfig;

          return (
            <div
              key={ctaKey}
              className="flex flex-col space-y-2 border p-3 rounded-md transition-all"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id={`cta-${ctaKey}`}
                    checked={isSelected}
                    onCheckedChange={(checked) =>
                      handlePrimaryCheckboxChange(ctaKey, checked === true)
                    }
                  />
                  <div className="flex gap-2 items-center w-fit cursor-pointer">
                    <SmallText>{getCtaLabel(ctaKey)}</SmallText>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <SmallText className="cursor-help" variant="muted">
                            <TooltipIcon className="w-4 h-4" />
                          </SmallText>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs p-2 text-sm">
                          {CTA_TOOLTIPS[ctaKey]}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </div>
                {isSelected && (
                  <button
                    onClick={() =>
                      setEditingCtaKey((prev) => {
                        return prev === ctaKey ? null : ctaKey;
                      })
                    }
                    aria-label="Toggle CTA"
                  >
                    {editingCtaKey === ctaKey ? (
                      <ChevronUp size={14} className="transition-transform" />
                    ) : (
                      <ChevronDown size={14} className="transition-transform" />
                    )}
                  </button>
                )}
              </div>

              {isSelected && editingCtaKey === ctaKey && (
                <div className="pl-6 space-y-4 pt-3 border-t mt-2 animate-in fade-in-0 slide-in-from-top-2 duration-300">
                  <div className="space-y-1">
                    <Label htmlFor={`label-${ctaKey}`}>Custom Label</Label>
                    <Input
                      id={`label-${ctaKey}`}
                      placeholder="e.g., Send to Manager"
                      value={ctaConfig.label || ""}
                      onChange={(e) =>
                        handleConfigChange(ctaKey, "label", e.target.value)
                      }
                    />
                  </div>
                  {!["ASSIGN_USER", "ASSIGN_GROUP"].includes(ctaKey) && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`user-select-${ctaKey}`}
                        checked={ctaConfig.allow_user_selection}
                        onCheckedChange={(checked) =>
                          handleConfigChange(
                            ctaKey,
                            "allow_user_selection",
                            checked === true
                          )
                        }
                      />
                      <Label htmlFor={`user-select-${ctaKey}`}>
                        Allow User Selection
                      </Label>
                    </div>
                  )}

                  {["APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT"].includes(ctaKey) && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`group-select-${ctaKey}`}
                        checked={ctaConfig.allow_group_selection}
                        onCheckedChange={(checked) =>
                          handleConfigChange(
                            ctaKey,
                            "allow_group_selection",
                            checked === true
                          )
                        }
                      />
                      <Label htmlFor={`group-select-${ctaKey}`}>
                        Allow Group Selection
                      </Label>
                    </div>
                  )}
                  {[
                    "ASSIGN_GROUP",
                    "APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT",
                  ].includes(ctaKey) && (
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id={`multi-dept-${ctaKey}`}
                        checked={ctaConfig.allow_multiple_group_selection}
                        onCheckedChange={(checked) =>
                          handleConfigChange(
                            ctaKey,
                            "allow_multiple_group_selection",
                            checked === true
                          )
                        }
                      />
                      <Label htmlFor={`multi-dept-${ctaKey}`}>
                        Allow Multiple Departments
                      </Label>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SheetModal>
  );
};

export default SetCtaModal;
