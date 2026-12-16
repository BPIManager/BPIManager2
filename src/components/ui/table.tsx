import * as React from "react";

import { cn } from "@/lib/utils";

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-xs", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({
  className,
  sticky = false,
  ...props
}: React.ComponentProps<"thead"> & {
  /** スクロールしても見出しを上に留める */
  sticky?: boolean;
}) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "[&_tr]:border-b [&_tr]:border-bpim-border [&_tr]:hover:bg-transparent",
        sticky && "sticky top-0 z-10 bg-bpim-surface",
        className,
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t border-bpim-border bg-bpim-overlay/50 font-bold [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

const ROW_KIND = {
  default: "",
  /** 押して開ける行（開いているときは aria-expanded で沈める） */
  expandable: "cursor-pointer aria-expanded:bg-bpim-bg/40",
  /** 開いた行の下に出す詳しい中身の行。触れても色を変えない */
  detail: "bg-bpim-bg/40 hover:bg-bpim-bg/40",
} as const;

function TableRow({
  className,
  kind = "default",
  ...props
}: React.ComponentProps<"tr"> & { kind?: keyof typeof ROW_KIND }) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-bpim-border transition-colors outline-none hover:bg-bpim-overlay/50 focus-visible:bg-bpim-overlay data-[state=selected]:bg-bpim-overlay",
        ROW_KIND[kind],
        className,
      )}
      {...props}
    />
  );
}

/** 自分の値の列。左に主色の線を引いて他の列と分ける */
const MINE = "border-l border-bpim-primary/30 text-center";

// 横にスクロールしても左端の列を留める
const STICKY_START =
  "sticky left-0 bg-bpim-bg shadow-[2px_0_5px_rgba(0,0,0,0.3)]";

function TableHead({
  className,
  sticky = false,
  sortable = false,
  mine = false,
  ...props
}: React.ComponentProps<"th"> & {
  /** 左端の列を留める */
  sticky?: boolean;
  /** 押すと並べ替える見出し */
  sortable?: boolean;
  /** 自分の値の列 */
  mine?: boolean;
}) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-9 px-2 text-left align-middle text-2xs font-bold whitespace-nowrap text-bpim-muted [&:has([role=checkbox])]:pr-0",
        sticky && cn(STICKY_START, "z-30"),
        sortable && "cursor-pointer transition-colors hover:text-bpim-text",
        mine && cn(MINE, "bg-bpim-primary/5 text-bpim-primary"),
        className,
      )}
      {...props}
    />
  );
}

function TableCell({
  className,
  sticky = false,
  mine = false,
  ...props
}: React.ComponentProps<"td"> & {
  /** 左端の列を留める */
  sticky?: boolean;
  /** 自分の値の列 */
  mine?: boolean;
}) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        sticky && cn(STICKY_START, "z-10"),
        mine && MINE,
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-xs text-bpim-muted", className)}
      {...props}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
