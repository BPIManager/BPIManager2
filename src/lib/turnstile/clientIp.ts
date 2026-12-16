import type { NextApiRequest } from "next";

/** Turnstile の検証に添える利用者の IP。プロキシ越しなら先頭の転送元 */
export function clientIp(req: NextApiRequest): string | undefined {
  const forwarded = req.headers["x-forwarded-for"];
  const first = Array.isArray(forwarded)
    ? forwarded[0]
    : forwarded?.split(",")[0];
  return first?.trim() || req.socket.remoteAddress || undefined;
}
