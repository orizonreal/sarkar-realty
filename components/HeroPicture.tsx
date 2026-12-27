import media from "@/content/media.generated.json";
import { sourceSet as set } from "@/components/Picture";

/** The home page picture. Phones get their own upright crop. */
export function HeroPicture({ alt }: { alt: string }) {
  const { wide, phone } = media.hero;
  // The crop is 686px wide, so upright screens a little wider use the full picture instead
  const upright = "(max-width: 686px) and (orientation: portrait)";
  // As wide as the screen, or wider when a tall screen crops it: 85% of the height at 3:2
  const across = "max(100vw, 128vh)";
  return (
    <picture className="contents">
      <source media={upright} type="image/avif" srcSet={set(phone.name, phone.widths, "avif")} sizes="100vw" width={phone.width} height={phone.height} />
      <source media={upright} type="image/webp" srcSet={set(phone.name, phone.widths, "webp")} sizes="100vw" width={phone.width} height={phone.height} />
      <source type="image/avif" srcSet={set(wide.name, wide.widths, "avif")} sizes={across} />
      { }
      <img
        src={`/media/${wide.name}-1440.webp`}
        srcSet={set(wide.name, wide.widths, "webp")}
        sizes={across}
        width={1836}
        height={1223}
        alt={alt}
        fetchPriority="high"
        decoding="sync"
        className="absolute inset-0 size-full object-cover min-[1837px]:left-auto min-[1837px]:w-[1836px] object-[50%_62%] max-md:portrait:object-[100%_40%] max-[687px]:portrait:object-[50%_40%]"
        data-hero
      />
    </picture>
  );
}
