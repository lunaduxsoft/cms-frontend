import { Button } from "@/components/ui/button";
import React from "react";
import SubmitButton from "@/components/ui/custom/submit-button";
import { iconMap } from "@/utils/icon-map";

interface NavigationButtonsProps {
  step: number;
  isLastStep: boolean;
  onBack: () => void;
  onNext: () => Promise<boolean> | Promise<void> | void;
  isSubmitting?: boolean;
}

const NavigationButtons: React.FC<NavigationButtonsProps> = ({
  step,
  isLastStep,

  onBack,
  onNext,
  isSubmitting = false,
}) => {
  const isSubmitAction = isLastStep;
  const RightArrowIcon = iconMap["RightArrow"];
  const LeftArrowIcon = iconMap["LeftArrow"];

  const handlePrimaryAction = async () => {
    if (onNext) {
      await onNext();
    }
  };

  return (
    <div className="flex justify-end gap-2">
      {step > 0 && (
        <Button
          variant="outline"
          onClick={onBack}
          className="text-muted shadow-none px-8"
          disabled={isSubmitting}
        >
          <LeftArrowIcon /> Back
        </Button>
      )}

      {isSubmitAction ? (
        <SubmitButton
          onClick={handlePrimaryAction}
          disabled={isSubmitting}
          isSubmitting={isSubmitting}
        >
          {isSubmitting ? "Processing..." : "Submit"}
        </SubmitButton>
      ) : (
        <Button onClick={handlePrimaryAction} disabled={isSubmitting}>
          <RightArrowIcon /> Next
        </Button>
      )}
    </div>
  );
};

export default NavigationButtons;
