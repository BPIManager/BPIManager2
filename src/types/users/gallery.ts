/** ギャラリーの 1 枚。url は期限付き（1 時間）の閲覧用 URL */
export interface GalleryImage {
  id: string;
  url: string;
  width: number;
  height: number;
  caption: string | null;
  songId: number | null;
  /** 写っている譜面。OCR で推定し、本人が直せる */
  song: GallerySong | null;
  exScore: number | null;
  createdAt: string;
}

export interface GallerySong {
  songId: number;
  title: string;
  difficulty: string;
  level: number;
}

/** プロフィールのリンク（YouTube・note）から拾った動画・記事 */
export interface GalleryExternalItem {
  id: string;
  kind: "video" | "article";
  href: string;
  /** サムネイル。記事に見出し画像が無ければ null */
  thumbnail: string | null;
  /** サムネイルが無いときに代わりに出す、書いた人のアイコン */
  avatar: string | null;
  /** YouTube の動画 ID。ページの中で再生するのに使う */
  videoId: string | null;
  title: string;
  createdAt: string;
}

export interface GalleryResponse {
  images: GalleryImage[];
  external: GalleryExternalItem[];
  /** 本人が見ているときだけ。あと何枚置けるか */
  remaining?: number;
}

export type GalleryItemKind = "image" | "video" | "article";

/** ページの中で開くもの。画像は大きく、YouTube はその場で再生する */
export type GalleryViewerTarget =
  | { type: "image"; image: GalleryImage }
  | { type: "video"; videoId: string; title: string };
