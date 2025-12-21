import React from "react";
import { MdArrowDropDown } from "react-icons/md";
import { IoMdArrowDropright } from "react-icons/io";
import { Skeleton } from "@/components/ui/skeleton";
import EntityMappingHeader from "./EntityMappingHeader";
import { EntityMappingColumnProps } from "../../types/entity-hierarchy.types";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";

const EntityMappingColumn: React.FC<EntityMappingColumnProps> = ({
  level,
  levelName,
  entities,
  selectedEntityId,
  isLoading,
  canWrite,
  previousSelectedName,
  previousLevelName,
  showAddButton,
  onSelectEntity,
  onAddMapping,
  parentId,
}) => {
  const renderListItem = (item: any, isSelected: boolean) => (
    <div
      key={item.id}
      onClick={() => item.active !== false && onSelectEntity(level, item.id)}
      className={`py-2 px-4 text-sm rounded mx-2.5 my-0.5
        transition-colors duration-200 ease-in-out
        ${
          item.active !== false
            ? "cursor-pointer hover:bg-gray-100"
            : "cursor-not-allowed"
        }
        ${
          isSelected
            ? "bg-[#F0F4FB] text-primary font-medium rounded-r-full"
            : ""
        }
      `}
    >
      <div className="flex gap-2 items-center">
        {isSelected ? <IoMdArrowDropright /> : <MdArrowDropDown />}
        <SmallText
          variant={`${isSelected ? "primary" : "default"}`}
          className={`flex-grow ml-1`}
        >
          {item.name}
        </SmallText>
      </div>
      {item.active === false && (
        <ExtraSmallText variant="error" className="block ml-[26px]">
          Inactive
        </ExtraSmallText>
      )}
    </div>
  );

  return (
    <div className="w-[300px] flex-shrink-0 border-x last:border-l-0 border-gray-200 flex flex-col">
      <EntityMappingHeader
        level={level}
        title={levelName}
        selectedItemName={previousSelectedName}
        selectedItemType={
          previousLevelName ? `Selected ${previousLevelName}` : null
        }
        showAddButton={showAddButton}
        canWrite={canWrite}
        parentId={parentId}
        onAddMapping={onAddMapping}
      />

      <div className="py-2.5 overflow-y-auto h-[400px] px-4 space-y-2">
        {isLoading ? (
          Array.from({ length: 5 }, (_, idx) => (
            <Skeleton key={idx} className="h-5 w-full" />
          ))
        ) : entities.length > 0 ? (
          entities.map((entity: any) =>
            renderListItem(entity, entity.id === selectedEntityId)
          )
        ) : (
          <div className="p-4 text-center text-gray-500 text-sm">
            {level === 1
              ? `No ${levelName} entities found`
              : `No ${levelName} entities mapped to selected ${previousLevelName}`}
          </div>
        )}
      </div>
    </div>
  );
};

export default EntityMappingColumn;
