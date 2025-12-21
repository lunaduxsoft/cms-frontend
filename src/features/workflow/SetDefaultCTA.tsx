import React, { useState, useEffect, useCallback } from "react";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import PageLoader from "@/components/ui/custom/page-loader";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { getRequest, postRequest, deleteRequest } from "@/utils/api-functions";
import { handleError, handleFetchError } from "@/utils/shared.utils";
import { StepThreeGroupItem } from "@/data/interfaces/workflow.interface";
import { Loader2 } from "lucide-react";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { toastApi } from "@/components/toast/ToastProvider";

interface SetDefaultCtaModalProps {
  isOpen: boolean;
  onClose: () => void;
  group: StepThreeGroupItem | null;
}

interface CtaRecord {
  id: string;
  cta: string;
}

const SetDefaultCtaModal: React.FC<SetDefaultCtaModalProps> = ({
  isOpen,
  onClose,
  group,
}) => {
  const [availableCtas, setAvailableCtas] = useState<string[]>([]);
  const [selectedCtas, setSelectedCtas] = useState<string[]>([]);
  const [ctaRecordMap, setCtaRecordMap] = useState<Map<string, string>>(
    new Map()
  );
  const [isLoading, setIsLoading] = useState(false);
  const [updatingCta, setUpdatingCta] = useState<string | null>(null);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [ctaToDelete, setCtaToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCtaData = useCallback(async () => {
    if (!group) return;
    setIsLoading(true);
    try {
      const [allCtasResponse, currentCtaResponse] = await Promise.all([
        getRequest("/workflows/group-default-cta/get-group-level-cta"),
        getRequest(`/workflows/group-default-cta/group/${group.id}`),
      ]);

      if (
        allCtasResponse.success &&
        Array.isArray(allCtasResponse.data?.data)
      ) {
        setAvailableCtas(allCtasResponse.data.data);
      } else {
        setAvailableCtas([]);
        toastApi.error("Failed to fetch available CTAs.");
      }

      if (
        currentCtaResponse.success &&
        Array.isArray(currentCtaResponse.data?.data)
      ) {
        const ctaRecords: CtaRecord[] = currentCtaResponse.data.data;
        const ctaStrings = ctaRecords.map((record) => record.cta);
        const recordMap = new Map(
          ctaRecords.map((record) => [record.cta, record.id])
        );
        setSelectedCtas(ctaStrings);
        setCtaRecordMap(recordMap);
      } else {
        setSelectedCtas([]);
        setCtaRecordMap(new Map());
      }
    } catch (error) {
      handleFetchError(error);
    } finally {
      setIsLoading(false);
    }
  }, [group]);

  useEffect(() => {
    if (isOpen) {
      fetchCtaData();
    }
  }, [isOpen, fetchCtaData]);

  const handleSelectionChange = async (cta: string) => {
    if (updatingCta || isDeleting) return;
    const isCurrentlySelected = selectedCtas.includes(cta);

    if (isCurrentlySelected) {
      setCtaToDelete(cta);
      setIsConfirmDeleteOpen(true);
    } else {
      setUpdatingCta(cta);
      const payload = {
        workflow_group_id: group!.id,
        cta: cta,
      };
      try {
        const response = await postRequest(
          "/workflows/group-default-cta",
          payload
        );
        if (response.success) {
          toastApi.success(`${response.data.message}`);
          await fetchCtaData();
        } else {
          toastApi.error(response.data?.message || "Failed to set CTA.");
        }
      } catch (error) {
        handleError(error);
      } finally {
        setUpdatingCta(null);
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!ctaToDelete) return;
    const recordIdToDelete = ctaRecordMap.get(ctaToDelete);
    if (!recordIdToDelete) {
      toastApi.error(
        "An error occurred: Record ID not found. Refreshing data."
      );
      await fetchCtaData();
      setIsConfirmDeleteOpen(false);
      return;
    }

    setIsDeleting(true);
    try {
      const response = await deleteRequest(
        `/workflows/group-default-cta/group/${recordIdToDelete}`
      );
      if (response.success) {
        toastApi.success(`"${getCtaLabel(ctaToDelete)}" was removed.`);
        await fetchCtaData();
      } else {
        toastApi.error(response.data?.message || "Failed to remove CTA.");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsDeleting(false);
      setIsConfirmDeleteOpen(false);
      setCtaToDelete(null);
    }
  };

  const getCtaLabel = (cta: string): string => {
    return cta
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  return (
    <>
      <SheetModal
        title={`Set Default CTA for ${group?.group.name || ""}`}
        isOpen={isOpen}
        onClose={onClose}
        hideFooter={true}
      >
        <div className="p-4">
          {isLoading ? (
            <PageLoader />
          ) : (
            <div className="grid gap-4">
              {availableCtas.length > 0 ? (
                availableCtas.map((cta) => (
                  <div
                    key={cta}
                    className="flex items-center space-x-2 border p-3 rounded-md"
                  >
                    <Checkbox
                      id={`cta-${cta}`}
                      checked={selectedCtas.includes(cta)}
                      onCheckedChange={() => handleSelectionChange(cta)}
                      disabled={updatingCta !== null || isDeleting || isLoading}
                    />
                    <Label
                      htmlFor={`cta-${cta}`}
                      className="flex-1 cursor-pointer flex justify-between items-center"
                    >
                      {getCtaLabel(cta)}
                      {updatingCta === cta && (
                        <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      )}
                    </Label>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  No default CTA options available.
                </p>
              )}
            </div>
          )}
        </div>
      </SheetModal>

      <ConfirmationModal
        open={isConfirmDeleteOpen}
        onOpenChange={setIsConfirmDeleteOpen}
        title="Are you sure "
        description={`You want to remove "${
          ctaToDelete ? getCtaLabel(ctaToDelete) : ""
        }" as a default CTA?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsConfirmDeleteOpen(false)}
        isConfirming={isDeleting}
        confirmText="Remove"
      />
    </>
  );
};

export default SetDefaultCtaModal;
