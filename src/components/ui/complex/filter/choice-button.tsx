import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function FilterChoiceButton({
  selected,
  className,
  ...props
}: ComponentProps<typeof Button> & { selected: boolean }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      radius="md"
      className={cn("", selected ? "bg-bpim-primary/15" : "", className)}
      height={"auto"}
      borderSide={"all"}
      paddingX={"lg"}
      paddingY={"sm"}
      textWeight={"bold"}
      transition={"colors"}
      borderColor={!selected ? "default" : selected ? "primary" : undefined}
      foreground={!selected ? "muted" : selected ? "primary" : undefined}
      background={!selected ? "transparent" : undefined}
      hoverBackground={!selected ? "overlay-base" : undefined}
      hoverForeground={!selected ? "text" : undefined}
      {...props}
    />
  );
}
