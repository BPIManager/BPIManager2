import { presignUrl, type PresignInput } from "./presign";

/** R2 の鍵は BPIM2-Camera の Worker と同じもの。サーバーの環境変数にだけ置く */
const config = () => {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET;
  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) return null;
  return { accountId, accessKeyId, secretAccessKey, bucket };
};

export const isR2Configured = () => config() !== null;

const KEY_SEGMENT = /^[A-Za-z0-9_.~-]+$/;

const sign = async (
  method: PresignInput["method"],
  key: string,
  expiresIn: number,
  headers?: Record<string, string>,
) => {
  const c = config();
  if (!c) throw new Error("R2 is not configured");
  if (!key.split("/").every((s) => KEY_SEGMENT.test(s))) {
    throw new Error(`Invalid R2 key: ${key}`);
  }
  return presignUrl({
    method,
    host: `${c.accountId}.r2.cloudflarestorage.com`,
    path: `/${c.bucket}/${key}`,
    accessKeyId: c.accessKeyId,
    secretAccessKey: c.secretAccessKey,
    region: "auto",
    headers,
    expiresIn,
    now: new Date(),
  });
};

/** ブラウザから直接 PUT させる URL。Content-Type と大きさを署名に含め、宣言と違う本文は R2 が拒む */
export const signR2Put = (key: string, contentType: string, size: number) =>
  sign("PUT", key, 600, {
    "content-type": contentType,
    "content-length": String(size),
  });

/** 閲覧用の URL。非公開ユーザーの画像を守るため、権限を確かめたうえで短い期限で出す */
export const signR2Get = (key: string, expiresIn = 3600) =>
  sign("GET", key, expiresIn);

/** 置かれたオブジェクトの大きさ。無ければ null */
export const headR2Object = async (key: string): Promise<number | null> => {
  const res = await fetch(await sign("HEAD", key, 60), { method: "HEAD" });
  if (!res.ok) return null;
  return Number(res.headers.get("content-length") ?? 0);
};

export const deleteR2Object = async (key: string): Promise<void> => {
  const res = await fetch(await sign("DELETE", key, 60), { method: "DELETE" });
  if (!res.ok && res.status !== 404) {
    throw new Error(`R2 delete failed: ${res.status}`);
  }
};
