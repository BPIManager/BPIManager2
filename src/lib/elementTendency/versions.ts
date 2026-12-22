import type { IIDXVersion } from "@/types/iidx/version";

/** 1 つ前のバージョン。INFINITAS と、記録のある最初のバージョンには無い */
export const previousVersionOf = (version: IIDXVersion): IIDXVersion | null => {
  const n = Number(version);
  return Number.isInteger(n) && n > 26 ? (String(n - 1) as IIDXVersion) : null;
};
