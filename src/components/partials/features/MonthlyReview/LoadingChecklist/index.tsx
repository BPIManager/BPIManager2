"use client";

import { Check, Loader2, X } from "lucide-react";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

export type LoadingChecklistItemStatus = "loading" | "done" | "error";

export interface LoadingChecklistItem {
  key: string;
  label: string;
  status: LoadingChecklistItemStatus;
}

interface Props {
  items: LoadingChecklistItem[];
}

const iconFor = (status: LoadingChecklistItemStatus) => {
  if (status === "done") {
    return <Check className="h-3.5 w-3.5" style={{ color: "#34d399" }} />;
  }
  if (status === "error") {
    return <X className="h-3.5 w-3.5" style={{ color: "#f87171" }} />;
  }
  return (
    <Loader2
      className="h-3.5 w-3.5 animate-spin"
      style={{ color: "rgba(255,255,255,0.4)" }}
    />
  );
};

const LoadingChecklist = ({ items }: Props) => (
  <Stack asChild gap="md">
    <ul>
      {items.map((item) => (
        <Inline asChild align="center" gap="comfortable">
          <li key={item.key}>
            <Inline asChild gap="none" noShrink align="center" justify="center">
              <Text
                variant="inherit"
                as="span"
                width="5"
                className="h-5 rounded-full"
                style={{
                  border: "1px solid rgba(255,255,255,0.12)",
                  background:
                    item.status === "done"
                      ? "rgba(52,211,153,0.12)"
                      : item.status === "error"
                        ? "rgba(248,113,113,0.12)"
                        : "transparent",
                }}
              >
                {iconFor(item.status)}
              </Text>
            </Inline>
            <Text
              style={{
                color:
                  item.status === "loading"
                    ? "rgba(255,255,255,0.35)"
                    : "rgba(255,255,255,0.75)",
              }}
              variant="inherit"
              size="xs"
              weight="bold"
            >
              {item.label}
            </Text>
          </li>
        </Inline>
      ))}
    </ul>
  </Stack>
);

export default LoadingChecklist;
