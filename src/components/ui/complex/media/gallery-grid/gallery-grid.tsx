import { FileText, Image as ImageIcon, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export type GalleryGridKind = "image" | "video" | "article";

export interface GalleryGridItem {
  id: string;
  kind: GalleryGridKind;
  /** サムネイル。null なら avatar、それも無ければ種類のアイコンを出す */
  thumbnail: string | null;
  /** サムネイルが無いときに真ん中に出す丸いアイコン（記事を書いた人など） */
  avatar?: string | null;
  title?: string | null;
  /** 題名の下に並べる短い補足（難易度・EX スコア・日付） */
  meta?: string[];
  /** 外のページへ飛ぶもの（記事）。無ければ押すと onOpen */
  href?: string | null;
}

export interface GalleryGridProps {
  items: GalleryGridItem[];
  onOpen: (id: string) => void;
  /** 読み上げ用。題名が無いときに使う */
  fallbackAlt: string;
  /** 右上の印の読み上げ名 */
  kindLabels: Record<GalleryGridKind, string>;
  /** grid は 16:9 で並べる。row は正方形で 1 行だけ（狭い幅 4 枚・広い幅 6 枚） */
  layout?: "grid" | "row";
  className?: string;
}

const KIND_ICONS = { image: ImageIcon, video: Play, article: FileText };

/** 1 行に出す枚数の上限。狭い幅では CSS で 4 枚目までにする */
export const GALLERY_ROW_MAX = 6;

function Thumb({
  item,
  alt,
  kindLabel,
  row,
}: {
  item: GalleryGridItem;
  alt: string;
  kindLabel: string;
  row: boolean;
}) {
  const Icon = KIND_ICONS[item.kind];
  return (
    <span
      className={cn(
        "relative block w-full overflow-hidden rounded-lg border border-bpim-border bg-bpim-overlay/40",
        row ? "aspect-square" : "aspect-video",
      )}
    >
      {item.thumbnail ? (
        /* eslint-disable-next-line @next/next/no-img-element -- 期限付きの R2 の URL・外部のサムネイルをそのまま出す */
        <img
          src={item.thumbnail}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-200 motion-safe:group-hover:scale-[1.03]"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center bg-bpim-primary/10">
          {item.avatar ? (
            /* eslint-disable-next-line @next/next/no-img-element -- 外部のアイコンをそのまま出す */
            <img
              src={item.avatar}
              alt=""
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-12 w-12 rounded-full border border-bpim-border object-cover"
            />
          ) : (
            <Icon className="h-6 w-6 text-bpim-muted" aria-hidden />
          )}
        </span>
      )}
      <span
        className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-black/60 text-white"
        title={kindLabel}
      >
        <Icon className="h-3.5 w-3.5" aria-label={kindLabel} />
      </span>
    </span>
  );
}

/**
 * 画像・動画・記事を、サムネイルと題名で並べる。右上の印で種類が分かる。記事は外のページへ、それ以外は onOpen
 */
export default function GalleryGrid({
  items,
  onOpen,
  fallbackAlt,
  kindLabels,
  layout = "grid",
  className,
}: GalleryGridProps) {
  const row = layout === "row";
  const shown = row ? items.slice(0, GALLERY_ROW_MAX) : items;
  return (
    <ul
      className={cn(
        "grid",
        row
          ? "grid-cols-4 gap-2 sm:grid-cols-6 max-sm:[&>li:nth-child(n+5)]:hidden"
          : "grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 lg:grid-cols-4",
        className,
      )}
    >
      {shown.map((item) => {
        const tileClass =
          "group flex w-full flex-col gap-1.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bpim-primary";
        const body = (
          <>
            <Thumb
              item={item}
              alt={item.title || fallbackAlt}
              kindLabel={kindLabels[item.kind]}
              row={row}
            />
            {item.title && (
              <span
                className={cn(
                  "text-xs font-bold text-bpim-text",
                  row ? "line-clamp-1" : "line-clamp-2",
                )}
              >
                {item.title}
              </span>
            )}
            {item.meta && item.meta.length > 0 && (
              <span className="flex flex-wrap gap-x-2 text-2xs text-bpim-muted tabular-nums">
                {item.meta.map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </span>
            )}
          </>
        );
        return (
          <li key={item.id}>
            {item.href ? (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className={tileClass}
              >
                {body}
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onOpen(item.id)}
                className={tileClass}
              >
                {body}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** ページの中で YouTube の動画を再生する。プライバシー強化モードのドメインを使う */
export function GalleryVideo({
  videoId,
  title,
}: {
  videoId: string;
  title: string;
}) {
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      className="aspect-video w-full rounded-lg border-0 bg-black"
    />
  );
}

export interface GalleryPhotoProps {
  url: string;
  alt: string;
  /** 写っている曲名など、太字で出す 1 行 */
  title?: string | null;
  caption?: string | null;
  /** 難易度・EX スコア・日付など、短い補足 */
  meta?: string[];
}

/** 開いた 1 枚。画面に収まる大きさで全体を見せる */
export function GalleryPhoto({
  url,
  alt,
  title,
  caption,
  meta,
}: GalleryPhotoProps) {
  return (
    <figure className="flex flex-col gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element -- 期限付きの R2 の URL をそのまま出す */}
      <img
        src={url}
        alt={alt}
        className="max-h-[70vh] w-full rounded-lg bg-bpim-overlay/40 object-contain"
      />
      <figcaption className="flex flex-col gap-1">
        {title && (
          <span className="text-sm font-bold text-bpim-text">{title}</span>
        )}
        {meta && meta.length > 0 && (
          <span className="flex flex-wrap gap-x-3 text-xs text-bpim-muted tabular-nums">
            {meta.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </span>
        )}
        {caption && (
          <span className="text-xs whitespace-pre-wrap text-bpim-text">
            {caption}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
