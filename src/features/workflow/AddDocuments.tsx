import React, { useState, useEffect, useCallback } from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  deleteRequest,
  getRequest,
  postRequest,
  patchRequest,
} from "@/utils/api-functions";
import {
  changeEmptyToNull,
  handleError,
  handleFetchError,
} from "@/utils/shared.utils";
import { Skeleton } from "@/components/ui/skeleton";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import { Plus } from "lucide-react";
import { toastApi } from "@/components/toast/ToastProvider";
import { Input } from "@/components/ui/input-sanitize";
import { Textarea } from "@/components/ui/textarea-sanitize";
import { Switch } from "@/components/ui/switch";
import DeleteButton from "@/components/ui/custom/delete-button";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { truncateString } from "@/utils/string.utils";

interface Props {
  workflow_group_id: string | null;
  isOpen: boolean;
  onClose: () => void;
}

interface DocumentItem {
  id: string;
  name: string;
  description?: string;
  isMandatory: boolean;
  is_active: boolean;
}

const AddDocuments: React.FC<Props> = ({
  workflow_group_id,
  isOpen,
  onClose,
}) => {
  const [documentName, setDocumentName] = useState("");
  const [description, setDescription] = useState("");
  const [isMandatory, setIsMandatory] = useState(false);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<DocumentItem | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDocuments = useCallback(async () => {
    if (!workflow_group_id) return;

    setIsLoading(true);
    try {
      const response = await getRequest(
        `/workflows/set-group-document/${workflow_group_id}`
      );
      if (response.success) {
        setDocuments(response.data?.data || []);
      } else {
        toastApi.error(response?.error || "Failed to fetch documents.");
        setDocuments([]);
      }
    } catch (error) {
      handleFetchError(error);
      setDocuments([]);
    } finally {
      setIsLoading(false);
    }
  }, [workflow_group_id]);

  useEffect(() => {
    if (isOpen) {
      fetchDocuments();
    } else {
      setDocuments([]);
      setDocumentName("");
      setDescription("");
      setIsMandatory(false);
    }
  }, [isOpen, fetchDocuments]);

  const handleAddDocument = async () => {
    if (!documentName.trim() || isAdding) return;

    setIsAdding(true);
    const prePayload = {
      workflow_group_id: workflow_group_id,
      name: documentName.trim(),
      description: description.trim(),
      isMandatory: isMandatory,
    };
    const payload = changeEmptyToNull(prePayload);
    try {
      const response = await postRequest(
        "/workflows/set-group-document",
        payload
      );

      if (response.success) {
        toastApi.success(
          response?.data?.message || `Document added successfully.`
        );
        setDocumentName("");
        setDescription("");
        setIsMandatory(false);
        await fetchDocuments();
      } else {
        handleError(response.error);
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsAdding(false);
    }
  };

  const confirmDelete = (doc: DocumentItem) => {
    setDocumentToDelete(doc);
    setConfirmModalOpen(true);
  };

  const handleDeleteDocument = async () => {
    if (!documentToDelete) return;

    setIsDeleting(true);
    try {
      const response = await deleteRequest(
        `/workflows/set-group-document/${documentToDelete.id}`
      );
      if (response.success) {
        toastApi.success(response.data.message);
        await fetchDocuments();
      } else {
        toastApi.error(response.data?.message || "Failed to delete document.");
      }
    } catch (error) {
      handleError(error);
    } finally {
      setIsDeleting(false);
      setDocumentToDelete(null);
      setConfirmModalOpen(false);
    }
  };

  const handleToggleMandatory = async (doc: DocumentItem) => {
    try {
      const response = await patchRequest(
        `/workflows/set-group-document/toggle-mandatory-status`,
        { ids: [doc.id] }
      );
      if (response.success) {
        toastApi.success(
          response?.data?.message ||
            `Document "${doc.name}" set as ${
              doc.isMandatory ? "Non-Mandatory" : "Mandatory"
            }.`
        );
        await fetchDocuments();
      } else {
        toastApi.error(response?.data?.message || "Failed to update status.");
      }
    } catch (error) {
      handleError(error);
    }
  };

  const handleToggleStatus = async (doc: DocumentItem) => {
    try {
      const response = await patchRequest(
        `/workflows/set-group-document/toggle-active-status`,
        { ids: [doc.id] }
      );
      if (response.success) {
        toastApi.success(
          response?.data?.message ||
            `Document "${doc.name}" set as ${
              doc.is_active ? "Inactive" : "Active"
            }.`
        );
        await fetchDocuments();
      } else {
        toastApi.error(response?.data?.message || "Failed to update status.");
      }
    } catch (error) {
      handleError(error);
    }
  };

  return (
    <>
      <SheetModal
        title="Documents"
        isOpen={isOpen}
        onClose={onClose}
        hideFooter={true}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 space-y-4">
            <SmallText variant="muted">
              Set documents checklist for the selected group.
            </SmallText>
            <div className="space-y-3 border-b pb-4">
              <div className="flex items-center space-x-2">
                <Input
                  type="text"
                  placeholder="Enter Document Name"
                  value={documentName}
                  onChange={(e) => setDocumentName(e.target.value)}
                  className="flex-grow h-9"
                  disabled={isAdding}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Textarea
                  placeholder="Enter description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="flex-grow h-9"
                  disabled={isAdding}
                />
              </div>
              <div className="flex items-center space-x-2 justify-between">
                <div className="flex items-center space-x-2 pt-1">
                  <Checkbox
                    id="mandatory"
                    checked={isMandatory}
                    onCheckedChange={(checked) =>
                      setIsMandatory(Boolean(checked))
                    }
                    disabled={isAdding}
                  />
                  <Label
                    htmlFor="mandatory"
                    className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Set as mandatory
                  </Label>
                </div>
                <Button
                  onClick={handleAddDocument}
                  disabled={isAdding || !documentName.trim()}
                  className="h-9"
                >
                  <Plus />
                  {isAdding ? "Adding..." : "Add"}
                </Button>
              </div>
            </div>
          </div>
          <div className="space-y-3 px-6 pb-6 flex-1 overflow-y-auto h-full">
            {isLoading ? (
              Array.from({ length: 2 }).map((_, index) => (
                <Card key={index} className="rounded-sm shadow-none border">
                  <CardContent className="p-3 flex justify-between items-center">
                    <div>
                      <Skeleton className="h-4 w-[200px] mb-1.5" />
                      <Skeleton className="h-3 w-[150px] mb-1" />
                      <Skeleton className="h-3 w-[80px]" />
                    </div>
                    <Skeleton className="h-7 w-7 rounded-full" />
                  </CardContent>
                </Card>
              ))
            ) : documents.length > 0 ? (
              documents.map((doc) => (
                <Card key={doc.id} className="rounded-sm shadow-none border">
                  <CardContent className="p-3 flex justify-between gap-2">
                    <div>
                      <SmallText>{doc.name}</SmallText>
                      {doc.description && (
                        <ExtraSmallText variant="muted">
                          {doc.description}
                        </ExtraSmallText>
                      )}
                      <div className="flex items-center gap-4 mt-2">
                        <ExtraSmallText variant="muted">
                          {doc.isMandatory ? "Mandatory" : "Non Mandatory"}
                        </ExtraSmallText>
                        <Switch
                          id={`switch-${doc.id}`}
                          checked={doc.isMandatory}
                          onCheckedChange={() => handleToggleMandatory(doc)}
                        />
                      </div>
                      <div className="flex items-center gap-4 mt-2">
                        <ExtraSmallText variant="muted">
                          {doc.is_active ? "Active" : "Inactive"}
                        </ExtraSmallText>
                        <Switch
                          id={`switch-${doc.id}`}
                          checked={doc.is_active}
                          onCheckedChange={() => handleToggleStatus(doc)}
                        />
                      </div>
                    </div>

                    <DeleteButton
                      size="xs"
                      onClick={() => confirmDelete(doc)}
                    />
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="text-sm text-center text-gray-500 dark:text-gray-400 py-4">
                No documents added for this group yet.
              </p>
            )}
          </div>
        </div>
      </SheetModal>
      <ConfirmationModal
        open={isConfirmModalOpen}
        onOpenChange={setConfirmModalOpen}
        title="Confirm Deletion"
        description={
          documentToDelete
            ? `Are you sure you want to delete "${truncateString(
                documentToDelete.name,
                20
              )}"?`
            : ""
        }
        onConfirm={handleDeleteDocument}
        onCancel={() => {
          setDocumentToDelete(null);
          setConfirmModalOpen(false);
        }}
        isConfirming={isDeleting}
        confirmText="Delete"
        confirmButtonClass="bg-red-600 hover:bg-red-700"
      />
    </>
  );
};

export default AddDocuments;
