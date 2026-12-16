export interface GalleryDraftListProps {
  previews: { key: string; src: string }[];
}

/** アップロード前の画像のサムネイル */
export default function GalleryDraftList({ previews }: GalleryDraftListProps) {
  return (
    <ul className="grid grid-cols-4 gap-2">
      {previews.map((p) => (
        <li key={p.key}>
          {/* eslint-disable-next-line @next/next/no-img-element -- 手元の画像のプレビュー（blob:） */}
          <img
            src={p.src}
            alt=""
            className="aspect-square w-full rounded-md border border-bpim-border object-cover"
          />
        </li>
      ))}
    </ul>
  );
}
