import React from "react";
import { Bell } from "lucide-react";

const Notifications: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-150px)] p-4 text-center">
      <Bell size={64} className="text-gray-400 mb-6" />
      <h1 className="text-xl font-medium text-gray-800 mb-2">
        All Clear! No New Notifications
      </h1>
      <p className="text-gray-600">
        You're all caught up. We'll let you know if anything new pops up here.
      </p>
    </div>
  );
};

export default Notifications;
