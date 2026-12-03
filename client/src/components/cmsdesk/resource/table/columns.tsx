"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { DataTableColumnHeader } from "./data-table-column-header";
import { DataTableRowActions } from "./data-table-row-actions";
import { ResourceBriefResponseDto } from "@/types/collection";
import Link from "@/i18n/navigation";
import Thumbnail from "@/components/Thumbnail";

export const columns: ColumnDef<ResourceBriefResponseDto>[] = [
  {
    accessorKey: "thumbnail",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Hình ảnh" />
    ),
    cell: ({ row }) => {
      const thumbnail: string = row.getValue("thumbnail");
      return (
        <div className="aspect-square h-full w-96 items-center">
          <Thumbnail
            src={thumbnail || "/assets/image/not-found.webp"}
            width={384}
            height={384}
            alt="Ảnh thu nhỏ tài nguyên"
            className="h-full w-full object-contain"
          />
        </div>
      );
    },
    enableHiding: false,
    enableSorting: false,
    enableColumnFilter: false,
    maxSize: 100,
  },
  {
    accessorKey: "title",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tiêu đề" />
    ),
    cell: ({ row }) => (
      <Link
        href={`/cmsdesk/resources/${row.original.id}`}
        className="flex space-x-2 hover:underline"
      >
        <span className="max-w-[500px] truncate font-medium">
          {row.original.title}
        </span>
      </Link>
    ),
    enableHiding: false,
  },
  {
    accessorKey: "price",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Giá" />
    ),
    cell: ({ row }) => row.original.price.toLocaleString(),
  },
  {
    accessorKey: "categoryId",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Danh mục" />
    ),
    cell: ({ row }) => (
      <div className="flex w-[100px] items-center">
        <span>{row.original.category?.name || "Chưa phân loại"}</span>
      </div>
    ),
    filterFn: (row, _id, value) =>
      value.includes(row.original.category?.id || "uncategorized"),
  },
  // {
  //   accessorKey: "views",
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title="Lượt xem" />
  //   ),
  // },
  // {
  //   accessorKey: "likes",
  //   header: ({ column }) => (
  //     <DataTableColumnHeader column={column} title="Lượt thích" />
  //   ),
  // },
  {
    accessorKey: "createdAt",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Ngày tạo" />
    ),
    cell: ({ row }) => {
      const date = format(
        new Date(row.original.createdAt || Date.now()),
        "MM/dd/yyyy",
      );
      return <div className="flex w-[100px] items-center">{date}</div>;
    },
  },
  {
    accessorKey: "id",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Thao tác" />
    ),
    cell: ({ row }) => <DataTableRowActions row={row} />,
    enableHiding: false,
    enableSorting: false,
  },
];
