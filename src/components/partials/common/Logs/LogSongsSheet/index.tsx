import type { ComponentProps } from "react";
import { useRouter } from "next/router";
import ListSheet from "@/components/partials/common/Songs/ListSheet";
import {
  LocalListQueryProvider,
  useListQuery,
} from "@/contexts/songs/ListQueryContext";
import BatchSongsTable from "../LogTable";

export interface LogSongsTarget {
  title: string;
  /** 更新楽曲の一覧へ渡す絞り込み */
  query: Record<string, string>;
}

type TableProps = Pick<
  ComponentProps<typeof BatchSongsTable>,
  "songs" | "userId" | "version" | "onScoreSaved"
>;

interface LogSongsSheetProps extends TableProps {
  target: (LogSongsTarget & { key: number }) | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const SheetBody = ({
  title,
  isOpen,
  onOpenChange,
  ...table
}: Omit<LogSongsSheetProps, "target"> & { title: string }) => {
  const router = useRouter();
  const { query } = useListQuery();
  return (
    <ListSheet
      title={title}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      href={{
        pathname: router.pathname,
        query: { ...router.query, ...query },
      }}
      shallow
    >
      <BatchSongsTable {...table} embedded />
    </ListSheet>
  );
};

/** サマリーの項目に当てはまる更新楽曲の一覧。更新楽曲タブと同じ部品を、今の画面の上に重ねて出す */
export default function LogSongsSheet({ target, ...rest }: LogSongsSheetProps) {
  if (!target) return null;
  return (
    <LocalListQueryProvider key={target.key} initialQuery={target.query}>
      <SheetBody title={target.title} {...rest} />
    </LocalListQueryProvider>
  );
}
