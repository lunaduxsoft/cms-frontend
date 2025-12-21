import React, { useEffect, useMemo, useState } from "react";
import SheetModal from "@/components/ui/custom/sheet-modal";
import { Label } from "@/components/ui/label";
import SearchSelect from "@/components/ui/custom/search-select";
import { SmallText } from "@/components/ui/custom/typography";
import { toastApi } from "@/components/toast/ToastProvider";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useGetUsersByDepartmentQuery } from "@/store/workspace_settings/team/usersApiSlice";
import { useDirectUserAssignmentMutation } from "@/store/case-management/caseManagementApiSlice";
import { handleError } from "@/utils/shared.utils";
import UserSearchFilter from "./UserSearchFilter";

interface AssignUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseUserLevel: any;
  caseId: string;
  activeGroupLevel: any;
  refetchWorkflow: () => void;
}

const AssignUserModal: React.FC<AssignUserModalProps> = ({
  isOpen,
  onClose,
  caseUserLevel,
  caseId,
  activeGroupLevel,
  refetchWorkflow,
}) => {
  const loggedInUser = useSelector((state: RootState) => state.auth.user);
  const [assignToUserId, setAssignToUserId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openSearch, setOpenSearch] = useState(false);
  const [extraUsers, setExtraUsers] = useState<any[]>([]);

  const groupId = activeGroupLevel?.[0]?.case_group_level?.group?.id ?? null;

  const { data: usersResponse } = useGetUsersByDepartmentQuery(
    { id: groupId },
    { skip: !groupId }
  );

  const users = usersResponse?.data ?? [];

  const userOptions = useMemo(() => {
    const mergedUsers = [
      ...users,
      ...extraUsers.filter((ex) => !users.some((u) => u.id === ex.id)),
    ];

    return mergedUsers
      .filter((u) => u.id !== loggedInUser?.id)
      .map((u) => ({
        id: u.id,
        value: u.id,
        name: `${u.first_name} ${u.last_name} (${u.email_id})`,
        label: (
          <div className="flex flex-col">
            <SmallText>
              {u.first_name} {u.last_name}
            </SmallText>
            <SmallText variant="muted">{u.email_id}</SmallText>
          </div>
        ),
      }));
  }, [users, extraUsers, loggedInUser]);

  const [assignUser] = useDirectUserAssignmentMutation();

  useEffect(() => {
    if (!isOpen) {
      setAssignToUserId(null);
      setExtraUsers([]);
    }
  }, [isOpen]);

  const handleAssign = async () => {
    if (!caseUserLevel) return;
    if (!assignToUserId) return toastApi.error("Please select a user.");

    if (assignToUserId === caseUserLevel.assigned_user_id) {
      toastApi.error("This user is already assigned to this step.");
      return;
    }

    // const alreadyAssignedUserIds =
    //   activeGroupLevel?.[0]?.case_group_level?.case_user_level
    //     ?.map((lvl: any) => lvl.assigned_user_id)
    //     .filter(Boolean) || [];

    // if (alreadyAssignedUserIds.includes(assignToUserId)) {
    //   toastApi.error("This user is already assigned in another step.");
    //   return;
    // }

    const loggedInCaseUserLevel =
      activeGroupLevel?.[0]?.case_group_level?.case_user_level?.find(
        (lvl: any) => lvl.assigned_user_id === loggedInUser?.id
      );

    const caseStepId = loggedInCaseUserLevel?.latest_case_step_status?.id;

    if (!caseStepId) {
      toastApi.error("Cannot determine workflow step.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        case_id: caseId,
        case_step_id: caseStepId,
        assign_to_user_id: assignToUserId,
        case_user_level_id: caseUserLevel.id,
      };

      const res = await assignUser({ payload }).unwrap();

      if (res.statusCode === 201) {
        toastApi.success("User assigned successfully.");
        refetchWorkflow();
        onClose();
      } else {
        const errMsg =
          res?.error?.data?.message || res?.message || "Assignment failed.";
        toastApi.error(errMsg);
      }
    } catch (error: any) {
      handleError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !caseUserLevel) return null;

  return (
    <SheetModal
      title="Assign User"
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleAssign}
      isSaving={isSubmitting}
    >
      <div className="space-y-5 p-6">
        <div>
          <div className="flex justify-between items-center mb-1">
            <Label className="flex justify-between items-center">
              Assign User <span className="text-red-500">*</span>
            </Label>
            <button
              className="text-primary text-sm"
              onClick={() => setOpenSearch(true)}
            >
              Search Entity Mapped Users
            </button>
          </div>

          <SearchSelect
            value={assignToUserId || ""}
            onValueChange={(value) =>
              setAssignToUserId(typeof value === "string" ? value : null)
            }
            options={userOptions}
            placeholder="Select a user"
            search
          />
        </div>
      </div>
      <UserSearchFilter
        open={openSearch}
        onClose={() => setOpenSearch(false)}
        onUserSelect={(user) => {
          setAssignToUserId(user.id);

          setExtraUsers((prev) => {
            if (prev.some((u) => u.id === user.id)) return prev;
            return [...prev, user];
          });
        }}
      />
    </SheetModal>
  );
};

export default AssignUserModal;
