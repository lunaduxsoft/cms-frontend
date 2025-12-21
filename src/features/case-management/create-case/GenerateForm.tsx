import {
  useMemo,
  useState,
  useEffect,
  useCallback,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import SearchableSelect from "@/components/ui/custom/search-select";
import { getRequest, postRequest } from "@/utils/api-functions";
import { useGetEntityLevelsQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityLevelApiSlice";
import { useGetEntityQuery } from "@/store/workspace_settings/automation/entity-hierarchy/entityMasterApiSlice";
import { useForm } from "react-hook-form";
import { EntityHierarchyPayload } from "@/data/interfaces/create-case.interface";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAllProductTypesQuery } from "@/store/workspace_settings/customisation/productTypesSlice";
import { toastApi } from "@/components/toast/ToastProvider";
import FieldLabel from "@/components/ui/custom/field-label";

type Entity = {
  id: string;
  name: string;
  is_active?: boolean;
};

type FormValues = Record<string, string> & {
  product_type_id?: string;
};

interface GenerateFormProps {
  onRuleSelected?: (
    data: {
      rule: any | null;
      entityHierarchy: EntityHierarchyPayload[];
      productTypeId: string | undefined;
      addType?: 0 | 1;
    } | null
  ) => void;
  initialAddCaseType: 0 | 1;
}

export interface GenerateFormRef {
  triggerContinue: () => void;
}

const GenerateForm = forwardRef<GenerateFormRef, GenerateFormProps>(
  ({ onRuleSelected, initialAddCaseType }, ref) => {
    const { data: levelsResponse, isLoading: isLoadingLevels } =
      useGetEntityLevelsQuery();
    const { data: productTypesResponse } = useGetAllProductTypesQuery();
    const productTypes = productTypesResponse?.data ?? [];
    const [_isProcessing, setIsProcessing] = useState(false);
    const [childEntities, setChildEntities] = useState<
      Record<number, Entity[]>
    >({});
    const [loadingChild, setLoadingChild] = useState<Record<number, boolean>>(
      {}
    );
    const [_matchingRule, setMatchingRule] = useState<any | null>(null);

    const { setValue, watch } = useForm<FormValues>();
    const watchedValues = watch();
    const prevValuesRef = useRef<FormValues>({});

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

    const productTypeOptions = useMemo(() => {
      return productTypes.map((type) => ({
        name: type.name,
        id: type.id,
      }));
    }, [productTypes]);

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
          toastApi.error(`Failed to load options for level ${levelNumber}.`);
        } finally {
          setLoadingChild((prev) => ({ ...prev, [levelNumber]: false }));
        }
      },
      []
    );

    const checkMatchingRules = useCallback(
      async (addType: 0 | 1): Promise<any | null> => {
        const allLevelsFilled = activeLevels.every(
          (level) => watchedValues[`level${level.level_hierarchy}`]
        );
        const productTypeSelected = Boolean(watchedValues["product_type_id"]);
        const selectedEntityHierarchy: EntityHierarchyPayload[] = activeLevels
          .map((level) => ({
            level_hierarchy_id: level.level_hierarchy,
            entity_id: watchedValues[`level${level.level_hierarchy}`],
          }))
          .filter((item) => Boolean(item.entity_id));
        const productTypeIdd = watchedValues["product_type_id"];

        if (!allLevelsFilled || !productTypeSelected) {
          setMatchingRule(null);
          if (onRuleSelected) onRuleSelected(null);
          return null;
        }

        try {
          setIsProcessing(true);
          const payload = activeLevels.reduce((acc, level) => {
            const levelNum = level.level_hierarchy;
            const entityId = watchedValues[`level${levelNum}`];
            if (entityId) acc[levelNum.toString()] = entityId;
            return acc;
          }, {} as Record<string, string>);

          const productTypeId = watchedValues["product_type_id"];
          if (!productTypeId) {
            setMatchingRule(null);
            if (onRuleSelected) onRuleSelected(null);
            return null;
          }
          payload["product_type_id"] = productTypeId;
          const quickAdd = addType !== 0;
          const response = await postRequest(
            `/form-rules/resolve?isQuickAdd=${quickAdd}`,
            payload
          );

          if (response.success && response.data?.data) {
            const resData = response.data.data;
            setMatchingRule(resData);

            if (onRuleSelected) {
              onRuleSelected({
                rule: resData,
                entityHierarchy: selectedEntityHierarchy,
                productTypeId: productTypeIdd,
                addType,
              });
            }

            return resData;
          }

          setMatchingRule(null);
          if (onRuleSelected) onRuleSelected(null);

          const message =
            response.data?.message ||
            response.error?.response?.data?.message ||
            "No matching rules found or an error occurred.";

          toastApi.warning(message);
          return null;
        } catch (error: any) {
          toastApi.error("Something Went Wrong");
          setMatchingRule(null);
          if (onRuleSelected) onRuleSelected(null);
          return null;
        } finally {
          setIsProcessing(false);
        }
      },
      [watchedValues, activeLevels, onRuleSelected]
    );

    useImperativeHandle(ref, () => ({
      triggerContinue: () => {
        const allLevelsFilled =
          activeLevels.length > 0 &&
          activeLevels.every((level) =>
            Boolean(watchedValues[`level${level.level_hierarchy}`])
          );
        const productTypeSelected = Boolean(watchedValues["product_type_id"]);

        if (!allLevelsFilled || !productTypeSelected) {
          toastApi.error(
            "Please select all levels and a product type before continuing."
          );
          setMatchingRule(null);
          if (onRuleSelected) {
            onRuleSelected(null);
          }
          return;
        }
        checkMatchingRules(initialAddCaseType);
      },
    }));

    const getEntitiesOptions = useCallback(
      (levelNum: number): Entity[] => {
        if (levelNum === 1) {
          return (
            level1Query.data?.data
              ?.filter((entity) => entity?.is_active !== false)
              .map((entity: Entity) => ({
                name: entity.name,
                id: entity.id,
              })) || []
          );
        }
        return (
          (childEntities[levelNum] || [])
            .filter((entity) => entity?.is_active !== false)
            .map((entity) => ({
              name: entity.name,
              id: entity.id,
            })) || []
        );
      },
      [level1Query.data, childEntities]
    );

    useEffect(() => {
      if (!activeLevels.length) return;

      const currentValues = { ...watchedValues };
      const prevValues = prevValuesRef.current;

      activeLevels.forEach((level, index) => {
        const levelNum = level.level_hierarchy;

        if (levelNum === 1) return;

        const parentLevel = activeLevels[index - 1];
        const parentFieldName = `level${parentLevel.level_hierarchy}`;

        if (currentValues[parentFieldName] !== prevValues[parentFieldName]) {
          for (let i = index; i < activeLevels.length; i += 1) {
            const childLevelData = activeLevels[i];
            const childFieldName = `level${childLevelData.level_hierarchy}`;

            if (currentValues[childFieldName]) {
              setValue(childFieldName, "");
            }

            if (childLevelData.level_hierarchy > 0) {
              setChildEntities((prev) => {
                const newState = { ...prev };
                delete newState[childLevelData.level_hierarchy];
                return newState;
              });
            }
          }

          if (currentValues[parentFieldName]) {
            fetchChildEntities(currentValues[parentFieldName], levelNum);
          }
        }
      });

      prevValuesRef.current = { ...currentValues };
    }, [watchedValues, activeLevels, setValue, fetchChildEntities]);

    if (isLoadingLevels) {
      return (
        <div className="space-y-6">
          {[1, 2, 3].map((_, idx) => (
            <div key={idx} className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
        </div>
      );
    }

    const productTypeFieldName = "product_type_id";
    const currentProductType = watchedValues[productTypeFieldName] || "";
    const displayProductType = productTypeOptions.find(
      (opt) => opt.id === currentProductType
    )
      ? currentProductType
      : "";

    return (
      <div className="space-y-4">
        <form className="space-y-4">
          {activeLevels.map((level) => {
            const levelNum = level.level_hierarchy;
            const fieldName = `level${levelNum}`;
            const parentLevelNum = levelNum - 1;
            const parentFieldName = `level${parentLevelNum}`;

            const isParentSelected =
              levelNum === 1 || Boolean(watchedValues[parentFieldName]);
            const isDisabled = levelNum > 1 && !isParentSelected;
            const isLoadingOptions =
              levelNum === 1 ? level1Query.isLoading : loadingChild[levelNum];

            const options = getEntitiesOptions(levelNum);
            const currentValue = watchedValues[fieldName] || "";
            const displayValue = options.find((opt) => opt.id === currentValue)
              ? currentValue
              : "";

            return (
              <div key={level.id || `level-${levelNum}`}>
                <FieldLabel htmlFor={fieldName} showStar>
                  {level.name}
                </FieldLabel>
                <SearchableSelect
                  value={displayValue}
                  onValueChange={(value) => {
                    setValue(fieldName, value as string);
                  }}
                  placeholder={
                    isDisabled
                      ? `First select ${
                          activeLevels.find(
                            (l) => l.level_hierarchy === parentLevelNum
                          )?.name || "parent"
                        }`
                      : `Select ${level.name}`
                  }
                  options={options}
                  multi={false}
                  search={true}
                />
                {isLoadingOptions && (
                  <p className="text-xs text-gray-500">Loading options...</p>
                )}
                {!isDisabled &&
                  !isLoadingOptions &&
                  options.length === 0 &&
                  isParentSelected && (
                    <p className="text-xs text-red-500">
                      No options available for this selection.
                    </p>
                  )}
              </div>
            );
          })}
          <div>
            <FieldLabel htmlFor={productTypeFieldName} showStar>
              Product Type
            </FieldLabel>
            <SearchableSelect
              value={displayProductType}
              onValueChange={(value) => {
                setValue(productTypeFieldName, value as string);
              }}
              placeholder="Select Product Type"
              options={productTypeOptions}
              multi={false}
              search={true}
            />
            {productTypes.length === 0 && (
              <p className="text-xs text-gray-500">Loading product types...</p>
            )}
          </div>
        </form>
      </div>
    );
  }
);

export default GenerateForm;
