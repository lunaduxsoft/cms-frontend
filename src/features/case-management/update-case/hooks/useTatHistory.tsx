import { useMemo, useState } from "react";
import { TatType } from "@/data/enums/case-management.enums";

export function useTatHistory(extensionHistoryData: any) {
  const [activeHistoryTatType, setActiveHistoryTatType] = useState<TatType>(
    TatType.SUB_STATUS_TAT
  );
  const [historyPagination, setHistoryPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const historyTatTabs: { key: TatType; label: string }[] = [
    { key: TatType.SUB_STATUS_TAT, label: "Status TAT" },
    { key: TatType.USER_TAT, label: "User TAT" },
  ];

  const filteredHistoryData = useMemo(() => {
    if (!extensionHistoryData?.data) {
      return [];
    }
    return extensionHistoryData.data.filter(
      (item: any) => item.tat_type === activeHistoryTatType
    );
  }, [extensionHistoryData, activeHistoryTatType]);

  return {
    historyTatTabs,
    activeHistoryTatType,
    setActiveHistoryTatType,
    filteredHistoryData,
    historyPagination,
    setHistoryPagination,
  };
}
