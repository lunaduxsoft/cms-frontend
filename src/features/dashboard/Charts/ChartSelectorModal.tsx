import React, { useState } from "react";
import { ChartsGraphType } from "@/data/enums/analytics.enums";
import ChartStyleModal from "./ChartStyleModal";
import {
  ColumnChartPreview,
  StackedColumnChartPreview,
  DonutChartPreview,
  PieChartPreview,
  BarChartPreview,
  StackedBarChartPreview,
  LineChartPreview,
  TableChartPreview,
  AreaChartPreview,
} from "@/components/ui/custom/chart-preview";



interface ChartData {
  title: string;
  component: React.ReactNode;
  graphType: ChartsGraphType;
}

interface ChartSelectorModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onChartClick?: (chartData: ChartData) => void;
  changeStyleData?: any;
  onChangeStyleComplete?: (newChartData: ChartData, preservedData: any) => void;
}

const ChartSelectorModals: React.FC<{ onChartClick?: (chartData: ChartData) => void }> = ({ onChartClick }) => {
  const chartTypes: ChartData[] = [
    { title: "Column Chart", component: <ColumnChartPreview />, graphType: ChartsGraphType.COLUMN },
    { title: "Stacked Column Chart", component: <StackedColumnChartPreview />, graphType: ChartsGraphType.STACKED_COLUMN },
    { title: "Donut Chart", component: <DonutChartPreview />, graphType: ChartsGraphType.DONUT },
    { title: "Pie Chart", component: <PieChartPreview />, graphType: ChartsGraphType.PIE },
    { title: "Bar Chart", component: <BarChartPreview />, graphType: ChartsGraphType.BAR },
    { title: "Stacked Bar Chart", component: <StackedBarChartPreview />, graphType: ChartsGraphType.STACKED_BAR },
    { title: "Line Chart", component: <LineChartPreview />, graphType: ChartsGraphType.LINE },
    { title: "Table", component: <TableChartPreview />, graphType: ChartsGraphType.TABLE },
    { title: "Area Chart", component: <AreaChartPreview />, graphType: ChartsGraphType.AREA },
  ];

  const handleChartClick = (chartData: ChartData) => {
    if (onChartClick) {
      onChartClick(chartData);
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-4">
      {chartTypes.map((chart, index) => (
        <div key={index} className="space-y-2 mb-2">
          <div 
            className="bg-white rounded-xl border p-4 flex flex-col items-center transition-shadow duration-300 cursor-pointer hover:shadow-lg hover:border-blue-300"
            onClick={() => handleChartClick(chart)}
          >
            <div className="w-full h-54">{chart.component}</div>
          </div>
          <h3 className="text-muted text-center">{chart.title}</h3>
        </div>
      ))}
    </div>
  );
};

const ChartSelectorModal: React.FC<ChartSelectorModalProps> = ({ 
  isOpen = true, 
  onClose, 
  onChartClick,
  changeStyleData,
  onChangeStyleComplete 
}) => {
  const [isChartStyleModalOpen, setIsChartStyleModalOpen] = useState(false);
  const [selectedChart, setSelectedChart] = useState<ChartData | null>(null);

  const handleChartClick = (chartData: ChartData) => {
    if (onChartClick) {
      onChartClick(chartData);
    } else if (changeStyleData && onChangeStyleComplete) {
      // Handle change style flow - pass new chart data and preserved data
      onChangeStyleComplete(chartData, changeStyleData);
    } else {
      setSelectedChart(chartData);
      setIsChartStyleModalOpen(true);
    }
  };

  const handleChartStyleSave = () => {
    setIsChartStyleModalOpen(false);
    setSelectedChart(null);
    if (onClose) {
      onClose(); // Close the chart selector modal after successful creation
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div className="bg-gray-50 h-screen flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="max-w-7xl mx-auto pb-4">
            <ChartSelectorModals onChartClick={handleChartClick} />
          </div>
        </div>
      </div>

      <ChartStyleModal
        isOpen={isChartStyleModalOpen}
        onClose={() => {
          setIsChartStyleModalOpen(false);
          setSelectedChart(null);
        }}
        onSave={handleChartStyleSave}
        selectedChart={selectedChart}
      />
    </>
  );
};

export default ChartSelectorModal;
export type { ChartData };
