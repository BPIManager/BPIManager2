import type {
  GalleryItemKind,
  GalleryResponse,
  GalleryViewerTarget,
} from "@/types/users/gallery";

export interface GalleryListItem {
  id: string;
  kind: GalleryItemKind;
  /** サムネイル。記事に見出し画像が無ければ null */
  thumbnail: string | null;
  /** サムネイルが無いときに代わりに出す、書いた人のアイコン */
  avatar: string | null;
  title: string | null;
  /** 題名の下に並べる短い補足（難易度・EX スコア） */
  meta: string[];
  /** 記事のリンク先。画像・動画はページの中で開くので null */
  href: string | null;
  /** YouTube の動画 ID */
  videoId: string | null;
  createdAt: string;
}

/** 置いた画像と、リンクから拾った動画・記事を新しい順に 1 列へまとめる */
export const mergeGalleryItems = (
  data: Pick<GalleryResponse, "images" | "external"> | undefined,
): GalleryListItem[] =>
  [
    ...(data?.images ?? []).map((img): GalleryListItem => ({
      id: img.id,
      kind: "image",
      thumbnail: img.url,
      avatar: null,
      title: img.song?.title ?? img.caption,
      meta: [
        ...(img.song ? [`${img.song.difficulty} ${img.song.level}`] : []),
        ...(img.exScore !== null ? [`EX ${img.exScore}`] : []),
      ],
      href: null,
      videoId: null,
      createdAt: img.createdAt,
    })),
    ...(data?.external ?? []).map((ext): GalleryListItem => ({
      id: ext.id,
      kind: ext.kind,
      thumbnail: ext.thumbnail,
      avatar: ext.avatar,
      title: ext.title,
      meta: [],
      href: ext.kind === "article" || !ext.videoId ? ext.href : null,
      videoId: ext.videoId,
      createdAt: ext.createdAt,
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

/** 一覧で押したものを、ページの中で開く形にする。外へ飛ぶもの・見つからないものは null */
export const viewerTargetOf = (
  data: Pick<GalleryResponse, "images" | "external"> | undefined,
  id: string | null,
): GalleryViewerTarget | null => {
  if (!id) return null;
  const image = data?.images.find((img) => img.id === id);
  if (image) return { type: "image", image };
  const ext = data?.external.find((e) => e.id === id);
  return ext?.videoId
    ? { type: "video", videoId: ext.videoId, title: ext.title }
    : null;
};

export type GalleryFilter = "all" | GalleryItemKind;

export const filterGalleryItems = (
  items: GalleryListItem[],
  filter: GalleryFilter,
) => (filter === "all" ? items : items.filter((i) => i.kind === filter));
