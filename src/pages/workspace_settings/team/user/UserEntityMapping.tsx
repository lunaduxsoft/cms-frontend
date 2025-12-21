import { Label } from "@/components/ui/label";
import SearchableSelect from "@/components/ui/custom/search-select";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { useGetEntityQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityMasterApiSlice";
import { getRequest } from "@/utils/api-functions";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import AlertMessage from "@/components/ui/custom/alert";
import {
  useAddUserEntityMappingMutation,
  useDeleteUserEntityMappingMutation,
  useGetMappingsByUserIdQuery,
} from "@/store/workspace_settings/team/userEntityApiSlice";
import { handleError } from "@/utils/shared.utils";
import { DataTable } from "@/components/table/Datatable";
import { PaginationState } from "@tanstack/react-table";
import { userEntityColumns } from "@/components/table/columns/team/userEntityColumns";
import ConfirmationModal from "@/components/ui/custom/confirmation-modal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { H4, Paragraph, SmallText } from "@/components/ui/custom/typography";
import CancelButton from "@/components/ui/custom/cancel-button";
import SubmitButton from "@/components/ui/custom/submit-button";
import { Skeleton } from "@/components/ui/skeleton";
import { Entity } from "@/features/entity-hierarchy/types/entity-hierarchy.types";
import { toastApi } from "@/components/toast/ToastProvider";

const UserEntityMapping: React.FC = () => {
  const { id: userId } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [mappingToDeleteId, setMappingToDeleteId] = useState<string | null>(
    null
  );

  const { data: levelsResponse } = useGetEntityLevelsQuery();
  const { data: usersEntityMappingResponse, isLoading: isLoadingMappings } =
    useGetMappingsByUserIdQuery({ userId: userId || "" }, { skip: !userId });
  const [user, setUser] = useState<any | null>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);

  const [addEntity, { isLoading: isAddingUser }] =
    useAddUserEntityMappingMutation();
  const [deleteMapping, { isLoading: isDeletingMapping }] =
    useDeleteUserEntityMappingMutation();

  const entityData = usersEntityMappingResponse?.data || [];
  const paginationInfo = usersEntityMappingResponse?.pagination;
  const pageCount = paginationInfo?.totalPages ?? -1;
  const totalRecords = paginationInfo?.totalRecords ?? 0;
  const [childEntities, setChildEntities] = useState<Record<number, Entity[]>>(
    {}
  );
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [loadingChild, setLoadingChild] = useState<Record<number, boolean>>({});
  const { handleSubmit, reset, setValue, watch } = useForm();
  const watchedValues = watch();
  const prevWatchedValuesRef = useRef<typeof watchedValues>({});
  const activeLevels = useMemo(() => {
    return (
      (levelsResponse?.data?.filter((l) => l.is_active) || []).sort(
        (a, b) => a.level_hierarchy - b.level_hierarchy
      ) || []
    );
  }, [levelsResponse]);
  const level1Query = useGetEntityQuery("1", {
    skip: !activeLevels.some((l) => l.level_hierarchy === 1),
  });
  useEffect(() => {
    if (userId) {
      const fetchUserData = async () => {
        setIsUserLoading(true);
        try {
          const response = await getRequest(`/users/${userId}`);
          setUser(response.data.data);
        } catch (error) {
          handleError(error);
          toastApi.error("Failed to fetch user details.");
        } finally {
          setIsUserLoading(false);
        }
      };
      fetchUserData();
    }
  }, [userId]);

  const fetchChildEntities = useCallback(
    async (parentId: string, levelNumber: number) => {
      if (!parentId) return;
      try {
        setLoadingChild((prev) => ({ ...prev, [levelNumber]: true }));
        const response = await getRequest(`/entity/get-mapped/${parentId}`);
        setChildEntities((prev) => ({
          ...prev,
          [levelNumber]: response.data.data.child_entity || [],
        }));
      } catch (error) {
        console.error(
          `Failed to load options for level ${levelNumber}:`,
          error
        );
        toastApi.error(`Failed to load options for level ${levelNumber}.`);
      } finally {
        setLoadingChild((prev) => ({ ...prev, [levelNumber]: false }));
      }
    },
    []
  );
  const getEntitiesOptions = useCallback(
    (levelNum: number): Entity[] => {
      if (levelNum === 1) {
        return (
          level1Query.data?.data?.map((entity: Entity) => ({
            name: entity.name,
            id: entity.id,
            level_hierarchy: entity.level_hierarchy,
            is_active: entity.is_active,
          })) || []
        );
      }
      return childEntities[levelNum] || [];
    },
    [level1Query.data, childEntities]
  );
  useEffect(() => {
    activeLevels.forEach((level) => {
      const levelNum = level.level_hierarchy;
      const fieldName = `level${levelNum}`;
      const currentValue = watchedValues[fieldName];
      const prevValue = prevWatchedValuesRef.current[fieldName];
      if (currentValue !== prevValue) {
        for (let i = levelNum + 1; i <= activeLevels.length; i += 1) {
          setValue(`level${i}`, "");
          setChildEntities((prev) => {
            const newEntities = { ...prev };
            delete newEntities[i];
            return newEntities;
          });
        }
        if (currentValue) {
          const nextLevel = levelNum + 1;
          if (nextLevel <= activeLevels.length) {
            fetchChildEntities(currentValue, nextLevel);
          }
        }
      }
    });
    prevWatchedValuesRef.current = watchedValues;
  }, [watchedValues, activeLevels, setValue, fetchChildEntities]);

  const onAddSubmit = async (data: Record<string, string>) => {
    if (!userId) {
      toastApi.error("User ID is missing. Cannot create mapping.");
      return;
    }
    const entity_mapping = Object.entries(data).reduce<
      { level_hierarchy_id: number; entity_id: string }[]
    >((acc, [key, value]) => {
      if (key.startsWith("level") && value) {
        const levelNum = parseInt(key.replace("level", ""), 10);
        acc.push({
          level_hierarchy_id: levelNum,
          entity_id: value,
        });
      }
      return acc;
    }, []);
    if (entity_mapping.length === 0) {
      toastApi.error("Please select at least one entity to map.");
      return;
    }
    const payload = {
      user_id: userId,
      entity_mapping: entity_mapping,
    };
    try {
      await addEntity(payload).unwrap();
      toastApi.success("User entity mapping created successfully!");
      reset();
    } catch (err: any) {
      handleError(err);
    }
  };

  const handleDeleteClick = (id: string) => {
    setMappingToDeleteId(id);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!mappingToDeleteId) return;
    try {
      await deleteMapping({ id: mappingToDeleteId }).unwrap();
      toastApi.success("Mapping deleted successfully.");
      setIsConfirmModalOpen(false);
      setMappingToDeleteId(null);
    } catch (err: any) {
      handleError(err);
    }
  };

  const columns = useMemo(() => userEntityColumns(handleDeleteClick), []);

  return (
    <>
      <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-30 z-50">
        <Card className="relative w-[98%] h-[98%] bg-white shadow-lg rounded-2xl flex flex-col overflow-hidden">
          <div className="p-4 py-[10px] flex justify-between items-center shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="text-slate-600"
              onClick={() => navigate(-1)}
            >
              <X size={18} />
            </Button>
          </div>
          <div className="flex justify-between items-center border-t border-b px-6 py-2">
            <Paragraph>User Entity Mapping</Paragraph>
            <div className="flex justify-end gap-2">
              <CancelButton onClick={() => navigate(-1)}>Cancel</CancelButton>
              <SubmitButton
                onClick={handleSubmit(onAddSubmit)}
                disabled={isAddingUser}
              >
                {isAddingUser ? "Please Wait..." : "Save"}
              </SubmitButton>
            </div>
          </div>
          <CardContent className="mt-4 overflow-y-auto max-h-[calc(98vh-150px)]">
            <div className={`lg:max-w-[75%] py-6 px-4 md:px-6 lg:px-8 mx-auto`}>
              <div className="space-y-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-semibold">
                    User Entity Mapping
                  </h1>
                  {isUserLoading ? (
                    <div className="space-y-2 mt-2">
                      <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  ) : (
                    user && (
                      <SmallText className="mt-1 mb-4" variant="muted">
                        (
                        <span className="capitalize">
                          {`${user.first_name} ${user.middle_name || ""} ${
                            user.last_name
                          }`.trim()}
                        </span>{" "}
                        / {user.email_id})
                      </SmallText>
                    )
                  )}
                  <AlertMessage variant="primary" className="mt-2">
                    Use this form to map users to specific entities. Existing
                    mappings are shown below.
                  </AlertMessage>
                </div>
                <form
                  className="space-y-4 "
                  onSubmit={handleSubmit(onAddSubmit)}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeLevels.map((level, index) => {
                      const levelNum = level.level_hierarchy;
                      const fieldName = `level${levelNum}`;
                      const parentLevelNum = levelNum - 1;
                      const parentFieldName = `level${parentLevelNum}`;
                      const isParentSelected =
                        levelNum === 1 ||
                        Boolean(watchedValues[parentFieldName]);
                      const isDisabled = !isParentSelected;
                      const isLoadingOptions =
                        levelNum === 1
                          ? level1Query.isLoading
                          : loadingChild[levelNum];
                      const options = getEntitiesOptions(levelNum);
                      return (
                        <div key={level.id || `level-${levelNum}`}>
                          <Label htmlFor={fieldName}>
                            {level.name}
                            <span className="text-red-500 ml-1">*</span>
                          </Label>
                          <SearchableSelect
                            value={watchedValues[fieldName] || ""}
                            onValueChange={(value) => {
                              setValue(fieldName, value as string, {
                                shouldDirty: true,
                              });
                            }}
                            placeholder={
                              isDisabled
                                ? `First select ${
                                    activeLevels[index - 1]?.name || "parent"
                                  }`
                                : `Select ${level.name}`
                            }
                            options={options}
                            disabled={isDisabled}
                            multi={false}
                            search={true}
                          />
                          {isLoadingOptions && (
                            <p className="text-xs text-gray-500">
                              Loading options...
                            </p>
                          )}
                          {!isDisabled &&
                            !isLoadingOptions &&
                            options.length === 0 &&
                            isParentSelected &&
                            watchedValues[parentFieldName] && (
                              <p className="text-xs text-red-500">
                                No options available for this selection.
                              </p>
                            )}
                        </div>
                      );
                    })}
                  </div>
                </form>
                <div className="mt-8 border-t pt-4 h-[40vh]">
                  <H4>Current Mappings</H4>
                  <DataTable
                    data={entityData}
                    isLoading={isLoadingMappings}
                    columnConfig={{
                      columns,
                      showColumnVisibilityToggle: false,
                    }}
                    paginationConfig={{
                      pagination,
                      onPaginationChange: setPagination,
                      pageCount,
                      totalRecords,
                    }}
                    visibilityConfig={{
                      hideTopbar: true,
                    }}
                    sortingConfig={{ manualSorting: false }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <ConfirmationModal
        open={isConfirmModalOpen}
        onOpenChange={setIsConfirmModalOpen}
        title="Confirm Deletion"
        description="Are you sure you want to delete this entity mapping? This action cannot be undone."
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsConfirmModalOpen(false)}
        isConfirming={isDeletingMapping}
      />
    </>
  );
};

export default UserEntityMapping;
