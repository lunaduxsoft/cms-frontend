import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Paragraph, SmallText } from "@/components/ui/custom/typography";
import AlertMessage from "@/components/ui/custom/alert";
import { iconMap } from "@/utils/icon-map";
import { Loader2 } from "lucide-react";
import CancelButton from "@/components/ui/custom/cancel-button";
import { toastApi } from "@/components/toast/ToastProvider";
import { patchRequest } from "@/utils/api-functions";
import { handleError } from "@/utils/shared.utils";

interface AcceptCaseProps {
  assignedUsers?: any[];
  caseGroupLevelId: string;
  onSuccess: () => void;
}

const AcceptCase: React.FC<AcceptCaseProps> = ({
  assignedUsers,
  caseGroupLevelId,
  onSuccess,
}) => {
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  const CheckIcon = iconMap["Check"];

  const handleAccept = async () => {
    if (!caseGroupLevelId) {
      toastApi.error("Cannot accept case: Missing identifier.");
      return;
    }
    setLoading(true);
    try {
      const response = await patchRequest(
        `/workflow/accept-case/${caseGroupLevelId}`,
        {}
      );
      if (response.success) {
        onSuccess();
        setOpen(false);
      } else {
        toastApi.error(response.error?.message || "Failed to accept the case.");
      }
    } catch (error) {
      handleError(error);
      toastApi.error("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <CheckIcon className="w-4 h-4" />
          Accept Case{" "}
        </Button>
      </DialogTrigger>

      <DialogContent
        className="max-w-md rounded-2xl p-0 overflow-hidden shadow-lg"
        aria-describedby="Accept Case"
      >
        <DialogHeader>
          <DialogTitle>Accept Case</DialogTitle>
        </DialogHeader>
        <div className="px-4 space-y-4 text-gray-700">
          <AlertMessage className="py-2">
            Only one user can actively handle this case at a time.
          </AlertMessage>
          <div>
            <div className="flex items-center justify-between mb-2">
              <Paragraph>
                Current Assigned Users{" "}
                <span className="text-muted">({assignedUsers?.length})</span>
              </Paragraph>
            </div>

            <div className="border border-gray-200 rounded-md bg-gray-50 max-h-[150px] overflow-y-auto custom-scrollbar">
              <ol className="list-decimal list-inside divide-y divide-gray-100 text-sm">
                {assignedUsers?.map((user: any) => (
                  <li
                    key={user.id}
                    className="px-3 py-2 hover:bg-gray-100 transition-colors"
                  >
                    {user.name}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <SmallText variant="muted">
            Taking ownership will reassign this case to you for further action.
            Are you sure you want to continue?
          </SmallText>
        </div>
        <DialogFooter className="flex justify-end gap-3 px-6">
          <CancelButton onClick={() => setOpen(false)}>Cancel</CancelButton>
          <Button
            onClick={handleAccept}
            disabled={loading}
            className="gap-2 min-w-[130px]"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Accepting...
              </>
            ) : (
              <>
                <CheckIcon className="w-4 h-4" /> Accept & Take Ownership
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AcceptCase;
