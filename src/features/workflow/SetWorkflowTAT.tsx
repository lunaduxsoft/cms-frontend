import {
  useEffect,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { getRequest } from "@/utils/api-functions";
import { handleFetchError } from "@/utils/shared.utils";
import {
  ConfiguredUserLevel,
  FetchedTatRecord,
} from "@/data/interfaces/workflow.interface";
import { toastApi } from "@/components/toast/ToastProvider";

interface Props {
  workflow_group_id: string | null;
}

interface TatConfigState {
  userLevelId: string;
  userLevelSequence: number;
  tatId?: string;
  tatDays?: string;
}

interface UserLevelTatPayload {
  id?: string;
  workflow_user_level_id?: string;
  tat_days: number;
}

export interface SetWorkflowTATHandle {
  preparePayload: () => {
    workflow_group_id: string | null;
    user_level_tat: UserLevelTatPayload[];
  } | null;
}

const SetWorkflowTAT = forwardRef<SetWorkflowTATHandle, Props>(
  ({ workflow_group_id }, ref) => {
    const [tatConfigs, setTatConfigs] = useState<TatConfigState[]>([]);
    const [initialTatConfigs, setInitialTatConfigs] = useState<
      TatConfigState[]
    >([]);
    const [configuredUserLevels, setConfiguredUserLevels] = useState<
      ConfiguredUserLevel[]
    >([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchDataForGroup = useCallback(async () => {
      if (!workflow_group_id) {
        setTatConfigs([]);
        setInitialTatConfigs([]);
        setConfiguredUserLevels([]);
        return;
      }
      setIsLoading(true);
      try {
        const [userLevelsResponse, tatSettingsResponse] = await Promise.all([
          getRequest(`/workflows/user-level/group/${workflow_group_id}`),
          getRequest(`/workflows/set-tat/${workflow_group_id}`),
        ]);

        let fetchedLevels: ConfiguredUserLevel[] = [];
        if (
          userLevelsResponse.success &&
          Array.isArray(userLevelsResponse.data?.data)
        ) {
          fetchedLevels = userLevelsResponse.data.data
            .map(
              (level: any): ConfiguredUserLevel => ({
                id: level.id,
                sequence_order: level.sequence_order,
                isEnabled: level.isEnabled,
                assigned_actor: level.assigned_actor,
                role_assigned: level.role_assigned,
                user_assigned: level.user_assigned,
                set_cta: level.set_cta,
              })
            )
            .sort(
              (a: ConfiguredUserLevel, b: ConfiguredUserLevel) =>
                a.sequence_order - b.sequence_order
            );
          setConfiguredUserLevels(fetchedLevels);
        } else {
          toastApi.error(
            userLevelsResponse.data?.message || "Failed to fetch user levels."
          );
          setTatConfigs([]);
          setInitialTatConfigs([]);
          setConfiguredUserLevels([]);
          setIsLoading(false);
          return;
        }

        let existingTatSettings: FetchedTatRecord[] = [];
        if (
          tatSettingsResponse.success &&
          Array.isArray(tatSettingsResponse.data?.data)
        ) {
          existingTatSettings = tatSettingsResponse.data.data;
        } else if (!tatSettingsResponse.success) {
          console.error(
            "Failed to fetch TAT settings:",
            tatSettingsResponse.data?.message
          );
        }

        if (fetchedLevels.length > 0) {
          const combinedConfigs: TatConfigState[] = fetchedLevels.map(
            (userLevel) => {
              const existingTat = existingTatSettings.find(
                (tat) => tat.workflow_user_level?.id === userLevel.id
              );

              return {
                userLevelId: userLevel.id,
                userLevelSequence: userLevel.sequence_order,
                tatId: existingTat?.id,
                tatDays: existingTat?.tat_days?.toString(),
              };
            }
          );
          setTatConfigs(combinedConfigs);
          setInitialTatConfigs(combinedConfigs);
        } else {
          setTatConfigs([]);
          setInitialTatConfigs([]);
        }
      } catch (error) {
        handleFetchError(error);
        setTatConfigs([]);
        setInitialTatConfigs([]);
        setConfiguredUserLevels([]);
      } finally {
        setIsLoading(false);
      }
    }, [workflow_group_id]);

    useEffect(() => {
      fetchDataForGroup();
    }, [fetchDataForGroup]);

    const handleInputChange = useCallback(
      (userLevelId: string, value: string) => {
        if (/^\d*$/.test(value)) {
          setTatConfigs((currentConfigs) =>
            currentConfigs.map((config) => {
              return config.userLevelId === userLevelId
                ? { ...config, tatDays: value }
                : config;
            })
          );
        }
      },
      []
    );

    const preparePayload = useCallback(() => {
      if (!workflow_group_id) {
        toastApi.error("Workflow Group ID is missing.");
        return null;
      }
      if (isLoading) {
        toastApi.info("Data is still loading. Please wait.");
        return null;
      }

      const parseIntSafe = (value?: string): number | undefined => {
        if (value === undefined || value === null || value.trim() === "") {
          return undefined;
        }
        const num = parseInt(value, 10);
        return isNaN(num) ? undefined : num;
      };

      const user_level_tat = tatConfigs
        .map((currentConfig): UserLevelTatPayload | null => {
          const initialConfig = initialTatConfigs.find(
            (init) => init.userLevelId === currentConfig.userLevelId
          );

          const currentDays = currentConfig.tatDays || "";
          const initialDays = initialConfig?.tatDays || "";

          if (currentDays === initialDays) {
            return null;
          }

          const tatDaysNum = parseIntSafe(currentConfig.tatDays);

          if (tatDaysNum === undefined) {
            return null;
          }

          if (currentConfig.tatId) {
            return {
              id: currentConfig.tatId,
              tat_days: tatDaysNum,
            };
          }
          return {
            workflow_user_level_id: currentConfig.userLevelId,
            tat_days: tatDaysNum,
          };
        })
        .filter((item): item is UserLevelTatPayload => item !== null);

      if (user_level_tat.length === 0) {
        toastApi.info("No changes have been made to save.");
        return null;
      }

      const finalPayload = {
        workflow_group_id: workflow_group_id,
        user_level_tat: user_level_tat,
      };

      return finalPayload;
    }, [workflow_group_id, tatConfigs, initialTatConfigs, isLoading]);

    useImperativeHandle(ref, () => ({ preparePayload }));

    if (isLoading) {
      return (
        <div className="pb-16">
          <div className="mb-6">
            <Skeleton className="h-7 w-20 mb-2" />
            <Skeleton className="h-4 w-72" />
          </div>

          {[...Array(3)].map((_, index) => (
            <div
              key={index}
              className="my-5 border-b border-border pb-6 last:border-b-0"
            >
              <Skeleton className="h-6 w-28 mb-4" />
              <div className="ml-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <Skeleton className="h-6 w-[30px]" />
                  <Skeleton className="h-10 w-[120px]" />
                  <Skeleton className="h-5 w-28" />
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (!workflow_group_id) {
      return (
        <div className="p-4 text-center text-muted">
          No workflow group selected.
        </div>
      );
    }
    if (configuredUserLevels.length === 0 && !isLoading) {
      return (
        <div className="p-4 text-center text-muted">
          No user levels defined for this group. Please configure User Levels
          first.
        </div>
      );
    }

    return (
      <div className="pb-16">
        <h2 className="text-xl mb-1">TAT</h2>
        <p className="text-sm text-muted mb-6">
          Configure Turn Around Time for each level.
        </p>

        {tatConfigs.map((config) => {
          const levelSequence = config.userLevelSequence;
          const tatInputId = `tat_input_level_${levelSequence}`;

          return (
            <div
              key={config.userLevelId}
              className="my-5 border-b border-border pb-6 last:border-b-0"
            >
              <h3 className="text-lg mb-3">Level {levelSequence}</h3>
              <div className="ml-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <Label htmlFor={tatInputId} className="min-w-[30px]">
                    TAT
                  </Label>
                  <div className="min-w-[120px]">
                    <Input
                      id={tatInputId}
                      type="number"
                      min="0"
                      step="1"
                      value={config.tatDays || ""}
                      onChange={(e) =>
                        handleInputChange(config.userLevelId, e.target.value)
                      }
                      placeholder="Days"
                      className="w-full"
                    />
                  </div>
                  <span className="text-sm text-muted">Working Days</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);

SetWorkflowTAT.displayName = "SetWorkflowTAT";
export default SetWorkflowTAT;
