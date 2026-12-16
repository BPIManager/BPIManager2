import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  [
    "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1",
    "overflow-hidden rounded-full border border-transparent px-2 py-0.5",
    "text-xs font-medium whitespace-nowrap transition-all",
    "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
    "has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
    "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
    "[&>svg]:pointer-events-none [&>svg]:size-3!",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost: "hover:bg-bpim-overlay hover:text-bpim-text",
        /** 伸びた・達成した */
        success: "bg-bpim-success/10 text-bpim-success",
        /** 下がった・失敗 */
        danger: "bg-bpim-danger/10 text-bpim-danger",
        /** 注意 */
        warning: "bg-bpim-warning/15 text-bpim-warning",
        /** 主色の札（相互フォロー等の関係） */
        accent: "bg-bpim-primary/10 text-bpim-primary",
        /** 得意・情報 */
        info: "bg-bpim-info/15 text-bpim-info",
        /** 変化なし・補足 */
        muted: "bg-bpim-overlay text-bpim-muted",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "",
        /** 曲名の横等に添える小さな札（NEW・差分） */
        sm: "h-4 rounded-sm px-1 text-2xs font-bold",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Badge({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
