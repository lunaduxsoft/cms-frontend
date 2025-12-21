import {
  useState,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useCallback,
} from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { handleFetchError } from "@/utils/shared.utils";
import { Plus } from "lucide-react";
import SetCtaModal from "./SetCtaModal";
import {
  CtaConfig,
  SetWorkFlowGroupUserProps,
  UserLevelState,
} from "@/data/interfaces/workflow.interface";
import { deleteRequest, getRequest, postRequest } from "@/utils/api-functions";
import { useGetUsersByDepartmentQuery } from "@/store/workspace_settings/team/usersApiSlice";
import { User } from "@/data/interfaces/user.interface";
import SearchSelect from "@/components/ui/custom/search-select";
import UserLevelFormSkeleton from "@/components/ui/skeleton/UserLevelFormSkeleton";
import { Skeleton } from "@/components/ui/skeleton";
import DeleteButton from "@/components/ui/custom/delete-button";
import { H3, Paragraph, SmallText } from "@/components/ui/custom/typography";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { toastApi } from "@/components/toast/ToastProvider";
import CaseUpdateConfig from "./CaseUpdateConfig";
import { preparePayloadFrom } from "@/utils/workflow.utlis";

export enum UserLevelRole {
  DEPARTMENT_HEAD = "DEPARTMENT_HEAD",
  REPORTING_MANAGER = "REPORTING_MANAGER",
  ON_DEMAND = "ON_DEMAND",
  CASE_CREATOR = "CASE_CREATOR",
  GROUP_ACTION = "GROUP_ACTION",
}

interface FetchedUserLevel {
  id: string;
  sequence_order: number;
  isEnabled: boolean;
  assigned_actor: "USER" | "ROLE";
  assigned_role: string;
  assigned_user: {
    id: string;
    first_name?: string;
    middle_name?: string;
    last_name?: string;
  } | null;
  set_cta: string[] | null;
  set_cta_config: CtaConfig[] | null;
  workflow_user_update_case_config: {
    id: string;
  }[];
}

const createDefaultLevel = (levelIndex: number): UserLevelState => {
  const isFirstLevel = levelIndex === 0;
  const defaultSelectionType = "role";
  const defaultRoleId = isFirstLevel ? UserLevelRole.DEPARTMENT_HEAD : null;

  return {
    id: crypto.randomUUID(),
    originalId: undefined,
    isEnabled: true,
    selectionType: defaultSelectionType,
    selectedUserId: null,
    selectedRoleId: defaultRoleId,
    ctas: [],
    originalCtas: [],
    isNewlyAdded: true,
  };
};

const mapFetchedLevelToState = (
  fetchedLevel: FetchedUserLevel,
  index: number
): UserLevelState => {
  const isFirstLevel = index === 0;
  const selectionType =
    fetchedLevel.assigned_actor === "USER" ? "email" : "role";
  let selectedRoleId = null;
  let selectedUserId =
    fetchedLevel.assigned_actor === "USER"
      ? fetchedLevel.assigned_user?.id ?? null
      : null;
  const updateCaseConfig =
    fetchedLevel.workflow_user_update_case_config?.[0] ?? null;

  if (fetchedLevel.assigned_actor === "ROLE" && fetchedLevel.assigned_role) {
    if (
      Object.values(UserLevelRole).includes(
        fetchedLevel.assigned_role as UserLevelRole
      )
    ) {
      selectedRoleId = fetchedLevel.assigned_role;
    } else {
      selectedRoleId = fetchedLevel.assigned_role ?? null;
    }
  }

  if (isFirstLevel && selectionType === "role") {
    if (fetchedLevel.assigned_role === UserLevelRole.CASE_CREATOR) {
      selectedRoleId = UserLevelRole.CASE_CREATOR;
    } else if (fetchedLevel.assigned_role === UserLevelRole.GROUP_ACTION) {
      selectedRoleId = UserLevelRole.GROUP_ACTION;
    } else {
      selectedRoleId = UserLevelRole.DEPARTMENT_HEAD;
    }
    selectedUserId = null;
  }
  let ctas: CtaConfig[] = [];
  if (fetchedLevel.set_cta_config && fetchedLevel.set_cta_config.length > 0) {
    ctas = fetchedLevel.set_cta_config;
  } else if (fetchedLevel.set_cta) {
    ctas = fetchedLevel.set_cta.map((key) => ({
      key,
      allow_user_selection: true,
      allow_group_selection: true,
      allow_multiple_group_selection: true,
    }));
  }
  return {
    id: crypto.randomUUID(),
    originalId: fetchedLevel.id,
    isEnabled: fetchedLevel.isEnabled,
    selectionType: selectionType,
    selectedUserId: selectedUserId,
    selectedRoleId: selectedRoleId,
    ctas: ctas,
    originalCtas: JSON.parse(JSON.stringify(ctas)),
    isNewlyAdded: false,
    update_case_config: updateCaseConfig,
  };
};

