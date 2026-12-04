import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { ScanResult } from "@/types/videoAnalysis/video";

/**
 * 統計への協力に同意した人の、元の動画と解析結果を送る。
 * 送り先は BPIM2-Camera と同じアップロード用の Worker（署名付き URL を発行するだけ）で、ファイルは R2 へ直接 PUT する
 */

/** 署名付き URL を発行する Worker の URL（…/v1/video-upload-urls）。ビルド時の環境変数で、空なら送らない */
export const uploadEndpoint = (): string => process.env.NEXT_PUBLIC_VIDEO_ANALYSIS_UPLOAD_ENDPOINT ?? "";

/** Worker が受け付ける動画の種類（それ以外の動画は送らない） */
const VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime", "video/x-matroska"]);
/** Worker の上限（1GiB）より大きい動画は送らない */
const MAX_VIDEO_BYTES = 1024 * 1024 * 1024;

/** 送れる動画か */
export const canShare = (file: File): boolean => !!uploadEndpoint() && VIDEO_TYPES.has(file.type) && file.size <= MAX_VIDEO_BYTES;

/**
 * 送る解析結果。ファイル名など、個人に結び付きうるものは入れない。
 * 判定はノーツごとに [通し番号, 判定, FAST/SLOW, ずれ（ms）, 判定表が増えた映像の時刻（ms）]
 */
export function shareResult(file: File, scan: ScanResult, result: PlaybackResult) {
  const { ref, chart, analysis, mapping } = result;
  const { layout } = scan;
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    video: { size: file.size, type: file.type, frames: scan.frameMs.length, durationMs: scan.frameMs[scan.frameMs.length - 1] ?? 0 },
    chart: { tag: ref.song.tag, title: chart.title, difficulty: ref.difficulty, level: ref.level, notes: chart.notes.length },
    layout: {
      profile: layout.profile,
      transform: layout.transform,
      panel: layout.panel,
      bga: layout.bga,
      judgeLineY: layout.judgeLineY,
      laneTopY: layout.laneTopY,
      bands: layout.bands,
      detected: layout.detected,
    },
    mapping: { perm: mapping.perm, match: mapping.match, shifting: mapping.noteLanes !== null, judgeLead: mapping.judgeLead, speeds: mapping.speeds },
    analysis: {
      offsetMs: analysis.offsetMs,
      final: analysis.final,
      emptyPoorMs: analysis.emptyPoor.map((f) => scan.frameMs[f] ?? 0),
      judged: [...analysis.judged.values()].map((j) => [j.index, j.judge, j.timing, Math.round(j.deltaMs * 10) / 10, Math.round(j.videoMs)]),
    },
  };
}

type Presigned = { name: "video" | "result"; url: string; contentType: string };

/** 署名付き URL へ PUT する。fetch では送った量が分からないので、XMLHttpRequest で進み具合を受け取る */
function put(url: string, body: Blob, contentType: string, onProgress?: (sent: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => onProgress?.(e.loaded);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`upload failed (${xhr.status})`)));
    xhr.onerror = () => reject(new Error("upload failed"));
    xhr.send(body);
  });
}

/**
 * 解析結果、続けて元の動画を送る
 * @param onProgress 送ったバイト数と全体
 */
export async function shareAnalysis(file: File, scan: ScanResult, result: PlaybackResult, device: string, onProgress: (sent: number, total: number) => void): Promise<void> {
  const resultBlob = new Blob([JSON.stringify(shareResult(file, scan, result))], { type: "application/json" });
  const id = crypto.randomUUID();
  const res = await fetch(uploadEndpoint(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deviceId: device, id, video: { size: file.size, type: file.type }, result: { size: resultBlob.size } }),
  });
  if (!res.ok) throw new Error(`upload urls (${res.status})`);
  const { uploads } = (await res.json()) as { uploads: Presigned[] };
  const target = (name: Presigned["name"]) => {
    const u = uploads.find((x) => x.name === name);
    if (!u) throw new Error(`no upload url for ${name}`);
    return u;
  };
  const total = resultBlob.size + file.size;
  const r = target("result");
  await put(r.url, resultBlob, r.contentType);
  onProgress(resultBlob.size, total);
  const v = target("video");
  await put(v.url, file, v.contentType, (sent) => onProgress(resultBlob.size + sent, total));
}
