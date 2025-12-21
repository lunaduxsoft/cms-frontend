import React from "react";
import PageLoader from "@/components/ui/custom/page-loader";
import SearchSelect from "@/components/ui/custom/search-select";
import { SmallText } from "@/components/ui/custom/typography";
import { Checkbox } from "@/components/ui/checkbox"; // 1. Import Checkbox

type Props = {
  isFetchingWorkflowDetails: boolean;
  workflowDetails: any;
  groupLevelUsers: Record<string, any[]>;
  allUsers: any[];
  selectedUserMatrix: Record<string, Record<string, any>>;
  onUserSelection: (
    rowId: string,
    colId: string,
    userId: string,
    defaultUserId?: string
  ) => void;
  groupUsersByGroupId: any;
  pushToUserKey: string | null;
  onPushToUserToggle: (rowId: string, colId: string) => void;
};

const CaseBulkAssignAssignUsersStep: React.FC<Props> = ({
  isFetchingWorkflowDetails,
  workflowDetails,
  groupLevelUsers,
  selectedUserMatrix,
  onUserSelection,
  groupUsersByGroupId,
  pushToUserKey,
  onPushToUserToggle,
}) => {
  return (
    <div>
      {isFetchingWorkflowDetails && (
        <div className="flex justify-center py-6">
          <PageLoader />
        </div>
      )}

      {!isFetchingWorkflowDetails && workflowDetails && (
        <>
          {workflowDetails?.workflow_group_level && (
            <div className="mt-2 border rounded-lg overflow-hidden">
              <table className="w-full border-collapse">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="border p-2 text-sm font-light">Group</th>
                    <th className="border p-2 text-sm font-light">
                      User Level Columns
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {workflowDetails.workflow_group_level
                    .sort(
                      (a: any, b: any) => a.sequence_order - b.sequence_order
                    )
                    .map((rowLevel: any) => {
                      const cols = groupLevelUsers[rowLevel.id] || [];
                      const groupId = rowLevel.group?.id;
                      const eligibleUsers = groupUsersByGroupId[groupId] ?? [];

                      return (
                        <tr key={rowLevel.id}>
                          <td className="border p-2 text-sm font-light w-58">
                            {rowLevel.group?.name}
                          </td>
                          <td className="border p-3">
                            <div className="grid grid-cols-3 gap-3">
                              {cols.map((colItem, colIndex) => {
                                const defaultUserId =
                                  colItem?.assigned_user?.id;

                                const selectedUserId =
                                  selectedUserMatrix?.[rowLevel.id]?.[colIndex];

                                const valueToRender =
                                  selectedUserId !== undefined
                                    ? selectedUserId
                                    : defaultUserId || "";

                                const uniqueKey = `${rowLevel.id}-${colIndex}`;
                                const isChecked = pushToUserKey === uniqueKey;

                                return (
                                  <div
                                    key={colIndex}
                                    className="min-w-[200px] flex items-center gap-2"
                                  >
                                    <Checkbox
                                      checked={isChecked}
                                      onCheckedChange={() =>
                                        onPushToUserToggle(
                                          rowLevel.id,
                                          String(colIndex)
                                        )
                                      }
                                      title="Push to user"
                                    />

                                    <div className="flex-1">
                                      <SearchSelect
                                        placeholder="Select user"
                                        options={(eligibleUsers ?? []).map(
                                          (user: any) => {
                                            const {
                                              first_name,
                                              middle_name,
                                              last_name,
                                              email_id,
                                            } = user;

                                            const fullName = [
                                              first_name,
                                              middle_name,
                                              last_name,
                                            ]
                                              .filter(Boolean)
                                              .join(" ");

                                            return {
                                              id: user.id,
                                              value: user.id,
                                              name:
                                                fullName +
                                                (email_id
                                                  ? ` (${email_id})`
                                                  : ""),
                                              label: (
                                                <div className="flex w-full min-w-0">
                                                  <div className="flex flex-col min-w-0 w-full">
                                                    <SmallText className="break-words whitespace-normal">
                                                      {fullName}
                                                    </SmallText>
                                                    <SmallText
                                                      variant="muted"
                                                      className="break-words whitespace-normal"
                                                    >
                                                      {email_id}
                                                    </SmallText>
                                                  </div>
                                                </div>
                                              ),
                                            };
                                          }
                                        )}
                                        value={valueToRender}
                                        onValueChange={(val) =>
                                          onUserSelection(
                                            rowLevel.id,
                                            String(colIndex),
                                            val as string,
                                            defaultUserId
                                          )
                                        }
                                        search
                                        className="max-w-[200px]"
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CaseBulkAssignAssignUsersStep;
