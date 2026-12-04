import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import FeedbackDialog from "@/components/partials/modal/FeedbackDialog";
import { installFeedbackLog } from "@/lib/feedback/log";
import type { FeedbackOpenOptions } from "@/types/feedback";

type FeedbackContextType = { open: (options?: FeedbackOpenOptions) => void };

const FeedbackContext = createContext<FeedbackContextType | null>(null);

/** 不具合・要望の送信欄（モーダル）を、どの画面からでも開けるようにする */
export function FeedbackProvider({ children }: { children: ReactNode }) {
  // 開いた回ごとに欄を作り直すため、開いた回数を key にする
  const [session, setSession] = useState<{ n: number; options: FeedbackOpenOptions } | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => installFeedbackLog(), []);

  const open = useCallback((options: FeedbackOpenOptions = {}) => {
    setSession((s) => ({ n: (s?.n ?? 0) + 1, options }));
    setIsOpen(true);
  }, []);
  const value = useMemo(() => ({ open }), [open]);

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      {session && <FeedbackDialog key={session.n} open={isOpen} onOpenChange={setIsOpen} options={session.options} />}
    </FeedbackContext.Provider>
  );
}

export const useFeedback = (): FeedbackContextType => {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error("useFeedback must be used within FeedbackProvider");
  return ctx;
};
