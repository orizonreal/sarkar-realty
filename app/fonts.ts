import localFont from "next/font/local";

// Marcellus (SIL Open Font License): headings, to match the logo. One weight.
// It has no rupee sign, so prices always use Anek Latin.
export const marcellus = localFont({
  src: "./fonts/Marcellus-latin.woff2",
  weight: "400",
  variable: "--font-marcellus",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

// Anek Latin (SIL Open Font License), cut to weight 400-700, width 75-100 and the characters we use.
export const anek = localFont({
  src: "./fonts/AnekLatin-core.woff2",
  weight: "400 700",
  variable: "--font-anek",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
});

// The rupee sign lives in a separate 1 KB file.
export const rupee = localFont({
  src: "./fonts/AnekLatin-rupee.woff2",
  weight: "400 700",
  variable: "--font-rupee",
  display: "swap",
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "75% 100%" },
    { prop: "unicode-range", value: "U+20B9" },
  ],
});
