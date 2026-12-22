/** 目標に含めた1曲分の進捗（作成時・現在・目標） */
export interface GoalSongStep {
  songId: number;
  title: string;
  difficulty: string;
  /** 目標に追加した順（0始まり） */
  order: number;
  fromExScore: number | null;
  currentExScore: number | null;
  toExScore: number;
  fromBpi: number;
  currentBpi: number | null;
  toBpi: number;
  /** 作成時からの更新が総合BPIに効いている分。未取得なら省略 */
  contribution?: number;
}

/** 目標までの距離の計算に必要な値 */
export type GoalDistanceInput = Pick<
  GoalSongStep,
  "currentExScore" | "toExScore" | "fromBpi" | "currentBpi" | "toBpi"
>;

/** カスタム目標作成画面の`CustomGoalTargetInput`にそのまま設定できる形。 */
export interface ImportedGoalTarget {
  songId: number;
  title: string;
  difficulty: string;
  difficultyLevel: number;
  notes: number;
  toExScore: number;
  wrScore: number | null;
  kaidenAvg: number | null;
  coef: number | null;
  mu: number | null;
  sigma: number | null;
  residualVar: number | null;
}
