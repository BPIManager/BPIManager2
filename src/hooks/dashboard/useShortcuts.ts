import { useEffect, useState } from "react";
import {
  ALL_SHORTCUTS,
  DEFAULT_SHORTCUT_IDS,
} from "@/constants/dashboard/shortcuts";

const STORAGE_KEY = "bpim2_dashboard_shortcuts";
const COUNT = DEFAULT_SHORTCUT_IDS.length;

const isValid = (v: unknown): v is string[] =>
  Array.isArray(v) &&
  v.length === COUNT &&
  new Set(v).size === COUNT &&
  v.every((id) => ALL_SHORTCUTS.some((s) => s.id === id));

function load(): string[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "null",
    );
    return isValid(saved) ? saved : DEFAULT_SHORTCUT_IDS;
  } catch {
    return DEFAULT_SHORTCUT_IDS;
  }
}

/** ダッシュボードのショートカット 3 枠と、その中身の選び直し */
export function useShortcuts() {
  const [ids, setIds] = useState(DEFAULT_SHORTCUT_IDS);
  const [slot, setSlot] = useState(0);

  useEffect(() => {
    // localStorage は SSR で無いため、hydration 後にのみ読み込む
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIds(load());
  }, []);

  const save = (next: string[]) => {
    setIds(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // 保存できなくても、開いている間は使える
    }
  };

  /** 選んでいる枠の中身を替える。ほかの枠にあるものを選んだら、2 つの枠を入れ替える */
  const choose = (id: string) => {
    const from = ids.indexOf(id);
    save(ids.map((v, i) => (i === slot ? id : i === from ? ids[slot] : v)));
    setSlot((slot + 1) % COUNT);
  };

  const reset = () => {
    save(DEFAULT_SHORTCUT_IDS);
    setSlot(0);
  };

  return { ids, slot, setSlot, choose, reset };
}
