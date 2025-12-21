import {
  DateFilter,
  DropdownFilter,
  FilterGroup,
  FilterMetadata,
  Operator,
  TextInputFilter,
} from "../types/advance-filter.types";

const toIso = (d?: string | Date) =>
  d ? (d instanceof Date ? d.toISOString() : d) : undefined;

const dateTypeToOperatorMap: Record<string, Operator> = {
  Before: "LESS_THAN",
  After: "GREATER_THAN",
  Between: "BETWEEN",
  "Not Between": "NOT_BETWEEN",
  On: "EQUALS",
  "Not On": "NOTEQUALS",
  Today: "EQUALS",
  Tomorrow: "EQUALS",
  Yesterday: "EQUALS",
  "Tomorrow Onwards": "GREATER_THAN_OR_EQUAL",
  "Till Yesterday": "LESS_THAN_OR_EQUAL",
  "Last Month": "BETWEEN",
  "This Month": "BETWEEN",
  "Next Month": "BETWEEN",
  "Last Week": "BETWEEN",
  "This Week": "BETWEEN",
  "Next Week": "BETWEEN",
};

export function buildApiPayload(
  appliedGroups: FilterGroup[],
  metadata: FilterMetadata[],
  getDropdownOptions: (f: string) => { id: string; name: string }[]
) {
  const lookup = (key: string) => {
    return metadata.find((m) => {
      if (m.entity_levels?.some((lvl) => lvl.name === key)) return true;

      return m.api_key && m.name ? m.name === key || m.api_key === key : false;
    });
  };

  const groups = appliedGroups.map((group) => ({
    filters: Object.entries(group.filters).map(([key, value]) => {
      const meta = lookup(key);

      let column = key;
      let filter_type = "CASE";

      if (meta?.entity_levels) {
        const level = meta.entity_levels.find((l) => l.name === key);
        if (level) {
          filter_type = "ENTITY_HIERARCHY";
          column = String(level.level_hierarchy);
        }
      } else if (meta?.api_key) {
        column = meta.api_key;
      }

      let operator: Operator = "EQUALS";
      let values: string[] = [];

      if ((value as DateFilter).startDate !== undefined) {
        const df = value as DateFilter;
        operator = dateTypeToOperatorMap[df.type] ?? df.operator ?? "EQUALS";

        if (operator === "BETWEEN" || operator === "NOT_BETWEEN") {
          values = [toIso(df.startDate)!, toIso(df.endDate)!];
        } else {
          values = [toIso(df.startDate)!];
        }
      } else if ((value as DropdownFilter).values !== undefined) {
        const dv = value as DropdownFilter;
        operator = dv.type;

        const options = getDropdownOptions(key);

        values = options
          .filter((o) => dv.values.includes(o.name))
          .map((o) => o.id);
      } else if ((value as TextInputFilter).value !== undefined) {
        const tv = value as TextInputFilter;
        operator = tv.type as Operator;
        values = [tv.value];
      } else if (Array.isArray(value)) {
        operator = "IS_ANY_OF";
        values = value;
      }

      return {
        column,
        operator,
        value: values,
        filter_type,
      };
    }),
  }));

  return { filterGroups: groups };
}
