import { useState } from "react";

/** 重ねて出す一覧の、対象と開閉。閉じる動きの間も中身を残すため別に持つ。key は開くたびに変わる */
export function useSheetTarget<T extends object>() {
  const [target, setTarget] = useState<(T & { key: number }) | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const open = (next: T) => {
    setTarget((prev) => ({ ...next, key: (prev?.key ?? 0) + 1 }));
    setIsOpen(true);
  };

  return { open, sheetProps: { target, isOpen, onOpenChange: setIsOpen } };
}
