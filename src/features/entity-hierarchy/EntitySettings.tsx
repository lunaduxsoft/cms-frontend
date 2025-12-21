import React from "react";
import { useEntitySettings } from "./settings/hooks/useEntitySettings";
import EntitySettingsSkeleton from "@/components/ui/skeleton/EntitySettingsSkeleton";
import SubmitButton from "@/components/ui/custom/submit-button";
import EntityLevelItem from "./settings/components/EntityLevelItem";
import { SmallText } from "@/components/ui/custom/typography";
import { EntitySettingsProps } from "./types/entity-hierarchy.types";

const EntitySettings: React.FC<EntitySettingsProps> = ({ canWrite }) => {
  const {
    levels,
    isLoading,
    isError,
    isSaving,
    hasChanges,
    getLevelDisabledState,
    handleCheckboxChange,
    handleNameChange,
    handleSave,
  } = useEntitySettings();

  if (isLoading) {
    return <EntitySettingsSkeleton />;
  }

  if (isError) {
    return (
      <SmallText variant="error">
        Something went wrong. Please try again
      </SmallText>
    );
  }

  return (
    <div className="p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        {levels.map((level, index) => {
          const { checkboxDisabled, inputDisabled } =
            getLevelDisabledState(index);

          return (
            <EntityLevelItem
              key={index}
              index={index}
              level={level}
              canWrite={canWrite}
              checkboxDisabled={checkboxDisabled}
              inputDisabled={inputDisabled}
              onCheckboxChange={handleCheckboxChange}
              onNameChange={handleNameChange}
            />
          );
        })}
      </div>

      <div className="mt-6">
        <SubmitButton
          onClick={handleSave}
          isSubmitting={isSaving}
          disabled={!canWrite || isSaving || !hasChanges}
        >
          Submit
        </SubmitButton>
      </div>
    </div>
  );
};

export default EntitySettings;
