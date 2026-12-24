import ListSheet from "@/components/partials/common/Songs/ListSheet";
import SongsTable from "@/components/partials/common/Table";
import RivalSongsTable from "@/components/partials/common/Rivals/Table";
import {
  LocalListQueryProvider,
  useListQuery,
} from "@/contexts/songs/ListQueryContext";
import {
  scoreListTarget,
  type ScoreListLink,
} from "@/utils/dashboard/scoreListLink";

export interface ScoreListTarget {
  /** 開くたびに変わる番号。前回の絞り込みを残さないために使う */
  key: number;
  title: string;
  version: string;
  query: Record<string, string>;
}

interface ScoreListSheetProps {
  target: ScoreListTarget | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string | undefined;
  /** listLink が rivalEither のとき、比べる相手 */
  rivalUserId?: string;
  rivalName?: string;
  /** 「ページで開く」の行き先。未指定は自分の一覧 */
  listLink?: ScoreListLink;
}

const SheetBody = ({
  title,
  isOpen,
  onOpenChange,
  userId,
  rivalUserId,
  rivalName,
  listLink,
}: Omit<ScoreListSheetProps, "target"> & { title: string }) => {
  const { version, ...query } = useListQuery().query as Record<string, string>;
  const pathname = listLink?.pathname(version) ?? `/my/${version}`;

  return (
    <ListSheet
      title={title}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      href={{ pathname, query }}
    >
      {listLink?.rivalEither ? (
        <RivalSongsTable
          myUserId={userId}
          rivalUserId={rivalUserId}
          rivalName={rivalName}
          version={version}
          embedded
        />
      ) : (
        <SongsTable userId={userId} version={version} embedded />
      )}
    </ListSheet>
  );
};

/** グラフの 1 区間に当てはまる曲の一覧。楽曲一覧と同じ部品を、今の画面の上に重ねて出す */
export default function ScoreListSheet({
  target,
  listLink,
  ...rest
}: ScoreListSheetProps) {
  if (!target) return null;
  const { query } = scoreListTarget(listLink, target.version, target.query);
  return (
    <LocalListQueryProvider
      key={target.key}
      initialQuery={{ ...query, version: target.version }}
    >
      <SheetBody title={target.title} listLink={listLink} {...rest} />
    </LocalListQueryProvider>
  );
}
