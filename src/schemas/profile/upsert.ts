import { z } from "zod";
import { TROPHY_CATEGORIES } from "@/constants/profile/settings";
import {
  profileLinksSchema,
  profileSectionsSchema,
} from "@/utils/profile/settings";
import {
  HEADER_GRADIENT_KEYS,
  HEADER_IMAGE_URL_PREFIX,
} from "@/constants/profile/headerGradients";

export const userNameSchema = z
  .string()
  .min(2, "ユーザー名は2文字以上20文字以内で入力してください")
  .max(20, "ユーザー名は2文字以上20文字以内で入力してください")
  .refine(
    (v) => !/[/\\?#%*:"'<>|]/.test(v),
    "使用できない記号（/ や \\ など）が含まれています",
  )
  .refine(
    (v) => /^[a-zA-Z0-9\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF\s._-]+$/.test(v),
    "名前に使用できない特殊な文字が含まれています",
  );

export const arenaPrivacySchema = z.object({
  showArenaClass: z.boolean().default(true),
  showArenaRank: z.boolean().default(false),
  showArea: z.boolean().default(false),
  showGrade: z.boolean().default(false),
});

export const headerBackgroundSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("color"),
    value: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, "色は #rrggbb で指定してください"),
  }),
  z.object({
    type: z.literal("gradient"),
    value: z.enum(HEADER_GRADIENT_KEYS),
  }),
  z.object({
    type: z.literal("image"),
    value: z
      .string()
      .max(2048)
      .refine(
        (v) => v.startsWith(HEADER_IMAGE_URL_PREFIX),
        "アップロードした画像のみ指定できます",
      ),
  }),
]);

export const profileSettingsPatchSchema = z
  .object({
    headerBackground: headerBackgroundSchema.nullable(),
    links: profileLinksSchema,
    sections: profileSectionsSchema,
    titleKey: z.enum(TROPHY_CATEGORIES).nullable(),
  })
  .partial();

export const profileUpsertSchema = z.object({
  userName: userNameSchema,
  // 8桁（ハイフン有無どちらも可。DBは varchar(12)）。未設定は空文字またはnull
  iidxId: z
    .string()
    .regex(/^(\d{4}-?\d{4})?$/, "IIDX IDは8桁の数字で入力してください")
    .nullable()
    .default(null),
  profileText: z.string().max(2000).nullable().default(null),
  profileImage: z
    .string()
    .max(2048)
    .refine(
      (v) => v === "" || /^https:\/\//.test(v),
      "https のURLのみ指定できます",
    )
    .nullable()
    .default(null),
  isPublic: z.number().int().min(0).max(1),
  // オプション統計への参加（1: 提供する、0: 提供しない）。省略時は今の値を変えない（新規作成なら 1）
  optionStats: z.number().int().min(0).max(1).optional(),
  arenaPrivacy: arenaPrivacySchema.optional(),
  // 見た目・並びの設定。省略した項目は今の値を変えない（背景・称号は null で消す）
  settings: profileSettingsPatchSchema.optional(),
});

export type ProfileUpsertInput = z.infer<typeof profileUpsertSchema>;
