import React, { useRef, useMemo } from "react";
import { CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

import { Pie, Bar, Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  LineController,
  DoughnutController,
  Filler,
  Title,
  ChartOptions,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";
import {
  AlertCircle,
  Inbox,
} from "lucide-react";
import { Paragraph } from "@/components/ui/custom/typography";
import { ChartDataItem, StackedChartData, TableChartData } from "@/data/interfaces/shared.interface";
import { ChartsGraphType } from "@/data/enums/analytics.enums";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  LineController,
  DoughnutController,
  Filler,
  Title,
  ChartDataLabels
);

// Map ChartsGraphType to Chart.js chart types
const getChartJSType = (graphType: ChartsGraphType): "pie" | "doughnut" | "bar" | "line" => {
  switch (graphType) {
    case ChartsGraphType.PIE:
      return "pie";
    case ChartsGraphType.DONUT:
      return "doughnut";
    case ChartsGraphType.COLUMN:
    case ChartsGraphType.STACKED_COLUMN:
    case ChartsGraphType.BAR:
    case ChartsGraphType.STACKED_BAR:
      return "bar";
    case ChartsGraphType.LINE:
    case ChartsGraphType.AREA:
      return "line";
    default:
      return "pie";
  }
};

// Check if chart type is stacked
const isStackedChart = (graphType: ChartsGraphType): boolean => {
  return graphType === ChartsGraphType.STACKED_COLUMN || graphType === ChartsGraphType.STACKED_BAR;
};

// Check if chart type is horizontal
const isHorizontalChart = (graphType: ChartsGraphType): boolean => {
  return graphType === ChartsGraphType.BAR || graphType === ChartsGraphType.STACKED_BAR;
};

// Check if chart type is area
const isAreaChart = (graphType: ChartsGraphType): boolean => {
  return graphType === ChartsGraphType.AREA;
};

// Check if data is in stacked format (has labels and datasets properties)
const isStackedDataFormat = (data: ChartDataItem[] | StackedChartData | TableChartData): data is StackedChartData => {
  return (data as StackedChartData).labels !== undefined && (data as StackedChartData).datasets !== undefined;
};

// Check if data is in table format (has column_name, measure_type, and rows properties)
const isTableDataFormat = (data: ChartDataItem[] | StackedChartData | TableChartData): data is TableChartData => {
  return (data as TableChartData).column_name !== undefined && 
         (data as TableChartData).measure_type !== undefined && 
         (data as TableChartData).rows !== undefined;
};


const EmptyState = ({
  title,
}: {
  title: string;
}) => (
  <div className="flex flex-col items-center justify-center h-40 text-center text-gray-500">
    <Inbox className="h-10 w-10 text-gray-400" />
    <Paragraph className="mt-2 font-medium">{title}</Paragraph>
  </div>
);


interface ChartCardProps {
  data: ChartDataItem[] | StackedChartData | TableChartData;
  loading: boolean;
  error: string;
  colors?: string[];
  graphType?: ChartsGraphType;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  data,
  loading,
  error,
  colors = [],
  graphType = ChartsGraphType.PIE,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);

  const chartData = useMemo(() => {
    // Default color palette with better, darker colors
    const defaultColors = [
      "#1f77b4", // Strong blue
      "#ff7f0e", // Vibrant orange  
      "#2ca02c", // Forest green
      "#d62728", // Crimson red
      "#9467bd", // Purple
      "#8c564b", // Brown
      "#c44e52", // Dark pink (replaced too bright pink)
      "#5a5a5a", // Darker gray
      "#8c6d31", // Dark olive (replaced bright olive)
      "#17becf", // Cyan
      "#2e3a87", // Deeper blue
      "#4a5d23", // Darker green
    ];
    const effectiveColors = colors.length > 0 ? colors : defaultColors;
    const chartJSType = getChartJSType(graphType);

    // Handle table data format - return null as table doesn't use chart.js
    if (isTableDataFormat(data)) {
      return null;
    }

    // Handle stacked data format (for STACKED_COLUMN, STACKED_BAR, and AREA charts)
    if (isStackedDataFormat(data)) {
      const stackedData = data as StackedChartData;
      const datasets = stackedData.datasets.map((dataset, index) => {
        const baseDataset = {
          label: dataset.label,
          data: dataset.data,
          backgroundColor: effectiveColors[index % effectiveColors.length],
          borderWidth: 2,
        };

        // For area charts, add line-specific properties
        if (isAreaChart(graphType)) {
          return {
            ...baseDataset,
            borderColor: effectiveColors[index % effectiveColors.length],
            backgroundColor: effectiveColors[index % effectiveColors.length] + '80',
            borderWidth: 3,
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: effectiveColors[index % effectiveColors.length],
            pointBorderColor: effectiveColors[index % effectiveColors.length],
          };
        }

        return baseDataset;
      });

      return {
        labels: stackedData.labels,
        datasets,
      };
    }

    // Handle simple array format (for non-stacked charts)
    const arrayData = data as ChartDataItem[];
    const labels = arrayData.map((d) => d.label);
    const values = arrayData.map((d) => typeof d.value === 'string' ? parseFloat(d.value) || 0 : d.value);
    const backgroundColors = arrayData.map(
      (_, i) => effectiveColors[i % effectiveColors.length]
    );

    const baseDataset = {
      label: "Value",
      data: values,
      backgroundColor: backgroundColors,
      borderWidth: 2,
    };

    const lineDataset = {
      label: "Value",
      data: values,
      borderColor: effectiveColors[0],
      backgroundColor: isAreaChart(graphType) ? effectiveColors[0] + '80' : effectiveColors[0],
      borderWidth: 3,
      fill: isAreaChart(graphType),
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointBackgroundColor: effectiveColors[0],
      pointBorderColor: effectiveColors[0],
    };

    return {
      labels,
      datasets: [chartJSType === "line" ? lineDataset : baseDataset],
    };
  }, [data, graphType, colors]);

  const commonPluginOptions = useMemo(() => {
    return {
      plugins: {
        legend: {
          display: graphType !== ChartsGraphType.TABLE,
          position: 'top' as const,
          labels: {
            color: '#374151',
            font: {
              size: 12,
            },
            padding: 15,
            usePointStyle: true,
          },
          onClick: (_e: any, legendItem: any, legend: any) => {
            const index = legendItem.datasetIndex;
            const ci = legend.chart;
            if (ci.isDatasetVisible(index)) {
              ci.hide(index);
              legendItem.hidden = true;
            } else {
              ci.show(index);
              legendItem.hidden = false;
            }
          },
        },
        tooltip: {
          enabled: true,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          titleColor: '#374151',
          bodyColor: '#374151',
          borderColor: '#e5e7eb',
          borderWidth: 1,
        },
        datalabels: {
          formatter: (val: number) => {
            return val.toString();
          },
          color: (graphType === ChartsGraphType.PIE || graphType === ChartsGraphType.DONUT) ? "#fff" : "#000",
          font: { weight: "bold" as const, size: (graphType === ChartsGraphType.PIE || graphType === ChartsGraphType.DONUT) ? 12 : 10 },
          display: (context: any) => {
            return (graphType === ChartsGraphType.PIE || graphType === ChartsGraphType.DONUT) || context.dataset.data[context.dataIndex] > 0;
          },
        },
      },
    };
  }, [data, graphType]);


  const renderChartContent = () => {
    if (loading) {
      return (
        <div className="w-full h-full flex items-center justify-center p-4">
          {(graphType === ChartsGraphType.PIE || graphType === ChartsGraphType.DONUT) ? (
            <div className="flex flex-col items-center space-y-4">
              <Skeleton className="h-[180px] w-[180px] rounded-full" />
              <div className="space-y-2 w-[120px]">
                <Skeleton className="h-3 w-full rounded" />
                <Skeleton className="h-3 w-2/3 rounded" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col space-y-4 w-full">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 w-3/4 rounded" />
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (error) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      );
    }

    // Check for empty data based on format
    const isEmpty = isTableDataFormat(data)
      ? (data as TableChartData).rows.length === 0
      : isStackedDataFormat(data) 
      ? (data as StackedChartData).datasets.length === 0 
      : (data as ChartDataItem[]).length === 0;

    if (isEmpty) {
      return (
        <EmptyState
          title="No Data Found"
        />
      );
    }

    const pieDoughnutOptions: ChartOptions<"pie" | "doughnut"> = {
      responsive: true,
      maintainAspectRatio: false,
      ...commonPluginOptions,
    };

    // Check for stacked data based on format
    const hasStackedData = isStackedDataFormat(data);
    const chartJSType = getChartJSType(graphType);

    const barLineOptions: ChartOptions<"bar" | "line"> = {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: isHorizontalChart(graphType) ? 'y' as const : 'x' as const,
      ...commonPluginOptions,
      scales: {
        x: {
          beginAtZero: true,
          stacked: isStackedChart(graphType) || hasStackedData,
          ticks: {
            color: '#6b7280',
            font: {
              size: 12,
            },
          },
          grid: {
            display: chartJSType === "line",
            color: '#e5e7eb',
          },
          border: {
            display: chartJSType === "bar",
            color: '#d1d5db',
          },
        },
        y: {
          beginAtZero: true,
          stacked: isStackedChart(graphType) || hasStackedData,
          ticks: {
            color: '#6b7280',
            font: {
              size: 12,
            },
            stepSize: chartJSType === "bar" ? 1 : undefined,
          },
          grid: {
            display: chartJSType === "line",
            color: '#e5e7eb',
          },
          border: {
            display: chartJSType === "bar",
            color: '#d1d5db',
          },
        },
      },
    };

    // Handle TABLE type - render custom table
    if (graphType === ChartsGraphType.TABLE) {
      if (!isTableDataFormat(data)) {
        return (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>Invalid data format for table chart</AlertDescription>
          </Alert>
        );
      }

      const tableData = data as TableChartData;
      
      return (
        <div className="w-full h-full overflow-auto">
         
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-700 border-b">
                    {tableData.column_name}
                  </th>
                  <th className="px-4 py-3 text-right font-medium text-gray-700 border-b">
                    {tableData.measure_type}
                  </th>
                </tr>
              </thead>
              <tbody>
                {tableData.rows.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900 border-b">
                      {row.label}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-900 border-b font-medium">
                      {row.value}
                    </td>
                  </tr>
                ))}
                <tr className="bg-gray-100 font-semibold">
                  <td className="px-4 py-3 text-gray-900">
                    Total
                  </td>
                  <td className="px-4 py-3 text-right text-gray-900">
                    {tableData.total}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Render based on ChartsGraphType (only for non-table charts)
    if (chartData) {
      switch (graphType) {
        case ChartsGraphType.PIE:
          return (
            <Pie ref={chartRef} data={chartData} options={pieDoughnutOptions} />
          );
        case ChartsGraphType.DONUT:
          return (
            <Doughnut ref={chartRef} data={chartData} options={pieDoughnutOptions} />
          );
        case ChartsGraphType.COLUMN:
        case ChartsGraphType.STACKED_COLUMN:
        case ChartsGraphType.BAR:
        case ChartsGraphType.STACKED_BAR:
          return <Bar ref={chartRef} data={chartData} options={barLineOptions} />;
        case ChartsGraphType.LINE:
        case ChartsGraphType.AREA:
          return <Line ref={chartRef} data={chartData} options={barLineOptions} />;
        default:
          return (
            <Pie ref={chartRef} data={chartData} options={pieDoughnutOptions} />
          );
      }
    }

    // If we reach here, something went wrong
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>Unable to render chart</AlertDescription>
      </Alert>
    );
  };


  return (
    <CardContent
      ref={cardRef}
      className="h-[400px] flex items-center justify-center"
    >
      {renderChartContent()}
    </CardContent>
  );
};
