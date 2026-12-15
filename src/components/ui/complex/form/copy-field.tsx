import type { ReactNode } from "react";
import { Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Inline } from "@/components/ui/complex/layout/layout";
import { cn } from "@/lib/utils";

export default function CopyField({
  label,
  value,
  placeholder,
  copy,
  children,
  className,
}: {
  label: string;
  value: string;
  placeholder?: string;
  copy?: { label: string; onClick: () => void };
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Inline gap="none" align="center" fullWidth className={className}>
      <Input
        aria-label={label}
        value={value}
        placeholder={placeholder}
        readOnly
        className={cn("h-9 flex-1 border-bpim-border bg-bpim-bg/40 font-mono", (copy || children) && "rounded-r-none")}
      />
      {copy && (
        <Button
          type="button"
          variant="secondary"
          size="lg"
          shape="joinedLeft"
          className={children ? "rounded-none" : undefined}
          aria-label={copy.label}
          onClick={copy.onClick}
        >
          <Copy aria-hidden className="size-3.5" />
        </Button>
      )}
      {children}
    </Inline>
  );
}
