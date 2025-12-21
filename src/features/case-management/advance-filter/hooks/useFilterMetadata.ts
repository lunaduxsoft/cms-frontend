import { useMemo } from "react";
import { useGetFilterMetadataQuery } from "@/store/case-management/filters/filtersSlice";
import {
  getOptionDisplayName,
  transformFieldNameToKey,
} from "../utils/filterMetadata";
import { FilterMetadata } from "../types/advance-filter.types";

export function useFilterMetadata() {
  const { data, isLoading } = useGetFilterMetadataQuery();

  const metadata: FilterMetadata[] = useMemo(() => data?.data ?? [], [data]);

  const getDropdownOptions = (key: string) => {
    const meta = metadata.find((m) => {
      if (m.entity_levels?.some((lvl) => lvl.name === key)) return true;

      return transformFieldNameToKey(m.name) === key;
    });

    if (!meta) return [];

    if (meta.entity_levels) {
      const level = meta.entity_levels.find((l) => l.name === key);
      return level?.values?.map((v) => ({ id: v.id, name: v.name })) ?? [];
    }

    return (
      meta.values?.map((v) => ({
        id: v.id,
        name: getOptionDisplayName(v, meta),
      })) ?? []
    );
  };

  return {
    metadata,
    isLoading,
    getDropdownOptions,
    transformFieldNameToKey,
  };
}
