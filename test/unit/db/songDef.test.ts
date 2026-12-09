import { describe, it, expect, vi } from "vitest";
import {
  DummyDriver,
  Kysely,
  MysqlAdapter,
  MysqlIntrospector,
  MysqlQueryCompiler,
} from "kysely";
import type { Database } from "@/types/db";

// 接続せずに SQL へコンパイルするだけの Kysely
const compiler = new Kysely<Database>({
  dialect: {
    createAdapter: () => new MysqlAdapter(),
    createDriver: () => new DummyDriver(),
    createIntrospector: (db) => new MysqlIntrospector(db),
    createQueryCompiler: () => new MysqlQueryCompiler(),
  },
});
vi.mock("@/lib/db", () => ({ db: compiler }));

const { currentSongDefIdOf, songDefAsSdBySongId } = await import(
  "@/lib/db/shared/songDef"
);

describe("songDefAsSdBySongId と currentSongDefIdOf", () => {
  it("songId と isCurrent で絞ったうえで、現在有効な defId の最大値の行だけを結合できること", () => {
    const { sql, parameters } = compiler
      .selectFrom("songs as s")
      .leftJoin(songDefAsSdBySongId, (join) =>
        join
          .onRef("sd.songId", "=", "s.songId")
          .on("sd.isCurrent", "=", 1)
          .on("sd.defId", "=", currentSongDefIdOf("s.songId")),
      )
      .select(["s.songId", "sd.wrScore"])
      .compile();

    // songId のインデックスで候補を数行に絞ってから、最新の defId の1行に決める
    expect(sql).toContain(
      "left join `songDef` as `sd` force index (`songId_difficulty`) on `sd`.`songId` = `s`.`songId` and `sd`.`isCurrent` = ? and `sd`.`defId` = (select max(`sd_cur`.`defId`) as `maxDefId` from `songDef` as `sd_cur` where `sd_cur`.`songId` = `s`.`songId` and `sd_cur`.`isCurrent` = ?)",
    );
    expect(sql).not.toContain("group by");
    expect(parameters).toEqual([1, 1]);
  });
});
