import React, { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import SearchSelect from "@/components/ui/custom/search-select";
import { useGetWorkflowUserLevelsQuery } from "@/store/case-management/caseManagementApiSlice";
import { mapWorkflowUsersToOptions } from "@/features/case-management/utils/view-case.utils";
import UserSearchFilter from "./UserSearchFilter";
import { SmallText } from "@/components/ui/custom/typography";

interface UserSelectorForDepartmentProps {
  departmentId: string;
  departmentName: string;
  value: string | null;
  onChange: (userId: string | null) => void;
  excludedUserIds?: string[];
  onUsersLoaded?: (firstUserId: string | null) => void;
}

const UserSelectorForDepartment: React.FC<UserSelectorForDepartmentProps> = ({
  departmentId,
  value,
  onChange,
  excludedUserIds = [],
  onUsersLoaded,
}) => {
  const { data, isLoading, isSuccess } = useGetWorkflowUserLevelsQuery(
    { id: departmentId },
    { skip: !departmentId }
  );

  const workflowUsers = data?.data || [];

  const defaultOptions = useMemo(
    () => mapWorkflowUsersToOptions(workflowUsers),
    [workflowUsers]
  );

  const [extraUsers, setExtraUsers] = useState<any[]>([]);
  const [openSearch, setOpenSearch] = useState(false);

  const userOptions = useMemo(() => {
    const workflowOpts = defaultOptions;

    const searchedOpts = extraUsers
      .filter((u) => !defaultOptions.some((d) => d.id === u.id))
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

    const merged = [...workflowOpts, ...searchedOpts];
    return merged.filter((u) => !excludedUserIds.includes(u.id));
  }, [defaultOptions, extraUsers, excludedUserIds]);

  useEffect(() => {
    if (isSuccess && !isLoading && defaultOptions.length > 0 && onUsersLoaded) {
      const firstUserId = defaultOptions[0].id;

      if (!value) {
        if (value !== firstUserId) {
          onUsersLoaded(firstUserId);
        }
      }
    }
  }, [isSuccess, isLoading, defaultOptions]);

  useEffect(() => {
    if (!openSearch) {
    }
  }, [openSearch]);

  return (
    <div className="my-3">
      <div className="flex justify-between items-center">
        <Label>{`Select user`}</Label>

        <button
          className="text-primary text-xs hidden"
          onClick={() => setOpenSearch(true)}
        >
          Search Entity Mapped Users
        </button>
      </div>

      <SearchSelect
        value={value || ""}
        onValueChange={(val) => {
          onChange(val as string);
        }}
        placeholder={isLoading ? "Loading..." : "Select User"}
        options={userOptions}
        search
        disabled={!departmentId}
      />

      <UserSearchFilter
        open={openSearch}
        onClose={() => setOpenSearch(false)}
        onUserSelect={(user) => {
          setExtraUsers((prev) => {
            if (prev.some((u) => u.id === user.id)) return prev;
            return [...prev, user];
          });
          onChange(user.id);
        }}
      />
    </div>
  );
};

export default UserSelectorForDepartment;
