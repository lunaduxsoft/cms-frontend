import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
  Filler,
} from "chart.js";
import { Bar, Pie, Line, Doughnut } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  LineElement,
  PointElement,
  Filler,
  ChartDataLabels
);

const barChartData = [
  { name: "Charles", "Record Count": 1 },
  { name: "Mary", "Record Count": 2 },
];

const columnChartData = [
  { name: "Charles", "Record Count": 1 },
  { name: "Mary", "Record Count": 2 },
];

const pieChartData = [
  { name: "Ricky", value: 50 },
  { name: "Charles", value: 25 },
  { name: "Mary", value: 25 },
];
const donutChartData = [
  { name: "Ricky", value: 50 },
  { name: "Charles", value: 20 },
  { name: "Mary", value: 30 },
];
const lineChartData = [
  { name: "Charles", seriesA: 1, seriesB: 2.1 },
  { name: "Mary", seriesA: 2.1, seriesB: 0.6 },
  { name: "Ricky", seriesA: 0.6, seriesB: 1.1 },
];

const areaChartData = [
  { name: "Charles", Advertisement: 0.8, "Trade Show": 0.5 },
  { name: "Mary", Advertisement: 1.5, "Trade Show": 1.8 },
  { name: "Ricky", Advertisement: 1.4, "Trade Show": 2.2 },
];

const tableData = [
  { createdBy: "Charles", recordCount: 9 },
  { createdBy: "Mary", recordCount: 1 },
];
const totalRecords = tableData.reduce((acc, item) => acc + item.recordCount, 0);

const COLORS = {
  peach: "#ef865b",
  orange: "#f2a93c",
  lightBlue: "#84b6f9",
  aqua: "#5dcac8",
  cyan: "#9be9eb",
  donutBlue: "#93C5FD",
  pieBlue: "#60A5FA",
  lineCyan: "#A5F3FC",
  lineBlue: "#A5B4FC",
  funnelTeal: "#A7F3D0",
  funnelBlue: "#60A5FA",
  areaGreen: "#A7F3D0",
  areaBlue: "#93C5FD",
};

