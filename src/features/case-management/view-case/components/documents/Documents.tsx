import React, { useEffect, useState } from "react";
import AccordionItem from "./AccordionItem";
import DynamicDocumentList from "./DynamicDocumentsList";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetCaseDocumentsQuery } from "@/store/case-management/caseManagementApiSlice";
import { toastApi } from "@/components/toast/ToastProvider";
import EmptyState from "@/components/ui/custom/empty-state";
import { CASE_MANAGEMENT_CONFIG } from "@/features/case-management/constants/case-management.constants";

interface Props {
  case_id: string;
  canWrite: boolean;
}

const Documents: React.FC<Props> = ({ case_id, canWrite }) => {
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  const { data, isLoading, isError, error } = useGetCaseDocumentsQuery({
    caseId: case_id,
  });

  const documents = Array.isArray(data?.data) ? data.data : [];

  const toggleAccordion = (label: string) => {
    setOpenAccordion(openAccordion === label ? null : label);
  };

  useEffect(() => {
    if (isError) {
      toastApi.error("Failed to load case documents.");
    }
  }, [isError, error]);

  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-[80%]" />
        <Skeleton className="h-4 w-[90%]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-red-500 p-4">
        Error loading documents. Please try again.
      </div>
    );
  }

  const groupedDocuments = documents.reduce((acc: any, doc: any) => {
    const groupName = doc?.case_group_level?.group?.name;
    if (groupName) {
      if (!acc[groupName]) {
        acc[groupName] = [];
      }
      acc[groupName].push(doc);
    }
    return acc;
  }, {});

  const hasVisibleDocuments = Object.keys(groupedDocuments).length > 0;

  return (
    <div>
      {Object.keys(groupedDocuments).map((groupName) => {
        const docsInGroup = groupedDocuments[groupName];

        return (
          <AccordionItem
            key={groupName}
            label={groupName}
            doc={docsInGroup.length}
            isOpen={openAccordion === groupName}
            toggleAccordion={() => toggleAccordion(groupName)}
          >
            <DynamicDocumentList
              documents={docsInGroup}
              case_id={case_id}
              canWrite={canWrite}
            />
          </AccordionItem>
        );
      })}

      {!hasVisibleDocuments && !isLoading && (
        <EmptyState
          title={
            CASE_MANAGEMENT_CONFIG.CASE_DOCUMENTS.CASE_DOCUMENTS_EMPTY_TITLE
          }
          description={
            CASE_MANAGEMENT_CONFIG.CASE_DOCUMENTS
              .CASE_DOCUMENTS_EMPTY_DESCRIPTION
          }
        />
      )}
    </div>
  );
};

export default Documents;
