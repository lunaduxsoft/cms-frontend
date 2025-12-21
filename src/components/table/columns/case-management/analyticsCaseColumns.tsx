import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import columnIcons from "@/utils/columns-icons";
import { Badge } from "@/components/ui/badge";
import { formatDateTimeToLocal } from "@/utils/shared.utils";
import { truncateString } from "@/utils/string.utils";
import StatusBadge from "@/components/ui/custom/status-badge";

export type CaseApiResponse = {
  id?: any;
  case_id: string;
  product_type: {
    id: string;
    name: string;
  };
  created_at: string;
  updated_at: string;
  case_status: null | { id: string; name: string };
  fraud_nature: null | { id: string; name: string };
  incident_categorization: null | { id: string; name: string };
  is_active: boolean;
  entity_hierarchy_mapping?: {
    level_hierarchy: { name: string };
    entity: { name: string };
  }[];
  case_assignment?: {
    id: string;
    assigned_user: {
      first_name: string;
      middle_name: string | null;
      last_name: string;
    };
    assigned_group: {
      name: string;
    };
  }[];
  created: {
    first_name: string;
    middle_name: string | null;
    last_name: string;
  };
  [key: string]: any;
};

export const analyticsManagementColumns = (
  dynamicHierarchyLevels: string[] = []
): ColumnDef<CaseApiResponse>[] => {
  const baseColumns: ColumnDef<CaseApiResponse>[] = [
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
        return <span className="text-primary"> {caseId || "-"}</span>;
      },
      size: 120,
      enableSorting: true,
    },
    {
      id: "product",
      accessorFn: (row) => row.product_type?.name || "",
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
        return <div title={product}>{product || "-"}</div>;
      },
      size: 120,
      enableSorting: true,
    },
    {
      id: "department",
      accessorFn: (row) => row.case_assignment?.[0]?.assigned_group?.name || "",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["department"] ?? null}
            <span>Department</span>
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const groupName =
          row.original?.case_assignment?.[0]?.assigned_group?.name;
        return <div>{groupName || "-"}</div>;
      },
      size: 150,
      minSize: 120,
      enableSorting: true,
    },
    {
      id: "assigned_user",
      accessorFn: (row) => {
        const user = row.case_assignment?.[0]?.assigned_user;
        return user ? `${user.first_name} ${user.last_name}`.trim() : "";
      },
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="p-0 hover:bg-transparent font-normal"
        >
          <div className="flex items-center gap-1">
            {columnIcons["assigned_user"] ?? null}
            <span>Assigned User</span>
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const assigned_user = row.original?.case_assignment?.[0]?.assigned_user;
        if (!assigned_user) return <div>-</div>;

        const { first_name, middle_name, last_name } = assigned_user;
        const userName = `${first_name} ${middle_name ?? ""} ${last_name}`
          .replace(/\s+/g, " ")
          .trim();

        return <div>{userName}</div>;
      },

      size: 180,
      minSize: 120,
      enableSorting: true,
    },
  ];

  const dynamicHierarchyColumns: ColumnDef<CaseApiResponse>[] =
    dynamicHierarchyLevels.map((levelName) => ({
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
      cell: ({ row }) => {
        const entityName = row.getValue(`hierarchy_${levelName.toLowerCase()}`);
        return entityName ? <span>{entityName as string}</span> : null;
      },
      size: 150,
      minSize: 100,
      enableSorting: true,
    }));

  const finalColumns: ColumnDef<CaseApiResponse>[] = [
    ...baseColumns,
    ...dynamicHierarchyColumns,
    {
      id: "incident_categorization",
      accessorFn: (row) =>
        row.incident_categorization?.name || row.fraud_nature?.name || "",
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
      cell: ({ row }) => {
        const incidentCategorization =
          row.original.incident_categorization?.name ||
          row.original.fraud_nature?.name;
        return incidentCategorization ? (
          <Badge variant="outline">{incidentCategorization}</Badge>
        ) : (
          "-"
        );
      },
      size: 220,
      enableSorting: true,
    },
    {
      id: "case_status",
      accessorFn: (row) => row.case_status?.name || "",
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
      cell: ({ row }) => {
        const caseStatus = row.original.case_status?.name;
        const displayedCaseStatus = truncateString(caseStatus, 25);
        return caseStatus ? (
          <Badge variant="outline" className="flex justify-start items-center">
            {displayedCaseStatus}
          </Badge>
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
    },
    {
      id: "created_by",
      accessorFn: (row) => {
        const user = row.created;
        return user ? `${user.first_name} ${user.last_name}`.trim() : "";
      },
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
        const { first_name, middle_name, last_name } = user;
        const userName = [first_name, last_name, middle_name]
          .filter(Boolean)
          .join(" ");
        return <div>{userName}</div>;
      },
      size: 180,
      minSize: 120,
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
      sortingFn: "datetime",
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
      sortingFn: "datetime",
    },
  ];

  return finalColumns;
};
