import Link from "next/link";
import dayjs from "@/lib/dayjs";
import { useRouter } from "next/router";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Button } from "@/components/ui/button";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface DailyBatchNoticeProps {
  dailyBatchIds: string[];
  currentBatchId: string;
  createdAt: string;
  version: string;
}

/** 同じ日に何度もインポートしたとき、何回目を見ているかと一日のまとめへのリンクを出す */
const DailyBatchNotice = ({
  dailyBatchIds,
  currentBatchId,
  createdAt,
  version,
}: DailyBatchNoticeProps) => {
  const { t, tFormat } = useTranslation();
  const { userId } = useRouter().query;

  if (dailyBatchIds.length <= 1) return null;

  const date = dayjs(createdAt).tz();

  return (
    <Flex wrap="wrap" align="center" justify="between" gapX={4} gapY={2}>
      <Text textStyle="body" tone="muted">
        {tFormat("logs.batchNotice.position", {
          date: date.format(t("logs.nav.fmt.monthDay")),
          total: dailyBatchIds.length,
          index: dailyBatchIds.indexOf(currentBatchId) + 1,
        })}
      </Text>
      <Button asChild variant="outline" size="sm" shape="pill">
        <Link
          href={`/users/${userId as string}/logs/${version}/summary/${date.format("YYYY-MM-DD")}`}
        >
          {t("logs.batchNotice.open")}
        </Link>
      </Button>
    </Flex>
  );
};

export default DailyBatchNotice;
