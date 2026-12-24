import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/router";
import type { ParsedUrlQuery } from "querystring";

type NextQuery = Record<string, string | string[] | number | undefined>;

export interface ListQuery {
  query: ParsedUrlQuery;
  isReady: boolean;
  push: (query: NextQuery) => void;
  replace: (query: NextQuery) => void;
  /** 表示バージョンの切り替え。ページではバージョンごとの URL へ移る */
  changeVersion: (version: string) => void;
}

const ListQueryContext = createContext<ListQuery | null>(null);

/** URL のクエリと同じ形（値は文字列、未指定のキーは無し）に揃える */
const toQuery = (next: NextQuery): ParsedUrlQuery =>
  Object.fromEntries(
    Object.entries(next)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => [k, Array.isArray(v) ? v : String(v)]),
  );

/** 一覧の絞り込みを URL でなくこの中だけに持つ。モーダルで一覧を出すとき、下のページの URL を変えないために使う */
export function LocalListQueryProvider({
  initialQuery,
  children,
}: {
  initialQuery: Record<string, string>;
  children: ReactNode;
}) {
  const [query, setQuery] = useState<ParsedUrlQuery>(initialQuery);
  const value = useMemo<ListQuery>(() => {
    const set = (next: NextQuery) => setQuery(toQuery(next));
    return {
      query,
      isReady: true,
      push: set,
      replace: set,
      changeVersion: (version) => set({ ...query, version }),
    };
  }, [query]);
  return (
    <ListQueryContext.Provider value={value}>
      {children}
    </ListQueryContext.Provider>
  );
}

/** 一覧の絞り込みの読み書き。LocalListQueryProvider の外では URL のクエリを使う */
export function useListQuery(): ListQuery {
  const local = useContext(ListQueryContext);
  const router = useRouter();
  const fromUrl = useMemo<ListQuery>(
    () => ({
      query: router.query,
      isReady: router.isReady,
      push: (query) =>
        void router.push({ query }, undefined, { shallow: true }),
      replace: (query) =>
        void router.replace({ query }, undefined, { shallow: true }),
      changeVersion: (version) =>
        void router.push({
          pathname: router.pathname,
          query: { ...router.query, version },
        }),
    }),
    [router],
  );
  return local ?? fromUrl;
}
