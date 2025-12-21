import React from "react";
import { FaCheck } from "react-icons/fa6";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ProgressStepperProps {
  steps: string[];
  currentStep: number;
}

const ProgressStepper: React.FC<ProgressStepperProps> = ({
  steps,
  currentStep,
}) => {
  if (!steps || steps.length === 0) {
    return null;
  }

  const getLineWidthClass = () => {
    const stepsCount = steps.length;
    if (stepsCount <= 3) return "after:w-10 md:after:w-[150px]";
    if (stepsCount <= 5) return "after:w-12 md:after:w-28";
    if (stepsCount <= 7) return "after:w-8 md:after:w-16";
    return "after:w-4 md:after:w-[80px]";
  };

  const getGapClass = () => {
    const stepsCount = steps.length;
    if (stepsCount <= 3) return "gap-8 md:gap-28";
    if (stepsCount <= 5) return "gap-6 md:gap-20";
    if (stepsCount <= 7) return "gap-4 md:gap-12";
    return "gap-2 md:gap-6";
  };

  const gapClass = getGapClass();
  const lineWidthClass = getLineWidthClass();

  return (
    <TooltipProvider>
      <div className="absolute bottom-0 w-full p-4 flex justify-center items-center bg-gray-50 border-t rounded-b-lg z-10 h-20">
        <ol
          className={`relative flex flex-row justify-start ${gapClass} text-gray-500`}
        >
          {steps.map((stepName, index) => {
            const isCompleted = index < currentStep;
            const isActive = index === currentStep;
            const showLine = index < steps.length - 1;

            const isLongName = stepName.split(" ").length > 2;
            const displayName = isLongName
              ? `${stepName.split(" ").slice(0, 2).join(" ")}...`
              : stepName;

            const stepContent = (
              <>
                <span
                  className={`flex items-center justify-center w-4 h-4 p-1 rounded-full ${
                    isCompleted
                      ? "bg-green-600"
                      : isActive
                      ? "bg-yellow-400"
                      : "bg-slate-200"
                  }`}
                >
                  {(isCompleted || isActive) && (
                    <FaCheck className="text-white w-3 h-3" />
                  )}
                </span>
                <p
                  className={`text-xs text-center ${
                    isActive
                      ? "text-slate-800 dark:text-slate-300 font-medium"
                      : "text-gray-500"
                  }`}
                >
                  {displayName}
                </p>
              </>
            );

            return (
              <li
                key={index}
                className={`relative flex flex-col justify-start items-center text-center gap-2 mb-0 ms-12 ${
                  showLine
                    ? `after:content-[''] after:absolute after:top-[12px] after:left-full after:ml-4 md:after:ml-0 ${lineWidthClass} after:h-[2px] ${
                        isCompleted ? "after:bg-green-600" : "after:bg-gray-300"
                      }`
                    : ""
                }`}
              >
                {isLongName ? (
                  <Tooltip>
                    <TooltipTrigger className="flex flex-col items-center gap-2 cursor-default">
                      {stepContent}
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{stepName}</p>
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    {stepContent}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </TooltipProvider>
  );
};

export default ProgressStepper;

export type { ProgressStepperProps };
