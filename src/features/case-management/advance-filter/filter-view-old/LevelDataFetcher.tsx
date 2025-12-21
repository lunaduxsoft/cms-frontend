import React, { useEffect, useRef, memo } from "react";
import { useGetEntityQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityMasterApiSlice";
import { EntityData } from "../types";

interface LevelDataFetcherProps {
  levelId: string;
  onDataFetched: (levelId: string, data: EntityData[]) => void;
}

const LevelDataFetcher: React.FC<LevelDataFetcherProps> = memo(
  ({ levelId, onDataFetched }) => {
    const { data } = useGetEntityQuery(levelId, {
      skip: !levelId,
    });

    const lastDataRef = useRef<any[] | undefined>(undefined);

    useEffect(() => {
      if (data?.data && data.data !== lastDataRef.current) {
        onDataFetched(levelId, data.data as any[]);
        lastDataRef.current = data.data;
      }
    }, [data, levelId, onDataFetched]);

    return null;
  }
);

export default LevelDataFetcher;
