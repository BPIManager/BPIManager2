import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import NativeInput from "@/components/ui/complex/form/native-input/native-input";
import NativeSelect from "@/components/ui/complex/form/native-select/native-select";
import {
  PROFILE_LINK_KINDS,
  PROFILE_LINK_RULES,
} from "@/constants/profile/settings";
import { isValidProfileLink } from "@/utils/profile/settings";
import type {
  ProfileLink,
  ProfileLinkKind,
} from "@/types/users/profileSettings";

export interface ProfileLinksEditorProps {
  links: ProfileLink[];
  onChange: (links: ProfileLink[]) => void;
  labels: Record<ProfileLinkKind, string> & { add: string; remove: string };
}

/**
 * 外部リンク（X・YouTube・note）の一覧を編集する。URL ではなく各サービスの ID を、サービスごとに 1 件まで入れる
 */
export default function ProfileLinksEditor({
  links,
  onChange,
  labels,
}: ProfileLinksEditorProps) {
  const update = (i: number, next: Partial<ProfileLink>) =>
    onChange(links.map((l, j) => (j === i ? { ...l, ...next } : l)));
  // 先頭の @ や URL ごと貼られても ID だけを残す
  const toId = (raw: string) =>
    raw
      .trim()
      .replace(/^https?:\/\/[^/]+\/@?/, "")
      .replace(/^@/, "")
      .replace(/\/.*$/, "");
  const unused = PROFILE_LINK_KINDS.filter(
    (k) => !links.some((l) => l.kind === k),
  );

  return (
    <div className="flex flex-col gap-2">
      {links.map((link, i) => {
        const rule = PROFILE_LINK_RULES[link.kind];
        const invalid = link.value !== "" && !isValidProfileLink(link);
        return (
          <div key={i} className="flex items-center gap-2">
            <NativeSelect
              value={link.kind}
              onChange={(e) =>
                update(i, { kind: e.target.value as ProfileLinkKind })
              }
              className="w-28 shrink-0"
              aria-label={labels[link.kind]}
            >
              {PROFILE_LINK_KINDS.filter(
                (k) => k === link.kind || unused.includes(k),
              ).map((k) => (
                <option key={k} value={k}>
                  {labels[k]}
                </option>
              ))}
            </NativeSelect>
            <div className="relative min-w-0 flex-1">
              {rule.prefix && (
                <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-xs text-bpim-muted">
                  {rule.prefix}
                </span>
              )}
              <NativeInput
                value={link.value}
                onChange={(e) => update(i, { value: toId(e.target.value) })}
                aria-invalid={invalid}
                aria-label={labels[link.kind]}
                className={cn(
                  "w-full",
                  rule.prefix && "pl-6",
                  invalid && "border-bpim-danger",
                )}
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={labels.remove}
              onClick={() => onChange(links.filter((_, j) => j !== i))}
              className="h-8 w-8 shrink-0"
            >
              <X className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        );
      })}
      {unused.length > 0 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => onChange([...links, { kind: unused[0], value: "" }])}
        >
          <Plus className="h-4 w-4" aria-hidden />
          {labels.add}
        </Button>
      )}
    </div>
  );
}
