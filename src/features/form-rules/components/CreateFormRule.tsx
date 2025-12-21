import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { X } from "lucide-react";
import PageLoader from "@/components/ui/custom/page-loader";
import { Button } from "@/components/ui/button";
import CriteriaPatternEditor from "@/components/forms/rule-builder/CriteriaPatternEditor";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import { sharedFormFields } from "@/data/fields/shared";
import FormTypeConfigurationApp from "./FormTypeConfigurationApp";
import { FormRenderer } from "@/components/forms/FormRenderer";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import SubmitButton from "@/components/ui/custom/submit-button";
import CancelButton from "@/components/ui/custom/cancel-button";
import { useFormRule } from "../hooks/useCreateFormRule";
import FormRuleBuilder from "./FormRuleBuilder";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface Props {
  onClose: () => void;
  order: number;
  formRuleForEdit?: any;
  isFetchingDetails?: boolean;
}

const CreateFormRule: React.FC<Props> = ({
  onClose,
  isFetchingDetails,
  ...props
}) => {
  const {
    formMethods,
    isLoading,
    rules,
    criteriaPattern,
    formTypeMappings,
    isEditMode,
    filterType,
    setFilterType,
    handleRulesChange,
    handlePatternChange,
    handleFormTypeMappingsSave,
    onSubmit,
  } = useFormRule({ onClose, ...props });

  const {
    register,
    control,
    formState: { errors },
    handleSubmit,
    getValues,
  } = formMethods;

  if (isFetchingDetails) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-30 z-50">
        <Card className="relative w-[98%] h-[97%] bg-white shadow-lg rounded-2xl flex flex-col">
          <div className="p-4 py-[7px] flex justify-between items-center shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="text-muted"
              onClick={onClose}
            >
              <X size={18} />
            </Button>
          </div>
          <CardContent className="flex items-center justify-center h-full">
            <PageLoader />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-30 z-50">
      <Card
        className={`relative w-[98%] h-[97%] bg-white shadow-lg rounded-2xl flex flex-col overflow-hidden`}
      >
        <div className="p-4 py-[7px] flex justify-between items-center shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="text-muted cursor-pointer"
            onClick={onClose}
          >
            <X size={18} />
          </Button>
        </div>
        <div className="flex justify-between items-center border-t border-b px-6 py-2 flex-shrink-0">
          <Paragraph fontWeight="medium">
            {isEditMode ? "Edit Form Rule" : "Add New Form Rule"}
          </Paragraph>
          <div className="flex justify-end items-center gap-2">
            <CancelButton variant="outline" onClick={onClose}>
              Cancel
            </CancelButton>
            <SubmitButton
              onClick={handleSubmit(onSubmit)}
              disabled={isLoading || (rules.length > 0 && !criteriaPattern)}
            >
              {isEditMode ? "Update" : "Submit"}
            </SubmitButton>
          </div>
        </div>
        <CardContent className="mt-4 overflow-y-auto flex-grow space-y-6 p-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <PageLoader />
            </div>
          ) : (
            <>
              <div className="w-full md:w-[75%] mx-auto mt-4 mb-10 px-4 md:px-0">
                <PageTitle>
                  {isEditMode ? "Edit Rule" : "Add New Rule"}
                </PageTitle>
                <AlertMessage className="my-5">
                  Please answer as many questions as possible and provide
                  detailed information. If you don't have the information, leave
                  the answer field blank.
                </AlertMessage>
                <FormRenderer
                  fields={sharedFormFields}
                  control={control}
                  register={register}
                  getValues={getValues}
                  errors={errors}
                />
              </div>
              <div className="border-t py-6 px-4 md:px-16">
                <div>
                  <div>
                    <Paragraph fontWeight="medium">
                      Filter the triggers
                    </Paragraph>
                    <SmallText variant="muted">If a user selects</SmallText>
                  </div>
                  <div className="my-4">
                    <RadioGroup
                      value={filterType}
                      onValueChange={setFilterType}
                      className="flex gap-4 mt-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="all" id="all-cases" />
                        <Label htmlFor="all-cases" className="cursor-pointer">
                          All Cases
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="criteria" id="filter-criteria" />
                        <Label
                          htmlFor="filter-criteria"
                          className="cursor-pointer"
                        >
                          Filter Criteria
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                  {filterType === "criteria" && (
                    <FormRuleBuilder
                      rules={rules}
                      onChange={handleRulesChange}
                    />
                  )}
                </div>
                {rules.length > 0 && (
                  <div className="my-4 hidden">
                    <CriteriaPatternEditor
                      pattern={criteriaPattern}
                      ruleCount={rules.length}
                      onChange={handlePatternChange}
                    />
                  </div>
                )}
                <div className="mt-5">
                  <div className="mb-4">
                    <Paragraph fontWeight="medium">Actions</Paragraph>
                    <SmallText variant="muted">Pick appropriate form</SmallText>
                  </div>
                  <FormTypeConfigurationApp
                    data={
                      isFetchingDetails && isEditMode
                        ? undefined
                        : formTypeMappings
                    }
                    onSave={handleFormTypeMappingsSave}
                  />
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateFormRule;
