/** 1 人が置けるリザルト画像の枚数 */
export const GALLERY_MAX_IMAGES = 100;
/** 1 枚の上限。ブラウザで長辺 1600px の WebP にしてから送るので、普通は 300KB ほど */
export const GALLERY_MAX_BYTES = 2 * 1024 * 1024;
export const GALLERY_MAX_EDGE = 1600;
export const GALLERY_CONTENT_TYPES = ["image/webp", "image/jpeg"] as const;
