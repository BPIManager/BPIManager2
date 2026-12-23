import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import noClassnameStyle from "./eslint-rules/no-classname-style.mjs";
import noBoxVisualProps from "./eslint-rules/no-box-visual-props.mjs";
import storiesLocation from "./eslint-rules/stories-location.mjs";

const bpimPlugin = {
  rules: {
    "no-classname-style": noClassnameStyle,
    "no-box-visual-props": noBoxVisualProps,
    "stories-location": storiesLocation,
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // 画面側では見た目を部品に寄せる。既存の直書きが多いので warn にし、触るついでに減らす
    files: ["src/components/partials/**/*.tsx", "src/pages/**/*.tsx"],
    // 月間レビューは共有画像用の独自デザインのため対象外（docs/design-guidelines/color.md）
    ignores: ["src/components/partials/features/MonthlyReview/**"],
    plugins: { bpim: bpimPlugin },
    rules: {
      "bpim/no-classname-style": "warn",
      "bpim/no-box-visual-props": "warn",
    },
  },
  // DB 層の依存方向（src/lib/db/CLAUDE.md）: domains は orchestrators / aggregates に依存しない
  {
    files: ["src/lib/db/domains/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/lib/db/orchestrators", "@/lib/db/orchestrators/**", "@/lib/db/aggregates", "@/lib/db/aggregates/**"],
              message: "domains/ から orchestrators/・aggregates/ へ依存しない（依存方向は orchestrators・aggregates → domains）。",
            },
            {
              regex: "^(\\.\\./)+(orchestrators|aggregates)(/|$)",
              message: "domains/ から orchestrators/・aggregates/ へ依存しない（依存方向は orchestrators・aggregates → domains）。",
            },
          ],
        },
      ],
    },
  },
  // shared は DB 接続を持たない純粋なクエリ部品
  {
    files: ["src/lib/db/shared/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "@/lib/db", message: "shared/ から DB インスタンスを import しない。クエリビルダーを引数で受け取る。" },
            { name: "@/lib/db/index", message: "shared/ から DB インスタンスを import しない。クエリビルダーを引数で受け取る。" },
          ],
          patterns: [
            {
              regex: "^\\.\\.(/\\.\\.)*(/index)?/?$",
              message: "shared/ から DB インスタンスを import しない。クエリビルダーを引数で受け取る。",
            },
          ],
        },
      ],
    },
  },
  // ui/complex は props だけで描く部品。データ取得・認証・services に依存しない
  {
    files: ["src/components/ui/complex/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "swr", "swr/*", "firebase", "firebase/*", "firebase-admin", "firebase-admin/*",
                "@/lib/firebase", "@/lib/firebase/**", "@/lib/db", "@/lib/db/**", "@/services", "@/services/**",
                "@/contexts", "@/contexts/**", "next/router", "next/navigation",
              ],
              message: "ui/complex/ の部品はデータ取得・認証・context・ルーターに依存しない。値は呼び出し側から props で渡す。",
            },
            {
              // Provider なしで描ける 2 つだけを許す。ほかの hook は SWR や context を内包しうる
              regex: "^@/hooks/(?!common/(useTranslation|useMediaQuery)$)",
              message: "ui/complex/ の部品が使ってよい hook は useTranslation と useMediaQuery だけ。",
            },
          ],
        },
      ],
    },
  },
  // story は ui/complex/ の部品の隣にだけ置く
  {
    files: ["**/*.stories.{ts,tsx}"],
    ignores: ["src/components/ui/complex/**"],
    plugins: { bpim: bpimPlugin },
    rules: { "bpim/stories-location": "error" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // `scripts/` は .gitignore 済みのローカル専用スクリプト置き場。CI の
    // チェックアウトには存在しないため、ローカルの `pnpm lint` を CI と
    // 揃える意味でも lint 対象から外す。
    "scripts/**",
    // pnpm build-storybook の出力
    "storybook-static/**",
  ]),
]);

export default eslintConfig;
