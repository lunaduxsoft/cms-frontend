import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import AlertWarning from "@/components/ui/custom/alert";
import PageTitle from "@/components/ui/custom/page-title";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export interface StepOneData {
  workflowName: string;
  workflowDescription: string;
  allowUserTranisiton: boolean;
}

interface Props {
  data: StepOneData;
  onChange: (newData: StepOneData) => void;
}

const FlowStepOne: React.FC<Props> = ({ data, onChange }) => {
  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...data, workflowName: event.target.value });
  };

  const handleDescriptionChange = (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    onChange({ ...data, workflowDescription: event.target.value });
  };

  const handleAllowUserTranisitonChange = (
    checked: boolean | "indeterminate"
  ) => {
    onChange({ ...data, allowUserTranisiton: Boolean(checked) });
  };

  return (
    <div>
      <PageTitle className="mt-2"> Fraud Workflow</PageTitle>
      <AlertWarning variant="primary" className="mt-4 mb-5">
        Please answer as many questions as possible and provide detailed
        information. If you don't have the information, leave the answer field
        blank.
      </AlertWarning>{" "}
      <div className="space-y-4">
        <div className="space-y-2">
          <Label
            htmlFor="workflowName"
            className="text-sm font-medium text-gray-700"
          >
            Workflow Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="workflowName"
            placeholder="Enter Workflow Name"
            className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 w-1/2"
            value={data.workflowName}
            onChange={handleNameChange}
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="workflowDescription"
            className="text-sm font-medium text-gray-700"
          >
            Workflow Description
          </Label>
          <Textarea
            id="workflowDescription"
            placeholder="Enter Workflow Description"
            className="min-h-[100px] border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
            value={data.workflowDescription}
            onChange={handleDescriptionChange}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox
            id="allowUserTranisiton"
            className="border-gray-400"
            checked={data.allowUserTranisiton}
            onCheckedChange={handleAllowUserTranisitonChange}
          />
          <Label
            htmlFor="allowUserTranisiton"
            className="text-sm font-medium text-gray-700 peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Allow user to choose department group for next step transition
          </Label>
        </div>
      </div>
    </div>
  );
};

export default FlowStepOne;
