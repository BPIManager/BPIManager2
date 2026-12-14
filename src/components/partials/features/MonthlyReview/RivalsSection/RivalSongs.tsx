import { useState } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ChevronDown } from "lucide-react";
import type { RivalSongHighlight } from "@/types/stats/monthlyReview";
import { SONG_PAGE } from "./constants";
import SongRow from "./SongRow";
import { Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

function RivalSongs({
  songs,
  baseDelay,
}: {
  songs: RivalSongHighlight[];
  baseDelay: number;
}) {
  const [visible, setVisible] = useState(SONG_PAGE);
  const { tFormat } = useTranslation();
  return (
    <Stack
      borderSide="top"
      paddingTop="xl"
      style={{ borderColor: "rgba(255,255,255,0.06)" }}
      gap="md"
      marginTop="xl"
    >
      {songs.slice(0, visible).map((song, j) => (
        <SongRow
          key={song.songId}
          song={song}
          delay={baseDelay + j * 0.05 + 0.15}
        />
      ))}
      {visible < songs.length && (
        <Button
          variant="unstyled"
          onClick={() => setVisible((v) => v + SONG_PAGE)}
          textSize="10px"
          transition="colors"
          marginTop="xs"
          display="flex"
          align="center"
          gap="xs"
          style={{ color: "rgba(255,255,255,0.25)" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.color = "rgba(255,255,255,0.5)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "rgba(255,255,255,0.25)")
          }
          weight="bold"
        >
          <ChevronDown className="h-3 w-3" />
          {tFormat("monthlyReview.rivals.seeMoreSongs", {
            count: String(songs.length - visible),
          })}
        </Button>
      )}
    </Stack>
  );
}

export default RivalSongs;
