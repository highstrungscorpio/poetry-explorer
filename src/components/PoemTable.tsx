import {
    ColumnDef,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    getPaginationRowModel, // 💡 Required for pagination
    SortingState,
    useReactTable,
} from "@tanstack/react-table";
import { useState } from "react";
import "../css/PoemTable.css";

// Exporting the interface for use in PoetryExplorer
export interface Poem {
    title: string;
    author: string;
    firstLine: string;
    lines?: string[];
}

interface Props {
    data: Poem[];
    onSelectPoem: (poem: Poem) => void;
}

export default function PoemTable({ data, onSelectPoem }: Props) {
    const [sorting, setSorting] = useState<SortingState>([]);

    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 20,
    });

    const columns: ColumnDef<Poem>[] = [
        { accessorKey: "author", header: "Author" },
        { accessorKey: "title", header: "Title" },
        {
            accessorKey: "firstLine",
            header: "First Line",
            // Apply a custom cell render to add the truncation class
            cell: ({ getValue }) => (
                <span className="truncate-text">
                {getValue() as string}
            </span>
            ),
        },
    ];

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            pagination, // 💡 Pass the pagination state
        },
        onSortingChange: setSorting,
        onPaginationChange: setPagination,

        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(), // 💡 Enable pagination features
    });

    // Destructure current pagination values from table state for display
    const { pageIndex: currentPageIndex } = table.getState().pagination;
    const pageCount = table.getPageCount();

    return (
        <>
            <table className="poem-table">
                <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                            <th
                                key={header.id}
                                className="sortable"
                                onClick={header.column.getToggleSortingHandler()}
                            >
                                {flexRender(
                                    header.column.columnDef.header,
                                    header.getContext()
                                )}
                                {{
                                    asc: " ▲",
                                    desc: " ▼",
                                }[header.column.getIsSorted() as string] ?? null}
                            </th>
                        ))}
                    </tr>
                ))}
                </thead>

                <tbody>
                {/* Use the built-in paginated rows */}
                {table.getRowModel().rows.map((row) => (
                    <tr
                        key={row.id}
                        className="clickable-row"
                        onClick={() => onSelectPoem(row.original)} >
                        {row.getVisibleCells().map((cell) => (
                            <td key={cell.id}>
                                {flexRender(
                                    cell.column.columnDef.cell ??
                                    cell.getContext,
                                    cell.getContext()
                                )}
                            </td>
                        ))}
                    </tr>
                ))}
                </tbody>
            </table>

            {/* Pagination */}
            <div className="pagination">
                <button
                    disabled={!table.getCanPreviousPage()}
                    onClick={() => table.previousPage()}>
                    Previous
                </button>

                <span>
                    Page {currentPageIndex + 1} of {pageCount}
                </span>

                <button
                    disabled={!table.getCanNextPage()}
                    onClick={() => table.nextPage()}>
                    Next
                </button>
            </div>
        </>
    );
}