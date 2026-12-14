import type { ReactNode } from "react";

export const PageContainer = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto w-full max-w-480 px-3 py-4 md:px-8 lg:px-16">{children}</div>
);
