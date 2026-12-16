import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import noClassnameStyle from "./eslint-rules/no-classname-style.mjs";
import noBoxVisualProps from "./eslint-rules/no-box-visual-props.mjs";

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
    plugins: {
      bpim: {
        rules: {
          "no-classname-style": noClassnameStyle,
          "no-box-visual-props": noBoxVisualProps,
        },
      },
    },
    rules: {
      "bpim/no-classname-style": "warn",
      "bpim/no-box-visual-props": "warn",
    },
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
