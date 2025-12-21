/**
 * Custom hook containing all business logic for SubmitModal
 */
import { useState, useMemo, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@/store/store";
import { MasterDataItem, MasterKey } from "@/data/interfaces/shared.interface";
import { fetchMasterDataUnpaginated } from "@/store/workspace_settings/customisation/masterListSlice";
import {
  useAddCaseDocumentMutation,
  useDeleteCaseDocumentMutation,
  useGetCaseDocumentsQuery,
} from "@/store/case-management/caseManagementApiSlice";
import { getRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";
import { SubStatusItem } from "../../update-case/components/UpdateCase";
import { toastApi } from "@/components/toast/ToastProvider";
import { GroupLevelItem } from "./useGroupLevels";

interface UseSubmitModalProps {
  isOpen: boolean;
  pushToNextDepartment: (
    remark: string,
    caseStatusId: string | null,
    caseUserLevelIds: string[],
    caseSubStatusId: string | null,
    caseAssignedDate: Date | undefined
  ) => void;
  selectedDepartmentIds: string[];
  setSelectedDepartmentIds: (value: string[]) => void;
  activeGroupLevel: any;
  groupLevels: GroupLevelItem[] | null;
  caseId: string;
  caseStatus: string;
  actionConfig: {
    label?: string;
    allow_user_selection?: boolean;
    allow_group_selection?: boolean;
    allow_multiple_group_selection?: boolean;
  } | null;
}

export const useSubmitModal = ({
  isOpen,
  pushToNextDepartment,
  selectedDepartmentIds,
  setSelectedDepartmentIds,
  activeGroupLevel,
  groupLevels,
  caseId,
  caseStatus,
  actionConfig,
}: UseSubmitModalProps) => {
  const dispatch = useDispatch<AppDispatch>();
  // const loggedInUser = useSelector((state: RootState) => state.auth.user);
  const caseStatuses = useSelector(
    (state: RootState) => state.masterList.data.CaseStatus
  ) as MasterDataItem[];
  const isLoadingMasterData = useSelector(
    (state: RootState) => state.masterList.loading
  );

  const [numDepartmentBlocks, setNumDepartmentBlocks] = useState(1);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [documentGroupToUpload, setDocumentGroupToUpload] = useState<{
    id: string;
    name: string;
    case_group_level: any;
  } | null>(null);
  const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<{
    id: string;
    filename: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [remarks, setRemarks] = useState<string>("");
  const [selectedCaseStatusId, setSelectedCaseStatusId] = useState<
    string | null
  >(null);
  const [selectedUsers, setSelectedUsers] = useState<{
    [index: number]: string | null;
  }>({});
  const [subStatusOptions, setSubStatusOptions] = useState<SubStatusItem[]>([]);
  const [isSubStatusLoading, setIsSubStatusLoading] = useState(false);
  const [selectedSubStatus, setSelectedSubStatus] = useState<string | null>(
    null
  );
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  const { data, isLoading } = useGetCaseDocumentsQuery({ caseId });
  const [deleteDocument] = useDeleteCaseDocumentMutation();
  const [addDocument] = useAddCaseDocumentMutation();

  const documents = data?.data || [];
  // const loggedInUserGroupIds = useMemo(
  //   () => new Set(loggedInUser?.groups?.map((g: any) => g.id) || []),
  //   [loggedInUser]
  // );

  const departmentOptions = useMemo(() => {
    if (!activeGroupLevel?.[0] || !groupLevels) return [];

    return groupLevels.map((level) => ({
      id: level.id,
      name: level.group.name,
      value: level.id,
      label: level.group.name,
    }));
  }, [activeGroupLevel, groupLevels]);

  const activeLevelDocuments = useMemo(() => {
    if (documents.length > 0 && activeGroupLevel?.[0]) {
      return documents.filter(
        (doc: any) =>
          doc.case_group_level.id === activeGroupLevel[0].case_group_level?.id
      );
    }
    return [];
  }, [documents, activeGroupLevel]);

  const caseStatusOptions = useMemo(
    () =>
      caseStatuses?.map((s) => ({
        id: s.id,
        value: s.id,
        name: s.name,
        label: s.name,
      })) || [],
    [caseStatuses]
  );

  const modalTitle = actionConfig?.label || "Approve & Push to Next Department";

  const clearFormState = useCallback(() => {
    setRemarks("");
    setSelectedDepartmentIds([]);
    setSelectedUsers({});
    setNumDepartmentBlocks(1);
    setSelectedCaseStatusId(null);
    setSelectedSubStatus(null);
    setSelectedDate(new Date());
  }, [setSelectedDepartmentIds]);

  useEffect(() => {
    if (isOpen) {
      if (caseStatus) {
        setSelectedCaseStatusId(caseStatus);
      } else if (caseStatuses?.length > 0) {
        setSelectedCaseStatusId(caseStatuses[0].id);
      }
    }
  }, [isOpen, caseStatus, caseStatuses]);

  useEffect(() => {
    if (isOpen && !caseStatuses?.length && !isLoadingMasterData) {
      dispatch(fetchMasterDataUnpaginated({ key: "CaseStatus" as MasterKey }));
    }
  }, [dispatch, isOpen, caseStatuses, isLoadingMasterData]);

  const getNextDepartmentAndUser = useCallback(() => {
    if (!activeGroupLevel?.[0] || !groupLevels) return null;

    const currentSequenceOrder =
      activeGroupLevel[0].case_group_level.sequence_order;

    const nextDepartment = groupLevels
      .filter((level) => level.sequence_order > currentSequenceOrder)
      .sort((a, b) => a.sequence_order - b.sequence_order)[0];

    if (!nextDepartment) return null;

    const firstUser = nextDepartment.case_user_level
      ?.filter((userLevel: any) => userLevel.assigned_user_id !== null)
      .sort((a: any, b: any) => a.sequence_order - b.sequence_order)[0];

    return {
      departmentId: nextDepartment.id,
      userId: firstUser?.assigned_user_id || null,
    };
  }, [activeGroupLevel, groupLevels]);

  const getNextDepartmentId = useCallback(() => {
    if (!activeGroupLevel?.[0] || !groupLevels) return null;

    const currentSequenceOrder =
      activeGroupLevel[0].case_group_level.sequence_order;

    const nextDepartment = groupLevels
      .filter((level) => level.sequence_order > currentSequenceOrder)
      .sort((a, b) => a.sequence_order - b.sequence_order)[0];

    return nextDepartment?.id || null;
  }, [activeGroupLevel, groupLevels]);

  const fetchSubStatuses = useCallback(async (statusId: string) => {
    setIsSubStatusLoading(true);
    setSelectedSubStatus(null);
    setSubStatusOptions([]);
    try {
      const res = await getRequest(`/sub-status/dropdown/${statusId}`);
      if (res.success && res.data?.data) setSubStatusOptions(res.data.data);
    } catch (error) {
      handleError(error);
    } finally {
      setIsSubStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedCaseStatusId) fetchSubStatuses(selectedCaseStatusId);
    else {
      setSubStatusOptions([]);
      setSelectedSubStatus(null);
    }
  }, [selectedCaseStatusId, fetchSubStatuses]);

  const addDepartmentBlock = useCallback(() => {
    setNumDepartmentBlocks((prev) => (prev < 4 ? prev + 1 : prev));
  }, []);

  const removeDepartmentBlock = useCallback(
    (indexToRemove: number) => {
      if (numDepartmentBlocks > 1) {
        setNumDepartmentBlocks((prev) => prev - 1);

        const newSelectedDepartmentIds = selectedDepartmentIds.filter(
          (_, i) => i !== indexToRemove
        );
        setSelectedDepartmentIds(newSelectedDepartmentIds);
        setSelectedUsers((prev) => {
          const newUsers = { ...prev };
          delete newUsers[indexToRemove];
          return newUsers;
        });
      }
    },
    [
      numDepartmentBlocks,
      selectedDepartmentIds,
      setSelectedDepartmentIds,
      setSelectedUsers,
    ]
  );

  const handleDepartmentChange = useCallback(
    (value: string, index: number) => {
      const newSelectedIds = [...selectedDepartmentIds];
      const oldDeptId = newSelectedIds[index];

      if (oldDeptId && oldDeptId !== value) {
        setSelectedUsers((prev) => {
          const updated = { ...prev };
          delete updated[index];
          return updated;
        });
      }

      newSelectedIds[index] = value;
      setSelectedDepartmentIds(newSelectedIds);

      setSelectedUsers((prev) => {
        const updated = { ...prev };
        delete updated[index];
        return updated;
      });
    },
    [
      selectedDepartmentIds,
      setSelectedDepartmentIds,
      setSelectedUsers,
      groupLevels,
    ]
  );

  const handleUserChange = useCallback(
    (index: number, userId: string) => {
      setSelectedUsers((prev) => {
        const updated = { ...prev, [index]: userId };
        Object.entries(updated).forEach(([i, uid]) => {
          if (
            Number(i) !== index &&
            uid === userId &&
            selectedDepartmentIds[Number(i)] === selectedDepartmentIds[index]
          ) {
            updated[Number(i)] = null;
          }
        });

        return updated;
      });
    },
    [selectedDepartmentIds]
  );

  const handleOpenUploadModal = useCallback(
    (documentGroup: { id: string; name: string; case_group_level: any }) => {
      setDocumentGroupToUpload(documentGroup);
      setIsUploadModalOpen(true);
    },
    []
  );

  const closeUploadModal = useCallback(() => {
    setIsUploadModalOpen(false);
    setDocumentGroupToUpload(null);
  }, []);

  const handleUploadSuccess = useCallback(
    async (uploadedFileDetails: { files: File[] }) => {
      if (!documentGroupToUpload || !uploadedFileDetails.files?.length) return;
      try {
        const formData = new FormData();
        formData.append("case_id", caseId);
        formData.append(
          "case_group_level_id",
          documentGroupToUpload.case_group_level.id
        );
        formData.append("case_group_document_id", documentGroupToUpload.id);
        uploadedFileDetails.files.forEach((file) =>
          formData.append("files", file)
        );
        const result = await addDocument(formData).unwrap();
        toastApi.success(result?.message || "Documents uploaded!");
        closeUploadModal();
      } catch (error) {
        handleError(error);
      }
    },
    [documentGroupToUpload, caseId, addDocument, closeUploadModal]
  );

  const handleConfirmDelete = useCallback((id: string, filename: string) => {
    setDocumentToDelete({ id, filename });
    setConfirmModalOpen(true);
  }, []);

  const closeDocumentDeleteConfirmModal = useCallback(() => {
    setConfirmModalOpen(false);
    setDocumentToDelete(null);
  }, []);

  const cancelDelete = useCallback(() => {
    setDocumentToDelete(null);
    setConfirmModalOpen(false);
  }, []);

  const handleDeleteDocument = useCallback(async () => {
    if (!documentToDelete?.id) return;
    setIsDeleting(true);
    try {
      await deleteDocument({ id: documentToDelete.id, caseId }).unwrap();
      toastApi.success("Document deleted successfully!");
      closeDocumentDeleteConfirmModal();
    } catch (error) {
      handleError(error);
    } finally {
      setIsDeleting(false);
    }
  }, [
    documentToDelete,
    deleteDocument,
    caseId,
    closeDocumentDeleteConfirmModal,
  ]);

  const handleSubStatusChange = useCallback((value: string | string[]) => {
    setSelectedSubStatus(Array.isArray(value) ? value[0] : value);
  }, []);

  const handleRemarksChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setRemarks(e.target.value);
    },
    []
  );

  const handleCaseStatusChange = useCallback((value: string | string[]) => {
    setSelectedCaseStatusId(Array.isArray(value) ? value[0] : value);
  }, []);

  const validateAndSubmit = useCallback(() => {
    const userLevelIds = Object.values(selectedUsers).filter(
      (id): id is string => !!id
    );
    pushToNextDepartment(
      remarks,
      selectedCaseStatusId,
      userLevelIds,
      selectedSubStatus,
      selectedDate
    );
  }, [
    subStatusOptions,
    selectedSubStatus,
    selectedDate,
    selectedUsers,
    remarks,
    pushToNextDepartment,
    selectedCaseStatusId,
  ]);

  return {
    isUploadModalOpen,
    documentGroupToUpload,
    isConfirmModalOpen,
    documentToDelete,
    isDeleting,
    remarks,
    selectedCaseStatusId,
    selectedUsers,
    subStatusOptions,
    isSubStatusLoading,
    selectedSubStatus,
    selectedDate,
    isLoading,
    isLoadingMasterData,
    modalTitle,
    departmentOptions,
    activeLevelDocuments,
    caseStatusOptions,
    caseStatuses,
    numDepartmentBlocks,
    getNextDepartmentAndUser,
    getNextDepartmentId,
    handleOpenUploadModal,
    closeUploadModal,
    handleUploadSuccess,
    handleUserChange,
    handleSubStatusChange,
    handleRemarksChange,
    handleDeleteDocument,
    handleConfirmDelete,
    handleDepartmentChange,
    handleCaseStatusChange,
    validateAndSubmit,
    cancelDelete,
    closeDocumentDeleteConfirmModal,
    setSelectedUsers,
    setSelectedDate,
    addDepartmentBlock,
    removeDepartmentBlock,
    clearFormState,
  };
};
