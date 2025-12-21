import EntityMapping from "@/features/entity-hierarchy/EntityMapping";
import EntityMaster from "@/features/entity-hierarchy/EntityMaster";
import EntitySettings from "@/features/entity-hierarchy/EntitySettings";
import PageTitle from "@/components/ui/custom/page-title";
import { LucideSettings } from "lucide-react";
import React, { useEffect, useState, useMemo } from "react";
import { GoStack } from "react-icons/go";
import { PiUserList } from "react-icons/pi";
import AlertMessage from "@/components/ui/custom/alert";
import { useSearchParams } from "react-router-dom";
import TabButton from "@/components/ui/custom/tab-button";
import { actionPermissions } from "@/routes/constants/permissionRouteMapping";
import { usePermissions } from "@/routes/context/PermissionContext";

const tabsConfig = [
  {
    label: "Mapping",
    Icon: GoStack,
    Component: EntityMapping,
  },
  {
    label: "Master",
    Icon: PiUserList,
    Component: EntityMaster,
  },
  {
    label: "Settings",
    Icon: LucideSettings,
    Component: EntitySettings,
  },
];

const EntityHierarchy: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasPermission } = usePermissions();
  const canWrite = hasPermission(actionPermissions.MANAGE_ENTITY_HIERARCHY);
  const initialTab = useMemo(() => {
    const tabParam = parseInt(searchParams.get("tab") || "0", 10);
    return isNaN(tabParam) || tabParam < 0 || tabParam >= tabsConfig.length
      ? 0
      : tabParam;
  }, [searchParams]);

  const [activeTab, setActiveTab] = useState<number>(initialTab);

  useEffect(() => {
    const currentTabInUrl = parseInt(searchParams.get("tab") || "0", 10);
    if (currentTabInUrl !== activeTab) {
      setSearchParams({ tab: activeTab.toString() }, { replace: true });
    }
  }, [activeTab, searchParams, setSearchParams]);

  const ActiveComponent = tabsConfig[activeTab].Component;

  return (
    <div className="h-full font-sans lg:max-w-[85%] mx-auto flex flex-col">
      <PageTitle>Entity Hierarchy</PageTitle>
      <AlertMessage variant="primary" className="mt-2 mb-4">
        The assignment rules are triggered when a case is created or updated.
        Assignment applies to the case manager, investigator, and watcher. Note:
        The first matching form rule will be applied to cases with matching
        conditions.
      </AlertMessage>

      <div>
        <div className="flex gap-2 border-y">
          {tabsConfig.map((tab, index) => (
            <TabButton
              key={index}
              label={tab.label}
              icon={<tab.Icon className="mr-2" />}
              isActive={activeTab === index}
              onClick={() => setActiveTab(index)}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 relative min-h-0">
        <ActiveComponent canWrite={canWrite} />
      </div>
    </div>
  );
};

export default EntityHierarchy;
