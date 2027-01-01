import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Check local originals before build. Missing or unreadable artwork falls back to the name.
const panels = {};
for (const file of ["srijan.webp", "dtc.png", "majestique.png", "sugam.webp", "diamond.svg", "purti.svg"]) {
  try {
    const logo = sharp(await readFile("public/partners/" + file));
    const { format, width, height } = await logo.metadata();
    if (!file.endsWith("." + format)) throw Error("Unexpected format");
    const { data } = await logo.resize(130, 52, { fit: "inside" }).toColourspace("srgb").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let light = 0;
    let visible = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 80) continue;
      visible++;
      if (Math.min(data[i], data[i + 1], data[i + 2]) > 215) light++;
    }
    if (!visible) throw Error("Empty image");
    if (format !== "svg" && width < 130 && height < 52) console.warn(file, "Low resolution", width, height);
    panels[file] = file === "majestique.png" || light > visible * 0.9 ? "dark" : "white";
  } catch (err) {
    console.warn("Using developer name for", file, err.code ?? err.message);
  }
}
await writeFile("public/partners/logos.json", JSON.stringify(panels, null, 2) + "\n");
