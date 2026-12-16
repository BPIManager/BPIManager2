import { useState } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { SectionLoader } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  usePlayersList,
  PlayersListBpiFilter,
} from "@/hooks/newBpi/usePlayersList";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const PAGE_SIZE = 20;

/** 現行総合BPIの絞り込みバケット。-15(床)〜100を10刻み、100+は上限なし。 */
const BPI_BUCKETS: { key: string; min?: number; max?: number }[] = [
  { key: "all" },
  { key: "-15~0", min: -15, max: 0 },
  ...Array.from({ length: 10 }, (_, i) => ({
    key: `${i * 10}~${(i + 1) * 10}`,
    min: i * 10,
    max: (i + 1) * 10,
  })),
  { key: "100+", min: 100 },
];

/** 変化先の値を表示し、差分を括弧書きで併記するセル。 */
const ValueWithDeltaCell = ({
  value,
  delta,
}: {
  value: number | null;
  delta: number | null;
}) => {
  if (value === null) return <Text color="bpim-muted">—</Text>;
  return (
    <span>
      {value.toFixed(2)}
      {delta !== null && (
        <Text
          ml={1}
          fontSize="xs"
          color={
            Math.abs(delta) <= 0.005
              ? "bpim-muted"
              : delta < -0.005
                ? "rose-600"
                : delta > 0.005
                  ? "emerald-600"
                  : undefined
          }
          _dark={{
            color:
              delta < -0.005
                ? "rose-400"
                : delta > 0.005
                  ? "emerald-400"
                  : undefined,
          }}
        >
          ({delta > 0 ? "+" : ""}
          {delta.toFixed(2)})
        </Text>
      )}
    </span>
  );
};

interface PlayersTabProps {
  /** ユーザー名クリック時のハンドラ。「一覧」タブでそのユーザーを表示する。 */
  onSelectUser: (userId: string) => void;
}

/**
 * BPI V2 検証ツールの全プレイヤー一覧。☆12のスコアがある公開ユーザーをV1総合BPI順にページ単位で列挙する。
 * BPI再計算はページごとにサーバーで行うため、全公開ユーザー分は一度に計算しない（usePlayersList 参照）。
 */
export default function PlayersTab({ onSelectUser }: PlayersTabProps) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [bucketKey, setBucketKey] = useState("all");

  const bucket = BPI_BUCKETS.find((b) => b.key === bucketKey);
  const bpiFilter: PlayersListBpiFilter | undefined =
    bucket && bucket.key !== "all"
      ? { min: bucket.min, max: bucket.max }
      : undefined;

  const { players, totalCount, isLoading, isError } = usePlayersList(
    page,
    PAGE_SIZE,
    bpiFilter,
  );

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  if (isError) {
    return (
      <Box asChild textAlign="center" fontSize="sm" color="bpim-muted">
        <DashCard>{t("newBpi.players.error")}</DashCard>
      </Box>
    );
  }

  return (
    <Flex direction="col" gap={4}>
      <Box asChild fontSize="xs" color="bpim-muted">
        <DashCard>{t("newBpi.players.privacyNotice")}</DashCard>
      </Box>

      <Box asChild p={0}>
        <DashCard>
          <Flex wrap="wrap" align="center" gap={2} p={3}>
            <Text as="p" fontSize="xs" color="bpim-muted">
              {t("newBpi.players.desc")}
            </Text>
            <Select
              value={bucketKey}
              onValueChange={(v) => {
                setBucketKey(v);
                setPage(1);
              }}
            >
              <Box asChild w={40}>
                <SelectTrigger size="sm">
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <SelectContent>
                <SelectItem value="all">
                  {t("newBpi.players.allBpi")}
                </SelectItem>
                {BPI_BUCKETS.filter((b) => b.key !== "all").map((b) => (
                  <SelectItem key={b.key} value={b.key}>
                    {b.key}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Flex>

          {isLoading ? (
            <Box asChild h={64} w="full">
              <SectionLoader />
            </Box>
          ) : players.length === 0 ? (
            <Box p={6} textAlign="center" fontSize="sm" color="bpim-muted">
              {t("newBpi.empty")}
            </Box>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("newBpi.players.user")}</TableHead>
                  <Box asChild textAlign="right">
                    <TableHead>{t("newBpi.summary.currentTotal")}</TableHead>
                  </Box>
                  <Box asChild textAlign="right">
                    <TableHead>{t("newBpi.summary.newTotal")}</TableHead>
                  </Box>
                  <Box asChild textAlign="right">
                    <TableHead>{t("newBpi.players.increaseCount")}</TableHead>
                  </Box>
                  <Box asChild textAlign="right">
                    <TableHead>{t("newBpi.players.decreaseCount")}</TableHead>
                  </Box>
                </TableRow>
              </TableHeader>
              <TableBody>
                {players.map((p) => (
                  <TableRow key={p.userId}>
                    <Box asChild maxW={40} truncate fontWeight="medium">
                      <TableCell>
                        <Box
                          as="button"
                          type="button"
                          onClick={() => onSelectUser(p.userId)}
                          truncate
                          textAlign="left"
                          _hover={{ underline: true }}
                        >
                          {p.userName}
                        </Box>
                      </TableCell>
                    </Box>
                    <Box asChild textAlign="right" tabularNums>
                      <TableCell>{p.currentTotal.toFixed(2)}</TableCell>
                    </Box>
                    <Box asChild textAlign="right" tabularNums>
                      <TableCell>
                        <ValueWithDeltaCell
                          value={p.fullNewTotal}
                          delta={
                            p.fullNewTotal !== null
                              ? p.fullNewTotal - p.currentTotal
                              : null
                          }
                        />
                      </TableCell>
                    </Box>
                    <Box
                      asChild
                      textAlign="right"
                      tabularNums
                      color="emerald-600"
                      _dark={{ color: "emerald-400" }}
                    >
                      <TableCell>{p.increaseCount}</TableCell>
                    </Box>
                    <Box
                      asChild
                      textAlign="right"
                      tabularNums
                      color="rose-600"
                      _dark={{ color: "rose-400" }}
                    >
                      <TableCell>{p.decreaseCount}</TableCell>
                    </Box>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DashCard>
      </Box>

      <Flex align="center" justify="center" gap={3}>
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1 || isLoading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          {t("newBpi.players.prevPage")}
        </Button>
        <Text fontSize="xs" color="bpim-muted">
          {page} / {totalPages}
        </Text>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages || isLoading}
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
        >
          {t("newBpi.players.nextPage")}
        </Button>
      </Flex>
    </Flex>
  );
}
