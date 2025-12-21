import React, { useState } from "react";
import { useAddKpiMutation } from "@/store/analytics/analyticsApiSlice";
import { toast } from "sonner";
import KPIStyleModal from "./KPIStyleModal"; 
import StatCard from "@/components/ui/custom/stat-card";
import { GraphType } from "@/data/enums/analytics.enums";
import { getKPIPreviewData } from "./kpiPreviewData";


// interface CaseReportData {
//   zone: string;
//   cases: number;
//   change: number;
//   changeType: ChangeType;
// }

// interface CaseHandledData {
//   department: string;
//   casesClosed: number;
// }

// interface FraudTypeData {
//   zone: string;
//   cases: number;
//   change: number;
//   changeType: ChangeType;
// }

interface KPISelectorModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onStatCardClick?: (graphType: GraphType) => void;
  changeStyleData?: any;
  onChangeStyleComplete?: (newGraphType: GraphType, preservedData: any) => void;
}

// interface TableHeader {
//   label: string;
//   align?: "right" | "left";
// }

// interface TableCardProps<T> {
//   title: string;
//   headers: TableHeader[];
//   data: T[];
//   footerText?: string;
//   renderRow: (item: T, index: number) => React.ReactNode;
// }

const KPISelectorModal: React.FC<KPISelectorModalProps> = ({ 
  isOpen = true, 
  onClose, 
  onStatCardClick,
  changeStyleData,
  onChangeStyleComplete 
}) => {
  const [isKPIStyleModalOpen, setIsKPIStyleModalOpen] = useState(false);
  const [selectedGraphType, setSelectedGraphType] = useState<GraphType | null>(null);

  // const casesReportedData: CaseReportData[] = [
  //   { zone: "North Zone", cases: 38, change: 11, changeType: "increase" },
  //   { zone: "South Zone", cases: 34, change: 5, changeType: "decrease" },
  //   { zone: "West Zone", cases: 28, change: 7, changeType: "increase" },
  //   { zone: "Central Zone", cases: 15, change: 12, changeType: "increase" },
  //   { zone: "East Zone", cases: 10, change: 4, changeType: "decrease" },
  // ];

  // const casesHandledData: CaseHandledData[] = [
  //   { department: "Risk & Audit", casesClosed: 220 },
  //   { department: "Compliance", casesClosed: 185 },
  //   { department: "Legal", casesClosed: 168 },
  //   { department: "Branch Ops", casesClosed: 154 },
  //   { department: "IT Security", casesClosed: 92 },
  // ];

  // const fraudTypesData: FraudTypeData[] = [
  //   {
  //     zone: "Loan Application Fraud",
  //     cases: 42,
  //     change: 11,
  //     changeType: "increase",
  //   },
  //   { zone: "Internal Theft", cases: 31, change: 5, changeType: "decrease" },
  //   { zone: "Identity Theft", cases: 25, change: 7, changeType: "increase" },
  //   { zone: "Cyber Fraud", cases: 18, change: 12, changeType: "decrease" },
  //   { zone: "Misappropriation", cases: 9, change: 4, changeType: "decrease" },
  // ];

  const handleStatCardClick = (graphType: GraphType) => {
    if (onStatCardClick) {
      onStatCardClick(graphType);
    } else if (changeStyleData && onChangeStyleComplete) {
      // Handle change style flow - pass new graph type and preserved data
      onChangeStyleComplete(graphType, changeStyleData);
    } else {
      setSelectedGraphType(graphType);
      setIsKPIStyleModalOpen(true);
    }
  };

  const [addKpi] = useAddKpiMutation();

  const handleKPIStyleSave = async (data: any) => {
    try {
      const response = await addKpi(data).unwrap();
      toast.success(response.message || "KPI saved successfully");
      // Close both KPIStyleModal and KPISelectorModal after successful save
      setIsKPIStyleModalOpen(false);
      setSelectedGraphType(null);
      if (onClose) {
        onClose();
      }
    } catch (error: any) {
      toast.error(error?.data?.message || error?.message || "Failed to save KPI");
    }
  };

  // const TableCard = <T,>({
  //   title,
  //   headers,
  //   data,
  //   footerText,
  //   renderRow,
  // }: TableCardProps<T>) => (
  //   <div>
  //     <div className="bg-white p-6 rounded-xl border border-gray-200 flex flex-col">
  //       <p className="text-sm font-medium text-muted mb-6">{title}</p>
  //       <div className="flex-grow">
  //         <table className="w-full text-left text-sm">
  //       <thead>
  //             <tr className="border-b border-gray-200">
  //           {headers.map((header, index) => (
  //                 <th
  //                   key={index}
  //                   className={`pb-2 font-medium text-muted ${
  //                     header.align === "right" ? "text-right" : ""
  //                   }`}
  //                 >
  //               {header.label}
  //             </th>
  //           ))}
  //         </tr>
  //       </thead>
  //           <tbody>{data.map((item, index) => renderRow(item, index))}</tbody>
  //     </table>
  //       </div>
  //     </div>
  //     {footerText && <p className="text-center mt-2"> {footerText}</p>}
  //   </div>
  // );

  if (!isOpen) {
    return null;
  }

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <div className="space-y-2">
             {(() => {
                const previewData = getKPIPreviewData(GraphType.STANDARD);
                return (
                  <StatCard
                    {...previewData}
                    graphType={GraphType.STANDARD}
                    onClick={() => handleStatCardClick(GraphType.STANDARD)}
                  />
                );
              })()}
              <p className="text-center">Standard</p>
          </div>
          <div className="space-y-2">
          {(() => {
                const previewData = getKPIPreviewData(GraphType.GROWTH_INDEX);
                return (
                  <StatCard
                    {...previewData}
                    graphType={GraphType.GROWTH_INDEX}
                    onClick={() => handleStatCardClick(GraphType.GROWTH_INDEX)}
                  />
                );
              })()}
              <p className="text-center">Growth Index</p>
          </div>
          <div className="space-y-2">
          {(() => {
                const previewData = getKPIPreviewData(GraphType.BASIC);
                return (
                  <StatCard
                    {...previewData}
                    graphType={GraphType.BASIC}
                    onClick={() => handleStatCardClick(GraphType.BASIC)}
                  />
                );
              })()}
              <p className="text-center">Basic</p>
          </div>
        </div>

        {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <TableCard<CaseReportData>
            title="CASES REPORTED"
            headers={[
              { label: "Zone" },
              { label: "Cases" },
              { label: "Change", align: "right" },
            ]}
            data={casesReportedData}
            footerText="Top Zones"
            renderRow={(item, index) => (
              <tr
                key={index}
                className="border-b border-gray-100 last:border-b-0"
              >
                <td className="py-3 text-gray-700 font-medium">{item.zone}</td>
                <td className="py-3 text-gray-700 font-medium">{item.cases}</td>
                <td className="py-3 text-right">
                  <div
                    className={`flex items-center justify-end text-xs font-semibold ${
                      item.changeType === "increase"
                        ? "text-[#3AA757]"
                        : "text-[#D83025]"
                    }`}
                  >
                  {item.changeType === "increase" ? (
                      <FiArrowUp className="mr-1" />
                  ) : (
                      <FiArrowDown className="mr-1" />
                  )}
                  {item.change}%
                  </div>
                </td>
              </tr>
            )}
          />

          <TableCard<CaseHandledData>
            title="CASES HANDLED"
            headers={[
              { label: "Department" },
              { label: "Cases Closed", align: "right" },
            ]}
            data={casesHandledData}
            footerText="Top Departments"
            renderRow={(item, index) => (
              <tr
                key={index}
                className="border-b border-gray-100 last:border-b-0"
              >
                <td className="py-3 text-gray-700 font-medium">
                  {item.department}
                </td>
                <td className="py-3 text-gray-700 font-medium text-right">
                  {item.casesClosed}
                </td>
              </tr>
            )}
          />

          <TableCard<FraudTypeData>
            title="FRAUD TYPES - THIS MONTH"
            headers={[
              { label: "Zone" },
              { label: "Cases" },
              { label: "Change", align: "right" },
            ]}
            data={fraudTypesData}
            footerText="Fraud Types"
            renderRow={(item, index) => (
              <tr
                key={index}
                className="border-b border-gray-100 last:border-b-0"
              >
                <td className="py-3 text-gray-700 font-medium">{item.zone}</td>
                <td className="py-3 text-gray-700 font-medium">{item.cases}</td>
                <td className="py-3 text-right">
                  <div
                    className={`flex items-center justify-end text-xs font-semibold ${
                      item.changeType === "increase"
                        ? "text-[#3AA757]"
                        : "text-[#D83025]"
                    }`}
                  >
                  {item.changeType === "increase" ? (
                      <FiArrowUp className="mr-1" />
                  ) : (
                      <FiArrowDown className="mr-1" />
                  )}
                  {item.change}%
                  </div>
                </td>
              </tr>
            )}
          />
        </div> */}
      </div>

      <KPIStyleModal
        isOpen={isKPIStyleModalOpen}
        onClose={() => setIsKPIStyleModalOpen(false)}
        onSave={handleKPIStyleSave}
        selectedGraphType={selectedGraphType}
      />
      </div>
  );
};

export default KPISelectorModal;