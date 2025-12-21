import {
  UserLevelState,
  WorkflowRule,
} from "@/data/interfaces/workflow.interface";

export const formatLabel = (value: string) =>
  value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

export function deepEqual(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) {
    return true;
  }
  if (
    obj1 === null ||
    typeof obj1 !== "object" ||
    obj2 === null ||
    typeof obj2 !== "object"
  ) {
    return false;
  }

  if (Array.isArray(obj1) && Array.isArray(obj2)) {
    if (obj1.length !== obj2.length) {
      return false;
    }
    for (let i = 0; i < obj1.length; i += 1) {
      if (!deepEqual(obj1[i], obj2[i])) {
        return false;
      }
    }
    return true;
  }

  if (Array.isArray(obj1) || Array.isArray(obj2)) {
    return false;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);

  if (keys1.length !== keys2.length) {
    return false;
  }

  for (const key of keys1) {
    if (
      !Object.prototype.hasOwnProperty.call(obj2, key) ||
      !deepEqual(obj1[key], obj2[key])
    ) {
      return false;
    }
  }

  return true;
}
export const generateLabelFromEnumValue = (value: string): string => {
  if (!value) return "";
  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};
export function ruleChangeDetection(obj1: any, obj2: any): boolean {
  if (obj1 === obj2) return true;

  if (typeof obj1 !== typeof obj2) return false;

  if (typeof obj1 !== "object" || obj1 === null || obj2 === null) {
    return obj1 === obj2;
  }

  if (Array.isArray(obj1) !== Array.isArray(obj2)) return false;

  if (Array.isArray(obj1)) {
    if (obj1.length !== obj2.length) return false;
    for (let i = 0; i < obj1.length; i += 1) {
      if (!deepEqual(obj1[i], obj2[i])) return false;
    }
    return true;
  }

  const keys1 = Object.keys(obj1);
  const keys2 = Object.keys(obj2);
  if (keys1.length !== keys2.length) return false;

  for (const key of keys1) {
    if (!keys2.includes(key)) return false;
    if (!deepEqual(obj1[key], obj2[key])) return false;
  }

  return true;
}

export const generatePatternFromRules = (
  rulesToParse: WorkflowRule[]
): string => {
  if (!rulesToParse || rulesToParse.length === 0) return "";
  const patternParts = ["1"];
  rulesToParse.slice(1).forEach((rule, index) => {
    patternParts.push(rule.logical_operator || "AND");
    patternParts.push(String(index + 2));
  });
  return patternParts.join(" ");
};

// Recursively converts "", undefined, and [] → null
// Keeps keys with null values (so they get sent in payload)
export const cleanObject = (obj: any): any => {
  if (Array.isArray(obj)) {
    if (obj.length === 0) return null; // empty array → null
    return obj.map((item) => cleanObject(item));
  }

  if (obj && typeof obj === "object") {
    const cleanedEntries = Object.entries(obj).map(([key, value]) => {
      let cleanedValue = cleanObject(value);

      // Convert invalid values → null
      if (
        cleanedValue === "" ||
        cleanedValue === undefined ||
        (Array.isArray(cleanedValue) && cleanedValue.length === 0)
      ) {
        cleanedValue = null;
      }

      return [key, cleanedValue];
    });

    return Object.fromEntries(cleanedEntries);
  }

  // Convert "" and undefined → null for primitives
  if (obj === "" || obj === undefined) {
    return null;
  }

  return obj;
};

import { UserLevelCta } from "@/data/enums/workflows.enums";

export const getNextOrPreviousUser = (
  cta: UserLevelCta,
  currentUserLevel: any,
  allUserLevels: any[]
): string | null => {
  if (!currentUserLevel || !allUserLevels?.length) return null;

  const currSeq = currentUserLevel.sequence_order;

  const nextTypes = [
    UserLevelCta.SEND_FOR_APPROVAL,
    UserLevelCta.APPROVE_AND_FORWARD,
  ];
  const prevTypes = [UserLevelCta.SEND_BACK];

  if (nextTypes.includes(cta)) {
    return (
      allUserLevels.find((lvl) => lvl.sequence_order === currSeq + 1)?.id ||
      null
    );
  }

  if (prevTypes.includes(cta)) {
    return (
      allUserLevels.find((lvl) => lvl.sequence_order === currSeq - 1)?.id ||
      null
    );
  }

  return null;
};

export const preparePayloadFrom = (
  levels: UserLevelState[],
  workflow_group_id: string | null,
  availableCtas: string[],
  toastApi: any
) => {
  const finalUserLevels: any[] = [];

  for (const [index, level] of levels.entries()) {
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

  return {
    workflow_group_id,
    user_levels: finalUserLevels,
  };
};
