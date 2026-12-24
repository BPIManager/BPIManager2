import { useEffect, useRef, useState } from "react";

/** 「目標まであと何点」の入力欄の下書き。入力が止まるまで isPending を true にする */
export function useDistToGoalDraft(
  maxDiffFilter: number | undefined,
  onMaxDiffFilterChange: (v: number | undefined) => void,
) {
  const [draftDiff, setDraft] = useState<string>(
    maxDiffFilter !== undefined ? String(maxDiffFilter) : "",
  );
  const [isPending, setIsPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // 入力が止まってから親へ渡し、1 文字ごとに一覧を描き直さない
  const setDraftDiff = (value: string) => {
    setDraft(value);
    setIsPending(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const v = value.trim();
      onMaxDiffFilterChange(v === "" ? undefined : Math.max(0, Number(v)));
      setIsPending(false);
    }, 400);
  };

  return { draftDiff, setDraftDiff, isPending };
}
