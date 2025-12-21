import React from "react";
import { User } from "lucide-react";

interface AuditLog {
  action: string;
  timestamp: string;
}

interface Props {
  logs: AuditLog[];
}

const AuditLogsFlow: React.FC<Props> = ({ logs }) => {
  return (
    <div className="relative py-4">
      <div
        className={`absolute left-4 top-10 bottom-10 w-0.5 bg-gray-300`}
        style={{ zIndex: 0 }}
      ></div>
      <div className="lex flex-col space-y-6 z-1">
        {logs.map(({ action, timestamp }, index) => (
          <div key={index} className="flex gap-3 items-start">
            <div className="w-8 h-8 bg-gray-300 text-white rounded-full flex justify-center items-center z-2">
              <User size={18} color="black" />
            </div>
            <div>
              <p className="">{action}</p>
              <span className="text-xs text-gray-500">{timestamp}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuditLogsFlow;
