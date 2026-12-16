import { z } from "zod";
import {
  GALLERY_CONTENT_TYPES,
  GALLERY_MAX_BYTES,
  GALLERY_MAX_EDGE,
  GALLERY_MAX_IMAGES,
} from "@/constants/profile/gallery";

const galleryImageSchema = z.object({
  contentType: z.enum(GALLERY_CONTENT_TYPES),
  bytes: z.number().int().min(1).max(GALLERY_MAX_BYTES),
  width: z.number().int().min(1).max(GALLERY_MAX_EDGE),
  height: z.number().int().min(1).max(GALLERY_MAX_EDGE),
  caption: z.string().trim().max(200).nullable().default(null),
  songId: z.number().int().positive().nullable().default(null),
  exScore: z.number().int().min(0).max(9999).nullable().default(null),
});

/** 1 回の Turnstile の確認で、選んだ画像をまとめて台帳に載せる */
export const galleryUploadSchema = z.object({
  turnstileToken: z.string().min(1),
  images: z.array(galleryImageSchema).min(1).max(GALLERY_MAX_IMAGES),
});

export type GalleryImageInput = z.infer<typeof galleryImageSchema>;
export type GalleryUploadInput = z.infer<typeof galleryUploadSchema>;
