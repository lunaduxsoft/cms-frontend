import {
  REQUEST_ACTION_TYPE_MAP,
  REQUEST_STATUS_MAP,
} from "@/data/enums/request-management.enums";

export const getUserNameInitials = (firstName: string, lastName: string) => {
  const f = firstName ? firstName.charAt(0).toUpperCase() : "";
  const l = lastName ? lastName.charAt(0).toUpperCase() : "";
  return `${f}${l}`;
};

export const formatRequestAuditLogAction = (
  actionType: string,
  userName: string,
  status?: string | null
) => {
  const readableAction =
    REQUEST_ACTION_TYPE_MAP[actionType] ||
    actionType.toLowerCase().replace(/_/g, " ");

  const readableStatus = status ? REQUEST_STATUS_MAP[status] : null;

  return (
    <>
      <span>{userName}</span> {readableAction}
      {readableStatus && (
        <span className="text-gray-500"> ({readableStatus})</span>
      )}
    </>
  );
};

export const formatImageAction = (docType: string) => {
  switch (docType) {
    case "ORIGINAL":
      return "uploaded an image";
    case "EDITED":
      return "edited an image";
    case "FINALISED":
      return "uploaded final image";
    case "DELETED":
      return "deleted an image";
    default:
      return docType?.toLowerCase()?.replace(/_/g, " ") || "performed action";
  }
};
