import React, {
  useEffect,
  useMemo,
  useState,
  useCallback,
  useRef,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import SearchSelect from "@/components/ui/custom/search-select";
import { postRequest, getRequest } from "@/utils/api-functions";
import { toastApi } from "@/components/toast/ToastProvider";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { useGetEntityQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityMasterApiSlice";

interface UserSearchFilterProps {
  open: boolean;
  onClose: () => void;
  onUserSelect: (user: any) => void;
}

const UserSearchFilter: React.FC<UserSearchFilterProps> = ({
  open,
  onClose,
  onUserSelect,
}) => {
  const { data: levelsResponse, isLoading: loadingLevels } =
    useGetEntityLevelsQuery(undefined, { skip: !open });

  const activeLevels = useMemo(() => {
    return (
      levelsResponse?.data
        ?.filter((l: any) => l.is_active)
        ?.sort((a: any, b: any) => a.level_hierarchy - b.level_hierarchy) || []
    );
  }, [levelsResponse]);

  const level1Query = useGetEntityQuery("1", {
    skip: !activeLevels.some((l: any) => l.level_hierarchy === 1),
  });

  const [childEntities, setChildEntities] = useState<Record<number, any[]>>({});
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>(
    {}
  );
  const previousValues = useRef<Record<string, string>>({});

  useEffect(() => {
    if (!open) {
      setSelectedValues({});
      setChildEntities({});
      setUsers([]);
      setLoading({});
      setLoadingUsers(false);
      previousValues.current = {};
    }
  }, [open]);

  const fetchChildEntities = useCallback(
    async (parentId: string, levelNum: number) => {
      if (!parentId) return;
      try {
        setLoading((p) => ({ ...p, [levelNum]: true }));
        const res = await getRequest(`/entity/get-mapped/${parentId}`);
        setChildEntities((prev) => ({
          ...prev,
          [levelNum]: res?.data?.data?.child_entity || [],
        }));
      } catch {
        toastApi.error("Failed to load next level");
      } finally {
        setLoading((p) => ({ ...p, [levelNum]: false }));
      }
    },
    []
  );

  useEffect(() => {
    if (!activeLevels.length) return;

    activeLevels.forEach((level: any, index: number) => {
      const levelNum = level.level_hierarchy;
      if (levelNum === 1) return;

      const parent = activeLevels[index - 1];
      const parentField = `level${parent.level_hierarchy}`;

      if (selectedValues[parentField] !== previousValues.current[parentField]) {
        for (let i = index; i < activeLevels.length; i++) {
          const lvl = activeLevels[i].level_hierarchy;
          setSelectedValues((prev) => ({ ...prev, [`level${lvl}`]: "" }));
          setChildEntities((prev) => {
            const updated = { ...prev };
            delete updated[lvl];
            return updated;
          });
        }
        if (selectedValues[parentField]) {
          fetchChildEntities(selectedValues[parentField], levelNum);
        }
      }
    });

    previousValues.current = { ...selectedValues };
  }, [selectedValues, activeLevels, fetchChildEntities]);

  const getOptions = (levelNum: number) => {
    if (levelNum === 1) {
      return (
        level1Query.data?.data?.map((e: any) => ({
          id: e.id,
          name: e.name,
        })) || []
      );
    }
    return childEntities[levelNum] || [];
  };

  const [users, setUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const loadUsers = async () => {
    if (!activeLevels.length) return;

    // Build array of objects exactly as API wants
    const payload = activeLevels
      .map((level: any) => {
        const levelNum = level.level_hierarchy;
        const entityId = selectedValues[`level${levelNum}`];
        if (!entityId) return null;

        return {
          level_hierarchy_id: levelNum,
          entity_id: entityId,
        };
      })
      .filter(Boolean) as Array<{
      level_hierarchy_id: number;
      entity_id: string;
    }>;

    if (payload.length === 0) return;

    try {
      setLoadingUsers(true);

      const res = await postRequest(
        "/user-entity-mapping/mapped-users",
        payload
      );

      setUsers(res?.data?.data || []);
    } catch (err) {
      toastApi.error("Failed to load users");
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    const selectedIds = Object.values(selectedValues).filter(Boolean);
    if (selectedIds.length > 0) loadUsers();
  }, [selectedValues]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Search Entity Mapped Users</DialogTitle>
        </DialogHeader>

        <div className="px-4 space-y-4 pb-6">
          {loadingLevels ? (
            <div>Loading hierarchy...</div>
          ) : (
            <>
              {activeLevels.map((level: any) => {
                const levelNum = level.level_hierarchy;
                const field = `level${levelNum}`;
                const parentSelected =
                  levelNum === 1 || selectedValues[`level${levelNum - 1}`];
                const options = getOptions(levelNum);
                const isLoading = loading[levelNum];

                return (
                  <div key={level.id}>
                    <Label>{level.name}</Label>

                    <SearchSelect
                      value={selectedValues[field] || ""}
                      placeholder={
                        !parentSelected
                          ? "Select previous level"
                          : `Select ${level.name}`
                      }
                      disabled={!parentSelected}
                      onValueChange={(v) =>
                        setSelectedValues((p) => ({
                          ...p,
                          [field]: v as string,
                        }))
                      }
                      options={options.map((o: any) => ({
                        id: o.id,
                        name: o.name,
                      }))}
                      search
                    />

                    {isLoading && (
                      <p className="text-xs text-gray-400">Loading...</p>
                    )}
                  </div>
                );
              })}

              <div>
                <Label className="mb-1 block">Users</Label>

                <SearchSelect
                  value=""
                  placeholder={
                    loadingUsers
                      ? "Loading users..."
                      : users.length === 0
                      ? "No users available"
                      : "Select a user"
                  }
                  options={users.map((u) => ({
                    id: u.id,
                    value: u.id,
                    name: `${u.first_name} ${u.last_name} (${u.email_id})`,
                    raw: u,
                  }))}
                  onValueChange={(value) => {
                    const selectedUser = users.find((u) => u.id === value);
                    if (selectedUser) onUserSelect(selectedUser);
                    onClose();
                  }}
                  search
                />
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UserSearchFilter;
