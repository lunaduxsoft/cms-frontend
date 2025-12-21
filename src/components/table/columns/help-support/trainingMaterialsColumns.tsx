import { ColumnDef } from "@tanstack/react-table";

export const trainingMaterialsColumns = (): ColumnDef<any>[] => [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => <div className="text-primary">{row.original.name}</div>,
    size: 300,
  },
  {
    accessorKey: "description",
    header: "Description",
    cell: ({ row }) => <div>{row.original.description}</div>,
    size: 300,
  },
  {
    accessorKey: "training_documents",
    header: "Documents",
    cell: ({ row }) => {
      const docs = row.original.training_documents || [];
      const count = docs.length;

      return (
        <div>
          {count === 0
            ? "No documents"
            : `${count} document${count > 1 ? "s" : ""}`}
        </div>
      );
    },
    size: 150,
  },
];
