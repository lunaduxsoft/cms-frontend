import React from "react";
import NotificationItem from "./NotificationItem";
import { Notification } from "@/store/general/notificationsApiSlice";
import { H4, SmallText } from "@/components/ui/custom/typography";
import PageTitle from "@/components/ui/custom/page-title";
import { Bell } from "lucide-react";

interface NotificationsListProps {
  notifications: Notification[];
}

const NotificationsList: React.FC<NotificationsListProps> = ({
  notifications,
}) => {
  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-150px)] p-4 text-center">
        <Bell size={64} className="text-muted mb-4" />
        <H4 variant="default" className="mb-2 font-normal">
          All Clear! No New Notifications
        </H4>
        <SmallText variant="muted">
          You're all caught up. We'll let you know if anything new pops up here.
        </SmallText>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between mb-2 ">
        <PageTitle>Notifications</PageTitle>
      </div>
      {notifications.map((notification) => (
        <NotificationItem key={notification.id} notification={notification} />
      ))}
    </div>
  );
};

export default NotificationsList;
