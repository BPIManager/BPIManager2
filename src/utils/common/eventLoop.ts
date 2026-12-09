/**
 * 長い同期計算のループ内で await して使う関数を作る。前回から sliceMs 以上たっていれば処理を手放し、待っている他のリクエストを先に通す。
 * 本番は単一プロセスなので、数秒の計算を続けて回すとその間ほかの API がすべて止まるため。
 *
 * @param sliceMs - 続けて計算してよい時間（ミリ秒）
 */
export function createEventLoopYielder(sliceMs = 15): () => Promise<void> {
  let last = performance.now();
  return async () => {
    if (performance.now() - last < sliceMs) return;
    await new Promise<void>((resolve) => setImmediate(resolve));
    last = performance.now();
  };
}
