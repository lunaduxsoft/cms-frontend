import React, { useState, useEffect } from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { putRequest } from "@/utils/api-functions";
import { toastApi } from "@/components/toast/ToastProvider";

interface sectionEditModalProps {
  editSection: any | null;
  setEditSection: (data: any | null) => void;
  onSuccess: () => void;
}

const SectionEditModal: React.FC<sectionEditModalProps> = ({
  editSection,
  setEditSection,
  onSuccess,
}) => {
  const [currentSectionData, setCurrentSectionData] = useState<any | null>(
    null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  useEffect(() => {
    if (editSection) {
      setCurrentSectionData({
        id: editSection.id,
        name: editSection.name || "",
        tooltip: editSection.tooltip || "",
      });
    } else {
      setCurrentSectionData(null);
    }
  }, [editSection]);

  const handleFieldChange = (field: keyof any, value: string) => {
    setCurrentSectionData((prevData: any) => {
      if (!prevData) return null;
      return {
        ...prevData,
        [field]: value,
      };
    });
  };

  const handleClose = () => {
    setEditSection(null);
    setCurrentSectionData(null);
    setIsSubmitting(false);
  };

  const handleSave = async () => {
    if (!currentSectionData?.name?.trim()) {
      toastApi.error("Section Title cannot be empty.");
      return;
    }

    if (!currentSectionData?.id) {
      toastApi.error("Cannot save section: Missing ID.");
      console.error("Missing section ID for PUT request", currentSectionData);
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        id: editSection?.id,
        name: currentSectionData.name,
        tooltip: currentSectionData.tooltip || "",
      };

      const apiEndpoint = `/forms/formFields/${currentSectionData.id}`;
      const response = await putRequest(apiEndpoint, payload);

      if (response) {
        toastApi.success("Section updated successfully!");
        onSuccess();
        handleClose();
      } else {
        toastApi.error("Failed to update section. Please try again.");
        console.error("API Error Response:", response);
      }
    } catch (error: any) {
      console.error("Error saving section:", error);
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        "An unexpected error occurred.";
      toastApi.error(`Failed to update section: ${errorMessage}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SheetModal
      title="Edit Section"
      isOpen={Boolean(editSection)}
      onClose={handleClose}
      onSave={handleSave}
      isSaving={isSubmitting}
    >
      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <Label htmlFor="section-title">Section Title</Label>
          <Input
            id="section-title"
            placeholder="Enter section title"
            value={currentSectionData?.name || ""}
            onChange={(e) => handleFieldChange("name", e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="section-tooltip">Tooltip</Label>
          <Textarea
            id="section-tooltip"
            placeholder="Enter tooltip"
            value={currentSectionData?.tooltip || ""}
            onChange={(e) => handleFieldChange("tooltip", e.target.value)}
          />
        </div>
      </div>
    </SheetModal>
  );
};

export default SectionEditModal;
