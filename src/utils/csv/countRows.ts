/** 空行を除いた行数。見出し行があるときは数えない */
export const countCsvRows = (csv: string, hasHeader = true): number => {
  const lines = csv.split(/\r?\n/).filter((line) => line.trim());
  return Math.max(0, lines.length - (hasHeader ? 1 : 0));
};
