import dayjs from "@/lib/dayjs";

/** 更新ログの対象（日・週・月・1 回の更新）を、シェア画像に書く短い日付にする */
export function formatLogPeriod(
  type: string,
  date: string,
  format: { day: string; month: string },
): string {
  const d = dayjs(date).tz();
  if (type === "monthly") return d.format(format.month);
  if (type === "weekly")
    return `${d.startOf("isoWeek").format("M/D")}〜${d.endOf("isoWeek").format("M/D")}`;
  return d.format(format.day);
}