export const ColumnChartPreview = () => {
  const data = {
    labels: columnChartData.map(item => item.name),
    datasets: [
      {
        label: 'Record Count',
        data: columnChartData.map(item => item["Record Count"]),
        backgroundColor: columnChartData.map((_, index) => 
          index === 0 ? COLORS.peach : COLORS.orange
        ),
        borderWidth: 0,
        barThickness: 40,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#374151',
        borderColor: '#e5e7eb',
        borderWidth: 1,
      },
      datalabels: {
        anchor: 'end' as const,
        align: 'top' as const,
        color: '#000',
        font: {
          size: 14,
          weight: 'bold' as const,
        },
        formatter: (value: number) => value,
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Created by',
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
      },
      y: {
        title: {
          display: true,
          text: 'Record Count',
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
          stepSize: 1,
        },
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export const DonutChartPreview = () => {
  const data = {
    labels: donutChartData.map(item => item.name),
    datasets: [
      {
        data: donutChartData.map(item => item.value),
        backgroundColor: [COLORS.lightBlue, COLORS.aqua, COLORS.cyan],
        borderWidth: 0,
        cutout: '60%',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#374151',
          font: {
            size: 12,
          },
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#374151',
        borderColor: '#e5e7eb',
        borderWidth: 1,
      },
      datalabels: {
        color: '#000',
        font: {
          size: 14,
          weight: 'bold' as const,
        },
        formatter: (_value: number, context: any) => {
          const label = context.chart.data.labels[context.dataIndex];
          return label;
        },
        display: (context: any) => {
          return context.dataset.data[context.dataIndex] > 0;
        },
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Doughnut data={data} options={options} />
    </div>
  );
};

export const PieChartPreview = () => {
  const data = {
    labels: pieChartData.map(item => item.name),
    datasets: [
      {
        data: pieChartData.map(item => item.value),
        backgroundColor: [COLORS.lightBlue, COLORS.aqua, COLORS.cyan],
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#374151',
          font: {
            size: 12,
          },
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#374151',
        borderColor: '#e5e7eb',
        borderWidth: 1,
      },
      datalabels: {
        color: '#000',
        font: {
          size: 14,
          weight: 'bold' as const,
        },
        formatter: (_value: number, context: any) => {
          const label = context.chart.data.labels[context.dataIndex];
          return label;
        },
        display: (context: any) => {
          return context.dataset.data[context.dataIndex] > 0;
        },
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Pie data={data} options={options} />
    </div>
  );
};

export const BarChartPreview = () => {
  const data = {
    labels: barChartData.map(item => item.name),
    datasets: [
      {
        label: 'Record Count',
        data: barChartData.map(item => item["Record Count"]),
        backgroundColor: barChartData.map((_, index) => 
          index === 0 ? COLORS.peach : COLORS.orange
        ),
        borderWidth: 0,
        barThickness: 30,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#374151',
        borderColor: '#e5e7eb',
        borderWidth: 1,
      },
      datalabels: {
        anchor: 'end' as const,
        align: 'right' as const,
        color: '#374151',
        font: {
          size: 12,
        },
        formatter: (value: number) => value,
      },
    },
    scales: {
      x: {
        display: false,
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
      },
      y: {
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export const LineChartPreview = () => {
  const data = {
    labels: lineChartData.map(item => item.name),
    datasets: [
      {
        label: 'Series A',
        data: lineChartData.map(item => item.seriesA),
        borderColor: COLORS.lineCyan,
        backgroundColor: COLORS.lineCyan,
        borderWidth: 3,
        pointRadius: 6,
        pointHoverRadius: 8,
        tension: 0.4,
      },
      {
        label: 'Series B',
        data: lineChartData.map(item => item.seriesB),
        borderColor: COLORS.lineBlue,
        backgroundColor: COLORS.lineBlue,
        borderWidth: 3,
        pointRadius: 6,
        pointHoverRadius: 8,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#374151',
          font: {
            size: 12,
          },
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#374151',
        borderColor: '#e5e7eb',
        borderWidth: 1,
      },
      datalabels: {
        display: false,
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Created by',
          color: '#6b7280',
          font: {
            size: 14,
          },
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        grid: {
          color: '#e5e7eb',
          borderDash: [3, 3],
        },
        border: {
          display: false,
        },
      },
      y: {
        title: {
          display: true,
          text: 'Record Count',
          color: '#6b7280',
          font: {
            size: 14,
          },
        },
        min: 0,
        max: 3,
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        grid: {
          color: '#e5e7eb',
          borderDash: [3, 3],
        },
        border: {
          display: false,
        },
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Line data={data} options={options} />
    </div>
  );
};

export const TableChartPreview = () => (
  <div className="w-full h-full flex items-center justify-center p-4">
    <table className="w-full max-w-xs text-sm text-left text-gray-600">
      <thead className="text-xs text-gray-700 uppercase bg-gray-50/0">
        <tr>
          <th scope="col" className="py-2 px-3">
            Created by
          </th>
          <th scope="col" className="py-2 px-3 text-right">
            Record Count
          </th>
        </tr>
      </thead>
      <tbody>
        {tableData.map((item, index) => (
          <tr key={index} className="border-b border-gray-200">
            <td className="py-2 px-3 font-medium text-gray-900">
              {item.createdBy}
            </td>
            <td className="py-2 px-3 text-right">{item.recordCount}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="font-semibold text-gray-900">
          <th scope="row" className="py-2 px-3 text-base">
            Total
          </th>
          <td className="py-2 px-3 text-right">{totalRecords}</td>
        </tr>
      </tfoot>
    </table>
  </div>
);

export const AreaChartPreview = () => {
  const data = {
    labels: areaChartData.map(item => item.name),
    datasets: [
      {
        label: 'Trade Show',
        data: areaChartData.map(item => item["Trade Show"]),
        borderColor: COLORS.areaBlue,
        backgroundColor: COLORS.areaBlue + '80', // Adding transparency
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Advertisement',
        data: areaChartData.map(item => item.Advertisement),
        borderColor: COLORS.areaGreen,
        backgroundColor: COLORS.areaGreen + '80', // Adding transparency
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#374151',
          font: {
            size: 12,
          },
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#374151',
        borderColor: '#e5e7eb',
        borderWidth: 1,
      },
      datalabels: {
        display: false,
      },
    },
    scales: {
      x: {
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        grid: {
          color: '#e5e7eb',
          borderDash: [3, 3],
        },
        border: {
          display: false,
        },
      },
      y: {
        title: {
          display: true,
          text: 'RecordCount',
          color: '#6b7280',
          font: {
            size: 14,
          },
        },
        min: 0,
        max: 3,
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        grid: {
          color: '#e5e7eb',
          borderDash: [3, 3],
        },
        border: {
          display: false,
        },
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Line data={data} options={options} />
    </div>
  );
};

// Stacked chart previews (using the same base components with different data/styling)
export const StackedColumnChartPreview = () => {
  const data = {
    labels: areaChartData.map(item => item.name),
    datasets: [
      {
        label: 'Advertisement',
        data: areaChartData.map(item => item.Advertisement),
        backgroundColor: COLORS.areaGreen,
        borderWidth: 0,
      },
      {
        label: 'Trade Show',
        data: areaChartData.map(item => item["Trade Show"]),
        backgroundColor: COLORS.areaBlue,
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#374151',
          font: {
            size: 12,
          },
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#374151',
        borderColor: '#e5e7eb',
        borderWidth: 1,
      },
      datalabels: {
        display: false,
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Created by',
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
        stacked: true,
      },
      y: {
        title: {
          display: true,
          text: 'Record Count',
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
          stepSize: 1,
        },
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
        stacked: true,
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Bar data={data} options={options} />
    </div>
  );
};

export const StackedBarChartPreview = () => {
  const data = {
    labels: areaChartData.map(item => item.name),
    datasets: [
      {
        label: 'Advertisement',
        data: areaChartData.map(item => item.Advertisement),
        backgroundColor: COLORS.areaGreen,
        borderWidth: 0,
      },
      {
        label: 'Trade Show',
        data: areaChartData.map(item => item["Trade Show"]),
        backgroundColor: COLORS.areaBlue,
        borderWidth: 0,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: '#374151',
          font: {
            size: 12,
          },
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#374151',
        bodyColor: '#374151',
        borderColor: '#e5e7eb',
        borderWidth: 1,
      },
      datalabels: {
        display: false,
      },
    },
    scales: {
      x: {
        display: false,
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
        stacked: true,
      },
      y: {
        ticks: {
          color: '#6b7280',
          font: {
            size: 12,
          },
        },
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
        stacked: true,
      },
    },
  };

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <Bar data={data} options={options} />
    </div>
  );
};

import { ChartsGraphType } from "@/data/enums/analytics.enums";

// Function to get the appropriate chart preview component based on graph type
export const getChartPreview = (graphType: ChartsGraphType | null): React.ReactNode => {
  switch (graphType) {
    case ChartsGraphType.COLUMN:
      return <ColumnChartPreview />;
    case ChartsGraphType.STACKED_COLUMN:
      return <StackedColumnChartPreview />;
    case ChartsGraphType.DONUT:
      return <DonutChartPreview />;
    case ChartsGraphType.PIE:
      return <PieChartPreview />;
    case ChartsGraphType.BAR:
      return <BarChartPreview />;
    case ChartsGraphType.STACKED_BAR:
      return <StackedBarChartPreview />;
    case ChartsGraphType.LINE:
      return <LineChartPreview />;
    case ChartsGraphType.TABLE:
      return <TableChartPreview />;
    case ChartsGraphType.AREA:
      return <AreaChartPreview />;
    default:
      return (
        <div className="w-full h-full flex items-center justify-center bg-gray-50 rounded-lg">
          <span className="text-gray-500 text-sm">Chart Preview</span>
        </div>
      );
  }
};

// Function to get chart title based on graph type
export const getChartTitle = (graphType: ChartsGraphType | null): string => {
  switch (graphType) {
    case ChartsGraphType.COLUMN:
      return "Column Chart";
    case ChartsGraphType.STACKED_COLUMN:
      return "Stacked Column Chart";
    case ChartsGraphType.DONUT:
      return "Donut Chart";
    case ChartsGraphType.PIE:
      return "Pie Chart";
    case ChartsGraphType.BAR:
      return "Bar Chart";
    case ChartsGraphType.STACKED_BAR:
      return "Stacked Bar Chart";
    case ChartsGraphType.LINE:
      return "Line Chart";
    case ChartsGraphType.TABLE:
      return "Table";
    case ChartsGraphType.AREA:
      return "Area Chart";
    default:
      return "Selected Chart";
  }
};
