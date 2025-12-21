export enum ApprovalLevelCta {
  SUBMIT = "SUBMIT",
  RECALL = "RECALL",
  SEND_BACK = "SEND_BACK_TO_SUBMITTER",
  APPROVE_AND_FORWARD = "APPROVE_AND_FORWARD",
  APPROVE = "APPROVE",
}

export type RequestStatus =
  | "APPROVED"
  | "SENT_BACK"
  | "RECALLED"
  | "AWAITING_APPROVAL"
  | "UNSUBMITTED";

export enum RequestStatuses {
  APPROVED = "APPROVED",
  SENT_BACK = "SENT_BACK",
  RECALLED = "RECALLED",
  AWAITING_APPROVAL = "AWAITING_APPROVAL",
  UNSUBMITTED = "UNSUBMITTED",
  COMPLETED_NOT_MANUFACTURE = "COMPLETED_NOT_MANUFACTURE",
  COMPLETED = "COMPLETED",
}

export const REQUEST_ACTION_TYPE_MAP: Record<string, string> = {
  REQUEST_CREATED: "created the request",
  REQUEST_UPDATED: "updated the request",
  REQUEST_SUBMITTED: "submitted the request",
  REQUEST_SENT_BACK: "sent back the request",

  DOCUMENT_UPLOADED: "uploaded a document",
  DOCUMENT_DELETED: "deleted a document",

  APPROVAL_APPROVED: "approved the request",
  APPROVAL_REJECTED: "rejected the request",
};

export const REQUEST_STATUS_MAP: Record<string, string> = {
  UNSUBMITTED: "Unsubmitted",
  SUBMITTED: "Submitted",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  SENT_BACK: "Sent Back",
};
