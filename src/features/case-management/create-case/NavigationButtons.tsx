import { Button } from "@/components/ui/button";
import {
  HiArrowLeftCircle,
  HiArrowRightCircle,
  HiCheckCircle,
} from "react-icons/hi2";
import { Loader2 } from "lucide-react";
import React from "react";

interface NavigationButtonsProps {
  step: number;
  isLastStep: boolean;
  onBack?: () => void;
  onNext?: (() => Promise<void> | void) | undefined;
  onCancel: () => void;
  isLoading?: boolean;
  isEntitySelectionMode?: boolean;
}

const NavigationButtons: React.FC<NavigationButtonsProps> = ({
  step,
  isLastStep,
  onBack,
  onNext,
  isLoading = false,
  isEntitySelectionMode = false,
}) => {
  return (
    <div className="flex justify-end gap-2">
      {!isEntitySelectionMode && step > 0 && onBack && (
        <Button
          variant="outline"
          onClick={onBack}
          className="text-[#7F7F83] border-[#DADCE0] shadow-none px-8"
          disabled={isLoading}
        >
          <HiArrowLeftCircle /> Back
        </Button>
      )}

      {onNext && (
        <Button
          onClick={onNext}
          disabled={isLoading || typeof onNext === "undefined"}
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : isLastStep ? (
            <HiCheckCircle size={18} />
          ) : (
            <HiArrowRightCircle size={18} />
          )}
          {isLoading
            ? "Processing..."
            : isLastStep
            ? "Submit"
            : isEntitySelectionMode
            ? "Continue"
            : "Next"}
        </Button>
      )}
    </div>
  );
};

export default NavigationButtons;
