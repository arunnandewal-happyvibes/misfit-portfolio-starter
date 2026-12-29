// Themes change layout and character. Palettes change color. Fonts change type.
// Any theme works with any palette and any font.
//
// New palette: copy one below, then run `npm test`, which checks that its text is readable.
// New theme: add it here and add a `.pf[data-theme="your-id"]` block to src/app/portfolio.css.

export const THEMES = [
  { id: "misfit", name: "Misfit", note: "Warm cards and chunky buttons. A safe first choice.", palette: "brick", font: "modern" },
  { id: "editorial", name: "Editorial", note: "Reads like a magazine. Best when your writing leads.", palette: "ink", font: "classic" },
  { id: "terminal", name: "Terminal", note: "Sidebar and sharp lines. Suits technical PMs.", palette: "moss", font: "technical" },
  { id: "gallery", name: "Gallery", note: "Big images first. Pick it if you have good screenshots.", palette: "ocean", font: "modern" },
  { id: "notebook", name: "Notebook", note: "Sketchbook feel for curious, hands-on people.", palette: "marigold", font: "handmade" },
  { id: "poster", name: "Poster", note: "One loud block of color and very large type.", palette: "plum", font: "bold" },
] as const;

export type Palette = { id: string; name: string; bg: string; surface: string; ink: string; muted: string; line: string; accent: string };
export const PALETTES: Palette[] = [
  { id: "brick", name: "Brick", bg: "#faf9f7", surface: "#ffffff", ink: "#1f2937", muted: "#5a6270", line: "#e3e0d9", accent: "#8f3b33" },
  { id: "ink", name: "Ink", bg: "#ffffff", surface: "#f5f5f3", ink: "#121212", muted: "#595959", line: "#d9d9d6", accent: "#121212" },
  { id: "forest", name: "Forest", bg: "#f3f7f1", surface: "#ffffff", ink: "#16261c", muted: "#4f6055", line: "#d3ded0", accent: "#1f6b43" },
  { id: "ocean", name: "Ocean", bg: "#f2f7fb", surface: "#ffffff", ink: "#0f2433", muted: "#4c5f6f", line: "#d0dde7", accent: "#0b5c99" },
  { id: "plum", name: "Plum", bg: "#faf5fb", surface: "#ffffff", ink: "#2a1730", muted: "#65516b", line: "#e4d7e7", accent: "#7a2e8e" },
  { id: "marigold", name: "Marigold", bg: "#fffaf0", surface: "#ffffff", ink: "#2b2111", muted: "#675a41", line: "#eadcbf", accent: "#9a5200" },
  { id: "midnight", name: "Midnight", bg: "#0f1420", surface: "#182030", ink: "#eef1f7", muted: "#a7b1c4", line: "#2c3852", accent: "#8fb4ff" },
  { id: "moss", name: "Moss", bg: "#10140f", surface: "#1a2018", ink: "#ecf2e8", muted: "#a5b29d", line: "#313c2d", accent: "#a8dc6c" },
  { id: "ember", name: "Ember", bg: "#181311", surface: "#241c19", ink: "#f7efea", muted: "#bcaaa1", line: "#40332d", accent: "#ff9b73" },
];

export const FONTS = [
  { id: "modern", name: "Modern", note: "Bricolage Grotesque with Figtree" },
  { id: "classic", name: "Classic", note: "Newsreader with Public Sans" },
  { id: "technical", name: "Technical", note: "IBM Plex Mono with IBM Plex Sans" },
  { id: "friendly", name: "Friendly", note: "Nunito throughout" },
  { id: "bold", name: "Bold", note: "Archivo Black with Work Sans" },
  { id: "handmade", name: "Handmade", note: "Kalam with Mukta" },
] as const;
