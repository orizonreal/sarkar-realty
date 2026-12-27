import { guides } from "@/content/guides";
import { GuideTiles } from "@/components/GuideTiles";

/** Six icon links to the short guides about property words. */
export const Basics = () => <GuideTiles guides={guides.filter((g) => g.onHome)} />;
