import { FC } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  XAxis,
  YAxis,
  Bar,
  LineChart,
  Line,
} from "recharts";

const CustomXAxisTick = (props: any) => {
  const { x, y, payload } = props;
  const lines = payload.value.split("\n");

  return (
    <g transform={`translate(${x},${y + 12})`}>
      <text x={0} y={0} dy={30} textAnchor="middle" fill="#666" fontSize={12}>
        {lines.map((line: any, index: any) => (
          <tspan key={index} x={0} dy={index === 0 ? 0 : 15}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
};

const DashboardBuilder: FC = () => {
  const COLORS = ["#83B6FA", "#9BE9EA", "#FFBB28", "#FF8042", "#A2E4B8"];

  const caseStatusData = [
    { name: "Open Cases", value: 45 },
    { name: "Closed Cases", value: 35 },
  ];

  const fraudTypeData = [
    { name: "Fraud Cases", value: 70 },
    { name: "Robbery/Theft Cases", value: 90 },
  ];

  const productWiseData = [
    { name: "Gold Loan", value: 90 },
    { name: "SME/DF", value: 100 },
    { name: "LAP", value: 70 },
    { name: "LAS", value: 40 },
    { name: "CRE", value: 65 },
  ];

  const internalExternalFraudData = [
    { name: "Internal", value: 90 },
    { name: "External", value: 70 },
    { name: "Both", value: 50 },
  ];

  const regionWiseData = [
    { name: "North", value: 85 },
    { name: "South", value: 100 },
    { name: "East", value: 70 },
    { name: "West", value: 40 },
    { name: "Central", value: 60 },
  ];

  const timeToClosureData = [
    { day: 10, cases: 30 },
    { day: 15, cases: 32 },
    { day: 20, cases: 28 },
    { day: 25, cases: 30 },
    { day: 30, cases: 18 },
    { day: 35, cases: 25 },
    { day: 40, cases: 20 },
  ];

  const complianceReportingStatusData = [
    { name: "FMR1\nSubmitted", value: 90, color: "#83B6FA" },
    { name: "FMR1\nPending", value: 68, color: "#9BE9EA" },
    { name: "FMR2\nSubmitted", value: 50, color: "#BFECF4" },
    { name: "FMR2\nPending", value: 75, color: "#83B6FA" },
  ];

  const monthlyInsuranceClaimTrends = [
    { month: "Jan", line1: 6, line2: 4 },
    { month: "Feb", line1: 6.5, line2: 4.5 },
    { month: "Mar", line1: 6, line2: 4 },
    { month: "Apr", line1: 6.5, line2: 4 },
    { month: "May", line1: 3.5, line2: 1.5 },
    { month: "Jun", line1: 4.7, line2: 2.8 },
    { month: "Jul", line1: 5.2, line2: 3.1 },
  ];

  return (
    <div className="px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 h-full pb-[200px] overflow-y-auto scrollbar-hidden">
      <div className="bg-white p-4 rounded-lg border h-[300px] flex flex-col">
        <h3 className="mb-4">Case Stage Distribution</h3>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={caseStatusData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill="#83B6FA"
              dataKey="value"
              labelLine={false}
            >
              {caseStatusData.map((_entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex justify-center space-x-4 text-xs mt-2">
          <div className="flex items-center">
            <span className="inline-block w-3 h-3 rounded-full bg-[#83B6FA] mr-1"></span>
            Open Cases
          </div>
          <div className="flex items-center">
            <span className="inline-block w-3 h-3 rounded-full bg-[#9BE9EA] mr-1"></span>
            Closed Cases
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg border h-[300px] flex flex-col">
        <h3 className="mb-4">Fraud Type Distribution</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={fraudTypeData} barCategoryGap="20%">
            <XAxis dataKey="name" interval={0} tick={<CustomXAxisTick />} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value">
              {fraudTypeData.map((_entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 rounded-lg border h-[300px] flex flex-col">
        <h3 className="mb-4">Product-Wise Case Analysis</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={productWiseData} barCategoryGap="20%">
            <XAxis dataKey="name" interval={0} tick={<CustomXAxisTick />} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value">
              {productWiseData.map((_entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 rounded-lg border h-[300px] flex flex-col">
        <h3 className="mb-4">Internal vs. External Fraud</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={internalExternalFraudData} barCategoryGap="20%">
            <XAxis dataKey="name" interval={0} tick={<CustomXAxisTick />} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value">
              {internalExternalFraudData.map((_entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 rounded-lg border h-[300px] flex flex-col">
        <h3 className="mb-4">Region-Wise Case Breakdown</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={regionWiseData} barCategoryGap="20%">
            <XAxis dataKey="name" interval={0} tick={<CustomXAxisTick />} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value">
              {regionWiseData.map((_entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 rounded-lg border h-[300px] flex flex-col">
        <h3 className="mb-4">Time to Case Closure</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={timeToClosureData}>
            <XAxis
              dataKey="day"
              label={{
                value: "Closure Time (Days)",
                position: "insideBottom",
                offset: 0,
                fontSize: 12,
              }}
              tick={{ fontSize: 12, dy: 5 }}
            />
            <YAxis
              label={{
                value: "Number of Cases",
                angle: -90,
                position: "insideLeft",
                fontSize: 12,
              }}
              domain={[0, 40]}
              tick={{ fontSize: 12 }}
            />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="cases"
              stroke={COLORS[0]}
              dot={{ r: 3 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 rounded-lg border h-[300px] flex flex-col">
        <h3 className="mb-4">Compliance Reporting Status (FMR 1 & 2)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={complianceReportingStatusData} barCategoryGap="20%">
            <XAxis dataKey="name" interval={0} tick={<CustomXAxisTick />} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="value">
              {complianceReportingStatusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 rounded-lg border h-[300px] flex flex-col">
        <h3 className="mb-4">Monthly Insurance Claim Trends</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={monthlyInsuranceClaimTrends}>
            <XAxis dataKey="month" tick={{ fontSize: 12, dy: 5 }} />
            <YAxis
              label={{
                value: "Number of Claims",
                angle: -90,
                position: "insideLeft",
                fontSize: 12,
              }}
              domain={[0, 8]}
              tick={{ fontSize: 12 }}
            />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="line1"
              stroke="#83B6FA"
              dot={{ r: 3 }}
              connectNulls
            />
            <Line
              type="monotone"
              dataKey="line2"
              stroke="#9BE9EA"
              dot={{ r: 3 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DashboardBuilder;
