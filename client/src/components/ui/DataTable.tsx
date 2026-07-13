import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table"; // Adjust path to your shadcn table components

export interface ColumnDef<T> {
  key: string;
  header: string;
  render?: (item: T, index: number) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  startIndex?: number; // Used to keep continuous numbering across pages
}

export function DataTable<T extends Record<string, any>>({
  data,
  columns,
  startIndex = 0,
}: DataTableProps<T>) {
  return (
    <div className="rounded-lg border border-border/50 min-h-[55vh] overflow-hidden bg-background shadow-sm">
      <Table>
        <TableHeader className="bg-muted/10">
          <TableRow className="hover:bg-transparent  border-b-border/50">
            {columns.map((col) => (
              <TableHead
                key={col.key}
                className={`py-3 px-4 text-xs border-r-2 border-b  font-semibold uppercase tracking-wider text-muted-foreground ${col.className || "text-left"}`}
              >
                {col.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((item, rowIndex) => (
              <TableRow
                key={rowIndex}
                className="group hover:bg-muted/10 transition-colors duration-200"
              >
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    className={`py-4 px-4  border-r-2 border-b-2 align-middle ${col.className || "text-left"}`}
                  >
                    {col.render
                      ? col.render(item, startIndex + rowIndex)
                      : item[col.key as keyof T] as React.ReactNode}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-32 text-center text-muted-foreground"
              >
                <div className="flex flex-col items-center justify-center space-y-1">
                  <span className="text-base font-medium text-foreground/70">
                    No results found
                  </span>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}