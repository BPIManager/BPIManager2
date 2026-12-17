import type { Judge } from "@/types/videoAnalysis/domain";

/** 小節のグラフで下から積む順（失点の大きいものを下に） */
export const LOSS_ORDER: Judge[] = ["poor", "bd", "gd", "gr"];