export interface SetWorkFlowGroupUserHandle {
  preparePayload: () => {
    workflow_group_id: string | null;
    user_levels: any[];
  };
}

const SetWorkFlowGroupUser = forwardRef<
  SetWorkFlowGroupUserHandle,
  SetWorkFlowGroupUserProps
>(({ workflow_group_id, group }, ref) => {
  const { data: usersResponse, isLoading: isUsersLoading } =
    useGetUsersByDepartmentQuery({ id: group?.id }, { skip: !group?.id });
  const users: User[] = usersResponse?.data ?? [];

  const [userRoles, setUserRoles] = useState<{ id: string; name: string }[]>(
    []
  );

  const [userLevels, setUserLevels] = useState<UserLevelState[]>(() => {
    return [createDefaultLevel(0)];
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCaseUpdateConfigOpen, setIsCaseUpdateConfigOpen] = useState(false);
  const [caseUpdateConfigData, setCaseUpdateConfigData] = useState<any>(null);
  const [currentLevelIndexForModal, setCurrentLevelIndexForModal] = useState<
    number | null
  >(null);
  const [availableCtas, setAvailableCtas] = useState<string[]>([]);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [levelToDeleteIndex, setLevelToDeleteIndex] = useState<number | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await getRequest(
          "/workflows/user-level/get-user-level-roles"
        );
        if (response.success && Array.isArray(response.data?.data)) {
          const formattedRoles = response.data.data.map((role: string) => ({
            id: role,
            name: role,
          }));
          setUserRoles(formattedRoles);
        } else {
          toastApi.error("Failed to fetch user roles.");
        }
      } catch (error) {
        handleFetchError(error);
      }
    };
    fetchRoles();
  }, []);

  useEffect(() => {
    const fetchCtas = async () => {
      try {
        const response = await getRequest("/workflows/user-level/get-user-cta");
        if (response.success && Array.isArray(response.data?.data)) {
          setAvailableCtas(response.data.data);
        } else {
          toastApi.error(
            response.data?.message || "Failed to fetch user level CTAs."
          );
        }
      } catch (error) {
        handleFetchError(error);
      }
    };
    fetchCtas();
  }, []);

  const handleOpenCaseUpdateConfig = (index: number) => {
    const levelData = userLevels[index];
    setCaseUpdateConfigData(levelData);
    setIsCaseUpdateConfigOpen(true);
  };

  const fetchExistingUserLevels = useCallback(async () => {
    if (!workflow_group_id) {
      setUserLevels([createDefaultLevel(0)]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await getRequest(
        `/workflows/user-level/group/${workflow_group_id}`
      );

      if (response.success && Array.isArray(response.data?.data)) {
        const fetchedData: FetchedUserLevel[] = response.data.data;
        if (fetchedData.length > 0) {
          const sortedData = [...fetchedData].sort(
            (a, b) => a.sequence_order - b.sequence_order
          );
          setUserLevels(
            sortedData.map((level, index) =>
              mapFetchedLevelToState(level, index)
            )
          );
        } else {
          setUserLevels([createDefaultLevel(0)]);
        }
      } else if (!response.success) {
        setUserLevels([createDefaultLevel(0)]);
      } else {
        toastApi.error(
          response.data?.message || "Failed to fetch user levels."
        );
        setUserLevels([createDefaultLevel(0)]);
      }
    } catch (error) {
      handleFetchError(error);
      setUserLevels([createDefaultLevel(0)]);
    } finally {
      setIsLoading(false);
    }
  }, [workflow_group_id]);

  useEffect(() => {
    if (!isUsersLoading) {
      fetchExistingUserLevels();
    }
  }, [fetchExistingUserLevels, isUsersLoading]);

  const handleRefresh = () => {
    fetchExistingUserLevels();
  };

  const handleLevelChange = (
    index: number,
    field: keyof UserLevelState,
    value: any
  ) => {
    setUserLevels((currentLevels) => {
      return currentLevels.map((level, i) => {
        return i === index ? { ...level, [field]: value } : level;
      });
    });
  };

  const handleSelectionTypeChange = (
    index: number,
    value: "email" | "role"
  ) => {
    setUserLevels((currentLevels) =>
      currentLevels.map((level, i) => {
        if (i === index) {
          if (value === "role") {
            return {
              ...level,
              selectionType: "role",
              selectedUserId: null,
              selectedRoleId:
                index === 0 ? UserLevelRole.DEPARTMENT_HEAD : null,
            };
          }
          return {
            ...level,
            selectionType: "email",
            selectedRoleId: null,
            selectedUserId: null,
          };
        }
        return level;
      })
    );
  };

  const handleAddLevel = () => {
    setUserLevels((currentLevels) => [
      ...currentLevels,
      createDefaultLevel(currentLevels.length),
    ]);
  };
  const removeLevelFromState = (indexToRemove: number) => {
    setUserLevels((currentLevels) => {
      const newLevels = currentLevels.filter((_, i) => i !== indexToRemove);
      return newLevels.map((level, index) => {
        if (index === 0 && level.selectionType === "role") {
          return { ...level, selectedRoleId: UserLevelRole.DEPARTMENT_HEAD };
        }
        return level;
      });
    });
  };
  const handleRemoveLevel = (indexToRemove: number) => {
    const levelToRemove = userLevels[indexToRemove];

    if (levelToRemove.isNewlyAdded) {
      removeLevelFromState(indexToRemove);
    } else {
      setLevelToDeleteIndex(indexToRemove);
      setIsConfirmModalOpen(true);
    }
  };

  const handleOpenCtaModal = (index: number) => {
    setCurrentLevelIndexForModal(index);
    setIsModalOpen(true);
  };

  const handleUpdateCtas = (newCtaConfig: any[]) => {
    const index = currentLevelIndexForModal;
    if (index === null) return;

    setUserLevels((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], ctas: newCtaConfig };

      setTimeout(async () => {
        try {
          const payload = preparePayloadFrom(
            updated,
            workflow_group_id,
            availableCtas,
            toastApi
          );

          const response = await postRequest(`/workflows/user-level`, payload);

          if (response.success) {
            toastApi.success("CTAs updated successfully.");
            fetchExistingUserLevels();
          } else {
            toastApi.error(response.data?.message || "Failed to update CTAs.");
          }
        } catch (e) {
          handleFetchError(e);
        }
      }, 0);

      return updated;
    });

    setCurrentLevelIndexForModal(null);
  };

  const handleConfirmDelete = async () => {
    if (levelToDeleteIndex === null) return;

    const levelToDelete = userLevels[levelToDeleteIndex];
    if (!levelToDelete?.originalId) {
      toastApi.error("Cannot delete level without an ID.");
      setIsConfirmModalOpen(false);
      setLevelToDeleteIndex(null);
      return;
    }

    setIsDeleting(true);
    try {
      const response = await deleteRequest(
        `/workflows/user-level/${levelToDelete.originalId}`
      );
      if (response.success) {
        toastApi.success("User level deleted successfully.");
        removeLevelFromState(levelToDeleteIndex);
        setIsConfirmModalOpen(false);
        setLevelToDeleteIndex(null);
      } else {
        toastApi.error(
          response.data?.message || "Failed to delete user level."
        );
      }
    } catch (error) {
      handleFetchError(error);
    } finally {
      setIsDeleting(false);
    }
  };

  const preparePayload = () => {
    const finalUserLevels: any[] = [];

    for (const [index, level] of userLevels.entries()) {
      if (!level.isEnabled) {
        if (level.originalId) {
          finalUserLevels.push({
            id: level.originalId,
            sequence_order: index + 1,
            isEnabled: false,
          });
        }
        continue;
      }

      const isFirstLevel = index === 0;
      const effectiveSelectedRoleId = level.selectedRoleId;
      let effectiveSelectedUserId = level.selectedUserId;

      if (isFirstLevel && level.selectionType === "role") {
        effectiveSelectedUserId = null;
      }
      const hasSelection =
        (level.selectionType === "email" && effectiveSelectedUserId) ||
        (level.selectionType === "role" && effectiveSelectedRoleId);
      const hasCtas = level.ctas.length > 0;

      if (!hasSelection) {
        toastApi.error(
          `Validation Error: Level ${
            index + 1
          } must have a User or Role selected.`
        );
        throw new Error("Validation failed: A selection is required.");
      }

      if (!hasCtas) {
        toastApi.error(
          `Validation Error: Level ${index + 1} must have at least one CTA.`
        );
        throw new Error("Validation failed: A CTA is required.");
      }

      const levelPayload: any = {
        sequence_order: index + 1,
      };

      if (!level.isNewlyAdded) {
        levelPayload.id = level.originalId;
        levelPayload.isEnabled = true;
      }

      if (level.selectionType === "email") {
        levelPayload.user_id = effectiveSelectedUserId;
      } else {
        levelPayload.user_role = effectiveSelectedRoleId;
      }

      levelPayload.set_cta_config = level.ctas
        .filter((cta) => availableCtas.includes(cta.key))
        .map((cta) => {
          const config: any = { key: cta.key };

          if (cta.label) {
            config.label = cta.label;
          }

          if (!["ASSIGN_USER", "ASSIGN_GROUP"].includes(cta.key)) {
            config.allow_user_selection = cta.allow_user_selection;
          }

          if (["APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT"].includes(cta.key)) {
            config.allow_group_selection = cta.allow_group_selection;
          }

          if (
            ["ASSIGN_GROUP", "APPROVE_AND_PUSH_TO_NEXT_DEPARTMENT"].includes(
              cta.key
            )
          ) {
            config.allow_multiple_group_selection =
              cta.allow_multiple_group_selection;
          }

          return config;
        });

      finalUserLevels.push(levelPayload);
    }

    const finalPayload = {
      workflow_group_id: workflow_group_id,
      user_levels: finalUserLevels,
    };

    return finalPayload;
  };

  useImperativeHandle(ref, () => ({
    preparePayload,
  }));

  if (isLoading) {
    return (
      <div className="pb-16">
        <div className="flex justify-between items-center mb-4">
          <div>
            <div className="flex gap-2 items-center">
              <H3>User Levels</H3>
              {group ? (
                <SmallText variant="muted">({group.name})</SmallText>
              ) : (
                <Skeleton className="inline-block h-6 w-32 ml-2" />
              )}
            </div>
            <SmallText variant="muted">Once case is created</SmallText>
          </div>
        </div>
        <div className="space-y-6 pt-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <UserLevelFormSkeleton key={i} />
          ))}
        </div>
        <div className="mt-2 flex justify-start">
          <Skeleton className="h-8 w-24 rounded-md" />
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16">
      <div>
        <div className="flex justify-between items-center mb-4">
          <div>
            <div className="flex gap-2 items-center">
              <H3>User Levels</H3>
              {group ? (
                <SmallText variant="muted">({group.name})</SmallText>
              ) : (
                <Skeleton className="inline-block h-6 w-32 ml-2" />
              )}
            </div>
            <SmallText variant="muted">Once case is created</SmallText>
          </div>
        </div>

        <div className="space-y-6 pt-4">
          {userLevels.map((level, index) => {
            const isFirstLevel = index === 0;
            const isRoleSelected = level.selectionType === "role";
            const disableRoleSelect = !level.isEnabled || !isRoleSelected;
            const disableUserSelect =
              !level.isEnabled || level.selectionType !== "email";
            const availableRolesForLevel = isFirstLevel
              ? userRoles.filter((role) =>
                  [
                    UserLevelRole.DEPARTMENT_HEAD,
                    UserLevelRole.CASE_CREATOR,
                    UserLevelRole.GROUP_ACTION,
                  ].includes(role.id as UserLevelRole)
                )
              : userRoles.filter(
                  (role) => role.id !== UserLevelRole.CASE_CREATOR
                );
            return (
              <div key={level.id} className="relative border-b pb-8 mb-4">
                {userLevels.length > 1 && (
                  <DeleteButton
                    className="absolute top-2 right-2"
                    onClick={() => handleRemoveLevel(index)}
                    variant="remove"
                    size="sm"
                  />
                )}
                <div className="flex items-center space-x-4 mb-4">
                  <Paragraph>{index + 1}</Paragraph>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={`enable-${level.id}`}
                      checked={level.isEnabled}
                      onCheckedChange={(checked) =>
                        handleLevelChange(index, "isEnabled", checked === true)
                      }
                    />
                    <Label htmlFor={`enable-${level.id}`}>Enable</Label>
                  </div>
                  <Button
                    variant="link"
                    className="text-sm p-0 pb-[2px]"
                    onClick={() => handleOpenCtaModal(index)}
                    disabled={!level.isEnabled}
                  >
                    Set CTA ({level.ctas.length})
                  </Button>
                  <Button
                    variant="link"
                    className="text-sm p-0 pb-[2px]"
                    onClick={() => handleOpenCaseUpdateConfig(index)}
                    disabled={!level.isEnabled}
                  >
                    Case Update Config
                  </Button>
                </div>
                {level.isEnabled && (
                  <div className="pl-11 space-y-4">
                    <RadioGroup
                      value={level.selectionType}
                      onValueChange={(value: "email" | "role") =>
                        handleSelectionTypeChange(index, value)
                      }
                      className="space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem
                            value="email"
                            id={`email-${level.id}`}
                          />
                          <Label htmlFor={`email-${level.id}`}>
                            Select User By Email
                          </Label>
                        </div>
                        <div className="w-full sm:w-2/3 md:w-1/2 pl-6">
                          <SearchSelect
                            value={level.selectedUserId ?? ""}
                            onValueChange={(value) =>
                              handleLevelChange(index, "selectedUserId", value)
                            }
                            placeholder="Select User"
                            options={(users || []).map((user) => ({
                              id: user.id,
                              name: `${user.first_name || ""} ${
                                user.last_name || ""
                              } (${user.email_id || ""})`.trim(),
                            }))}
                            multi={false}
                            search={true}
                            disabled={disableUserSelect}
                            filterFunction={(option, searchValue) => {
                              return option.name
                                .toLowerCase()
                                .includes(searchValue.toLowerCase());
                            }}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem
                            value="role"
                            id={`role-${level.id}`}
                          />
                          <Label htmlFor={`role-${level.id}`}>
                            Select User By Role
                          </Label>
                        </div>
                        <div className="w-full sm:w-2/3 md:w-1/2 pl-6">
                          <Select
                            value={level.selectedRoleId ?? ""}
                            onValueChange={(value) => {
                              handleLevelChange(index, "selectedRoleId", value);
                            }}
                            disabled={disableRoleSelect}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select Role" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableRolesForLevel.map((role) => (
                                <SelectItem
                                  key={role.id}
                                  value={role.id}
                                  className="capitalize"
                                  disabled={
                                    isFirstLevel &&
                                    ![
                                      UserLevelRole.DEPARTMENT_HEAD,
                                      UserLevelRole.CASE_CREATOR,
                                      UserLevelRole.GROUP_ACTION,
                                    ].includes(role.id as UserLevelRole)
                                  }
                                >
                                  {role.name.replace(/_/g, " ")}
                                </SelectItem>
                              ))}
                              {userRoles?.length === 0 && (
                                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                                  No roles found
                                </div>
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-2 flex justify-start">
          <Button variant="link" onClick={handleAddLevel}>
            <Plus className="mr-2 h-4 w-4" /> Add Level
          </Button>
        </div>
      </div>

      <SetCtaModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        levelIndex={currentLevelIndexForModal}
        availableCtas={availableCtas}
        initialCtaConfig={
          currentLevelIndexForModal !== null
            ? userLevels[currentLevelIndexForModal]?.ctas ?? []
            : []
        }
        onUpdate={handleUpdateCtas}
      />
      <CaseUpdateConfig
        isOpen={isCaseUpdateConfigOpen}
        onClose={() => setIsCaseUpdateConfigOpen(false)}
        workflowGroupLevel={caseUpdateConfigData}
        workflowGroupId={workflow_group_id}
        onUpdated={handleRefresh}
      />

      <ConfirmationModal
        open={isConfirmModalOpen}
        onOpenChange={setIsConfirmModalOpen}
        title="Confirm User Level Deletion"
        description={
          <>
            Are you sure you want to delete{" "}
            <strong>
              Level {levelToDeleteIndex !== null ? levelToDeleteIndex + 1 : ""}
            </strong>
            ? This action cannot be undone.
          </>
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setIsConfirmModalOpen(false);
          setLevelToDeleteIndex(null);
        }}
        isConfirming={isDeleting}
      />
    </div>
  );
});

export default SetWorkFlowGroupUser;
