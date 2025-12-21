import React, { useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import PageTitle from "@/components/ui/custom/page-title";
import AlertMessage from "@/components/ui/custom/alert";
import { ExpandableSearchBar } from "@/components/ui/custom/expandable-searchbar";
import Container from "@/components/ui/custom/container";
import TabButton from "@/components/ui/custom/tab-button";
import { TabInfo } from "@/data/interfaces/shared.interface";
import { MdCheckCircleOutline } from "react-icons/md";
import { usePermissions } from "@/routes/context/PermissionContext";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { TbFlag } from "react-icons/tb";
import SubStatus, {
  SubStatusHandle,
} from "../customization/masterlist/SubStatus";
import CaseStatus from "../customization/masterlist/CaseStatus";
import CreateButton from "@/components/ui/custom/create-button";

const tabs: Record<string, TabInfo> = {
  Stage: { icon: <MdCheckCircleOutline />, label: "Case Stage" },
  Status: { icon: <TbFlag />, label: "Case Status" },
};

const CaseStatusMaster: React.FC = () => {
  const { hasPermission } = usePermissions();
  const [searchParams, setSearchParams] = useSearchParams();
  const childRef = useRef<SubStatusHandle>(null);
  const [searchInput, setSearchInput] = useState("");
  const activeMainTab = searchParams.get("mainTab") || "Status";
  const canWrite = hasPermission(actionPermissions.MANAGE_MASTER_LIST);
  const createButtonText =
    activeMainTab === "Stage" ? "Add Case Stage" : "Add Case Status";

  const handleTabChange = (tabKey: string) => {
    setSearchInput("");
    setSearchParams({ mainTab: tabKey });
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
  };

  const openCreateModal = () => {
    childRef.current?.handleNewItem();
  };

  return (
    <div className="h-full overflow-hidden">
      <Container className="flex flex-col h-full">
        <header>
          <PageTitle>Case Stage</PageTitle>
          <AlertMessage className="mt-2 mb-4">
            Define the various statuses a case can have throughout its
            lifecycle.
          </AlertMessage>
          <div className="flex justify-between items-center mb-2 space-x-3 border-y my-4">
            <div className="flex items-center gap-2">
              {Object.entries(tabs).map(([tabKey, tabInfo]) => (
                <TabButton
                  key={tabKey}
                  label={tabInfo.label}
                  icon={tabInfo.icon}
                  isActive={activeMainTab === tabKey}
                  onClick={() => handleTabChange(tabKey)}
                />
              ))}
            </div>

            <div className="flex items-center gap-3">
              <ExpandableSearchBar
                value={searchInput}
                onSearchChange={handleSearchChange}
                placeholder="Search..."
              />
              {canWrite && (
                <CreateButton onClick={openCreateModal}>
                  {createButtonText}
                </CreateButton>
              )}
            </div>
          </div>
        </header>

        {activeMainTab === "Status" && (
          <SubStatus ref={childRef} searchQuery={searchInput} />
        )}
        {activeMainTab === "Stage" && (
          <CaseStatus ref={childRef} searchQuery={searchInput} />
        )}
      </Container>
    </div>
  );
};

export default CaseStatusMaster;
