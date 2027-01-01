/** 曲名の表記ゆれになりやすい、空白と記号。DB の検索でも同じものを除く */
export const TITLE_SEPARATORS: readonly string[] = [..." 　-‐−_.．,，、'’!！?？~～〜・/／:："];

/** 曲名から空白と記号を除く。「VOX UP」と「VOXUP」を同じ曲名として探すときに使う */
export const looseTitle = (title: string) => [...title].filter((c) => !TITLE_SEPARATORS.includes(c)).join("");
