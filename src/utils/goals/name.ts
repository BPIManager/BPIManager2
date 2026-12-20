/** 目標名の最大文字数（DBの列長と揃える） */
export const GOAL_NAME_MAX_LENGTH = 64;

/** 名前に並べる曲名・要素名の数。これを超えた分は「ほかn曲」にする */
const LISTED_COUNT = 2;

const clip = (name: string) =>
  name.length > GOAL_NAME_MAX_LENGTH
    ? `${name.slice(0, GOAL_NAME_MAX_LENGTH - 1)}…`
    : name;

/**
 * 目標の既定の名前。作成時に保存し、旧データ（名前なし）の表示でも同じ規則で補う。
 * 自動生成は「目標総合BPI」、曲を選んだ目標は「自己ベストを目指す：曲名」になる。
 */
export const defaultGoalName = (
  kind: "auto" | "custom",
  targetTotalBpi: number,
  titles: string[] = [],
): string => {
  if (kind === "auto" || titles.length === 0)
    return `目標総合BPI：${targetTotalBpi.toFixed(2)}`;
  const rest = titles.length - LISTED_COUNT;
  const listed = titles.slice(0, LISTED_COUNT).join("、");
  return clip(
    `自己ベストを目指す：${listed}${rest > 0 ? ` ほか${rest}曲` : ""}`,
  );
};

/** 得意・苦手の傾向から作った目標の名前。「苦手を克服（☆11・12）：A、B、C」 */
export const tendencyGoalName = (
  mode: "strong" | "weak",
  elementLabels: string[],
  levels: number[],
): string =>
  clip(
    `${mode === "strong" ? "得意を伸ばす" : "苦手を克服"}（☆${levels.join("・")}）：${elementLabels.join("、")}`,
  );
