/** Enter での送信か。日本語入力の変換確定の Enter は除く */
export const isSubmitKey = (e: {
  key: string;
  nativeEvent: { isComposing: boolean };
}): boolean => e.key === "Enter" && !e.nativeEvent.isComposing;
