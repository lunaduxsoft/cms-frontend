import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import React, { useState } from "react";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { Notification } from "@/store/general/notificationsApiSlice";
import { cn } from "@/lib/utils";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { BsBell } from "react-icons/bs";
import DOMPurify from "dompurify";

interface NotificationItemProps {
  notification: Notification;
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
}) => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const recipient = notification.system_notification_recepient?.[0];
  const isRead = Boolean(recipient?.read_at);
  const sanitizedBody = () => ({
    __html: DOMPurify.sanitize(notification.body).replace(
      /<p><\/p>/g,
      "<br />"
    ),
  });
  const plainTextBody = notification.body
    .replace(/<[^>]*>?/gm, " ")
    .replace(/\s+/g, " ")
    .trim();

  const truncatedBody =
    plainTextBody.length > 180
      ? `${plainTextBody.substring(0, 130)}...`
      : plainTextBody;

  const handleNotificationClick = () => {
    setIsSheetOpen(true);
  };

  return (
    <>
      <div
        className="relative border rounded-md p-2 lg:p-4 flex gap-4 cursor-pointer hover:bg-gray-50"
        onClick={handleNotificationClick}
        role="button"
        tabIndex={0}
      >
        <div
          className={cn(
            "mt-1 text-white w-5 h-5 lg:w-7 lg:h-7 flex items-center justify-center rounded-full flex-shrink-0",
            isRead ? "bg-muted/10 border" : "bg-destructive/20"
          )}
        >
          <BsBell
            size={14}
            className={cn(isRead ? "text-muted" : "text-destructive")}
          />
        </div>
        <div className="w-full">
          <div className="flex justify-between items-center">
            <SmallText className="font-normal">
              {notification.subject}
            </SmallText>
            {recipient?.created_at && (
              <ExtraSmallText
                variant="muted"
                className="absolute top-2 right-4"
              >
                {formatDateTimeToLocal(recipient.created_at)}
              </ExtraSmallText>
            )}
          </div>
          <SmallText variant="muted">{truncatedBody}</SmallText>
        </div>
      </div>

      <SheetModal
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        title="Notification Details"
        hideFooter={true}
      >
        <div className="p-6 relative">
          <div className="border-b mb-3 pb-3 flex justify-between items-start">
            <SmallText className="font-normal break-words">
              {notification.subject}
            </SmallText>

            {recipient?.created_at && (
              <ExtraSmallText variant="muted" className="w-[200px] text-right">
                {formatDateTimeToLocal(recipient.created_at)}
              </ExtraSmallText>
            )}
          </div>
          <div className="overflow-y-auto h-[calc(100vh-10vh)] pb-24 pr-4">
            <div
              className="prose prose-sm max-w-none text-sm text-justify"
              dangerouslySetInnerHTML={sanitizedBody()}
            />
          </div>
        </div>
      </SheetModal>
    </>
  );
};

export default NotificationItem;
