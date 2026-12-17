/**
 * story ファイルを src/components/ui/complex/ 以外に置いたら報告する。
 * story は props だけで描ける部品の隣にだけ置く（src/components/CLAUDE.md）。対象ファイルの絞り込みは eslint.config.mjs 側で行う。
 */
/** @type {import("eslint").Rule.RuleModule} */
const rule = {
  meta: {
    type: "problem",
    docs: { description: "*.stories.tsx は src/components/ui/complex/ の部品の隣にだけ置く" },
    schema: [],
    messages: {
      misplaced: "story は src/components/ui/complex/<ドメイン>/<部品>/ の部品の隣にだけ置いてください。",
    },
  },
  create(context) {
    return {
      Program(node) {
        context.report({ node, loc: { line: 1, column: 0 }, messageId: "misplaced" });
      },
    };
  },
};

export default rule;
