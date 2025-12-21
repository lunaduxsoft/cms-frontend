import React, { useCallback } from "react";
import DocumentUploadModal from "@/components/ui/custom/document-upload-modal";
import { useCaseListPage } from "@/features/case-management/case-list/hooks/useCaseListPage";
import CaseListTable from "@/features/case-management/case-list/components/CaseListTable";
import ProductTypeSelectModal from "@/features/case-management/create-case/ProductTypeSelectModal";
import CaseBulkAssign from "@/features/case-management/case-list/bulk-assign/CaseBulkAssign";
import { useSearchParams } from "react-router-dom";

const CaseListPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");
  const showBulkAssign = type === "AwaitingAction";

  const p = useCaseListPage();

  const handleOpenBulkUpload = useCallback(() => {
    p.setModals((prev) => ({ ...prev, bulkUpload: true }));
  }, [p]);

  const handleCloseBulkUpload = useCallback(() => {
    p.setModals((prev) => ({ ...prev, bulkUpload: false }));
  }, [p]);

  const handleOpenProductType = useCallback(() => {
    p.setModals((prev) => ({ ...prev, productType: true }));
  }, [p]);

  const handleCloseProductType = useCallback(() => {
    p.setModals((prev) => ({ ...prev, productType: false }));
  }, [p]);

  const handleOpenBulkAssign = () => {
    p.setModals((prev) => ({ ...prev, bulkAssign: true }));
  };

  const handleCloseBulkAssign = () => {
    p.setModals((prev) => ({ ...prev, bulkAssign: false }));
  };

  return (
    <>
      <CaseListTable
        data={p.caseList}
        dynamicLevels={p.dynamicLevels}
        pagination={p.table.pagination}
        setPagination={p.actions.setPagination}
        sorting={p.table.sorting}
        setSorting={p.actions.setSorting}
        searchInput={p.table.search}
        onSearchChange={p.actions.setSearch}
        pageCount={p.pageCount}
        totalRecords={p.totalRecords}
        isLoading={p.loading}
        isFetching={p.loading}
        onRowClick={p.actions.rowClick}
        canCreateQuickAdd={p.permissions.canCreateQuickAdd}
        onBulkUpload={handleOpenBulkUpload}
        onRefresh={p.actions.refresh}
        refreshing={p.table.refreshing}
        showBulkAssign={showBulkAssign}
        onBulkAssign={handleOpenBulkAssign}
      />

      <DocumentUploadModal
        title="Case Bulk Upload"
        description="Upload a file to bulk create cases."
        isOpen={p.modals.bulkUpload}
        onClose={handleCloseBulkUpload}
        onUpload={p.actions.bulkUpload}
        onDownloadTemplate={handleOpenProductType}
        acceptedFileTypes=".csv,.xls,.xlsx"
      />

      <ProductTypeSelectModal
        isOpen={p.modals.productType}
        onClose={handleCloseProductType}
        productTypes={p.productTypes}
        onConfirm={p.actions.downloadTemplate}
      />
      <CaseBulkAssign
        isOpen={p.modals.bulkAssign}
        onClose={handleCloseBulkAssign}
      />
    </>
  );
};

export default CaseListPage;
