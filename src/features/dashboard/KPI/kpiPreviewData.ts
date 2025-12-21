import { GraphType } from "@/data/enums/analytics.enums";
import { StatCardProps } from "@/components/ui/custom/stat-card";

export interface KPIPreviewData {
  [GraphType.STANDARD]: StatCardProps;
  [GraphType.GROWTH_INDEX]: StatCardProps;
  [GraphType.BASIC]: StatCardProps;
  [GraphType.SCORECARD]: StatCardProps;
  [GraphType.RANKINGS]: StatCardProps;
}

export const kpiPreviewData: KPIPreviewData = {
  [GraphType.STANDARD]: {
    title: "FRAUD CASES THIS MONTH",
    value: "125",
    change: 8.7,
    changeType: "increase",
    lastMonth: "115",
    graphType: GraphType.STANDARD,
    showChange: true,
    showLastMonth: true,
  },
  [GraphType.GROWTH_INDEX]: {
    title: "LOSS THIS MONTH",
    value: "₹3.2 Cr",
    change: 12.5,
    changeType: "decrease",
    lastMonth: "₹3.66 Cr",
    graphType: GraphType.GROWTH_INDEX,
    showChange: true,
    showLastMonth: true,
  },
  [GraphType.BASIC]: {
    title: "OPEN CASES",
    value: "840",
    graphType: GraphType.BASIC,
    showChange: false,
    showLastMonth: false,
  },
  [GraphType.SCORECARD]: {
    title: "KPI PREVIEW",
    value: "95.2%",
    change: 2.1,
    changeType: "increase",
    lastMonth: "93.1%",
    graphType: GraphType.SCORECARD,
    showChange: true,
    showLastMonth: true,
  },
  [GraphType.RANKINGS]: {
    title: "KPI PREVIEW",
    value: "#3",
    change: -1,
    changeType: "decrease",
    lastMonth: "#2",
    graphType: GraphType.RANKINGS,
    showChange: true,
    showLastMonth: true,
  },
};

export const getKPIPreviewData = (graphType: GraphType): StatCardProps => {
  return kpiPreviewData[graphType] || kpiPreviewData[GraphType.BASIC];
};
