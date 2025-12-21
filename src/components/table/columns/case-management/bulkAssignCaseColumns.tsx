import { ColumnDef } from "@tanstack/react-table";
import { parseISO } from "date-fns";
import { Button } from "@/components/ui/button";
import columnIcons from "@/utils/columns-icons";
import { Badge } from "@/components/ui/badge";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import StatusBadge from "@/components/ui/custom/status-badge";
import { truncateString } from "@/utils/string.utils";
import { CaseData } from "@/features/case-management/case-list/types/case-list.types";
import { Checkbox } from "@/components/ui/checkbox";

export const getHierarchyLevelsFromData = (rows: CaseData[] = []): string[] => {
  const seen = new Set<string>();
  const levels: string[] = [];

  rows.forEach((row) => {
    row.entity_hierarchy_mapping?.forEach((mapping) => {
      const name = mapping.level_hierarchy?.name;
      if (typeof name === "string" && name.trim() !== "" && !seen.has(name)) {
        seen.add(name);
        levels.push(name);
      }
    });
  });

  return levels;
};

export const bulkAssignCaseColumns = (
  dynamicHierarchyLevels: string[],
  selectedIds: string[],
  toggleSelect: (id: string) => void,
  toggleSelectAll: (allIds: string[]) => void
): ColumnDef<CaseData>[] => {
  const baseColumns: ColumnDef<CaseData>[] = [
    {
      id: "select",
      header: ({ table }) => {
        const allIds = table.getRowModel().rows.map((r) => r.original.id);

        const isAllSelected =
          allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));
        const isSomeSelected =
          !isAllSelected && allIds.some((id) => selectedIds.includes(id));

        return (
          <Checkbox
            checked={isAllSelected}
            onCheckedChange={() => toggleSelectAll(allIds)}
            ref={(el) => {
              if (el) {
                (el as any).indeterminate = isSomeSelected;
              }
            }}
          />
        );
      },

      cell: ({ row }) => {
        const id = row.original.id;
        return (
          <Checkbox
            checked={selectedIds.includes(id)}
            onCheckedChange={() => toggleSelect(id)}
            onClick={(e) => e.stopPropagation()}
          />
        );
      },
      enableSorting: false,
      size: 40,
    },
    {
      accessorKey: "case_id",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["case_id"] ?? null}
            <span>Case ID</span>
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const caseId = row.getValue("case_id") as string;
        return <span className="text-primary">{caseId || "-"}</span>;
      },
      size: 120,
      enableSorting: true,
    },
    {
      id: "product",
      accessorFn: (row) => row.product_type?.name,
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["product"] ?? null}
            <span>Product</span>
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const product = row.getValue("product") as string;
        return (
          <div title={product} className="cursor-pointer">
            {product || "-"}
          </div>
        );
      },
      size: 150,
      enableSorting: true,
    },
  ];

  const dynamicHierarchyColumns: ColumnDef<CaseData>[] = (
    dynamicHierarchyLevels ?? []
  )
    .filter(
      (levelName): levelName is string =>
        typeof levelName === "string" && levelName.length > 0
    )
    .map((levelName) => ({
      id: `hierarchy_${levelName.toLowerCase()}`,
      accessorFn: (row) => {
        const entityData = row.entity_hierarchy_mapping?.find(
          (mapping) =>
            mapping.level_hierarchy?.name?.toLowerCase() ===
            levelName.toLowerCase()
        );
        return entityData?.entity?.name || "";
      },
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons[levelName.toLowerCase()] ?? null}
            <span>{levelName}</span>
          </div>
        </Button>
      ),
      cell: ({ getValue }) => {
        const entityName = getValue() as string;
        return entityName ? <span>{entityName}</span> : "-";
      },
      size: 150,
      minSize: 100,
      enableSorting: true,
      sortingFn: "alphanumeric",
    }));

  const finalColumns: ColumnDef<CaseData>[] = [
    ...baseColumns,
    ...dynamicHierarchyColumns,
    {
      id: "incident_categorization",
      accessorFn: (row) => row.fraud_nature?.name,
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["fraud_nature"] ?? null}
            <span>Incident Categorization</span>
          </div>
        </Button>
      ),
      cell: ({ getValue }) => {
        const fraudNature = getValue() as string;
        return fraudNature ? (
          <Badge variant="outline">{fraudNature}</Badge>
        ) : (
          "-"
        );
      },
      size: 220,
      enableSorting: true,
    },
    {
      id: "case_status",
      accessorFn: (row) => row.case_status?.name,
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["case_status"] ?? null}
            <span>Case Stage</span>
          </div>
        </Button>
      ),
      cell: ({ getValue }) => {
        const caseStatus = getValue() as string;
        const displayedCaseStatus = truncateString(caseStatus, 25);
        return caseStatus ? (
          <StatusBadge
            status={displayedCaseStatus}
            className="flex justify-start items-center"
          />
        ) : (
          "-"
        );
      },
      size: 205,
      enableSorting: true,
    },
    {
      accessorKey: "is_active",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["is_active"] ?? null}
            <span>Incident Status</span>
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const isActive = row.getValue("is_active") as boolean;
        return <StatusBadge status={isActive ? "pending" : "closed"} />;
      },
      size: 150,
      minSize: 100,
      enableSorting: true,
      sortingFn: (rowA, rowB, columnId) => {
        const valA = rowA.getValue(columnId) ? 1 : 0;
        const valB = rowB.getValue(columnId) ? 1 : 0;
        return valA - valB;
      },
    },
    {
      accessorKey: "created",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["created_by"] ?? null}
            <span>Created By</span>
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const { created: user } = row.original;

        const userName = user
          ? [user.first_name, user.middle_name, user.last_name]
              .filter(Boolean)
              .join(" ")
          : "-";

        return <div>{userName}</div>;
      },
      size: 180,
      minSize: 120,
      sortingFn: (rowA, rowB) => {
        const userA = rowA.original.created;
        const userB = rowB.original.created;

        const nameA = userA ? `${userA.first_name} ${userA.last_name}` : "";
        const nameB = userB ? `${userB.first_name} ${userB.last_name}` : "";

        return nameA.localeCompare(nameB);
      },
      enableSorting: true,
    },
    {
      accessorKey: "created_at",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["created_at"] ?? null}
            <span>Created At</span>
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const createdAt = row.getValue("created_at") as string;
        const formattedDate = createdAt ? formatDateTimeToLocal(createdAt) : "";
        return <div>{formattedDate}</div>;
      },
      size: 200,
      minSize: 150,
      enableSorting: true,
      sortingFn: (rowA, rowB, columnId) => {
        const dateA = rowA.getValue(columnId)
          ? parseISO(rowA.getValue(columnId) as string).getTime()
          : 0;
        const dateB = rowB.getValue(columnId)
          ? parseISO(rowB.getValue(columnId) as string).getTime()
          : 0;
        return dateA - dateB;
      },
    },
    {
      accessorKey: "updated_at",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["updated_at"] ?? null}
            <span>Updated At</span>
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const updatedAt = row.getValue("updated_at") as string;
        const formattedDate = updatedAt ? formatDateTimeToLocal(updatedAt) : "";
        return <div>{formattedDate}</div>;
      },
      size: 200,
      minSize: 150,
      enableSorting: true,
      sortingFn: (rowA, rowB, columnId) => {
        const dateA = rowA.getValue(columnId)
          ? parseISO(rowA.getValue(columnId) as string).getTime()
          : 0;
        const dateB = rowB.getValue(columnId)
          ? parseISO(rowB.getValue(columnId) as string).getTime()
          : 0;
        return dateA - dateB;
      },
    },
  ];

  return finalColumns;
};
