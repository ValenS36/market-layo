export interface TimelineBgPreset {
  key: string;
  label: string;
  swatchClass: string;
  canvasClass: string;
  textClass: string;
  subTextClass: string;
}

export const TIMELINE_BG_PRESETS: TimelineBgPreset[] = [
  {
    key: "none",
    label: "Polos",
    swatchClass: "bg-white border-[#CBD5E1]",
    canvasClass: "",
    textClass: "text-[#0F172A]",
    subTextClass: "text-[#475569]",
  },
  {
    key: "vivid-purple",
    label: "Ungu Cerah",
    swatchClass: "bg-[#A855F7]",
    canvasClass: "bg-gradient-to-br from-[#9333EA] to-[#C026D3]",
    textClass: "text-white",
    subTextClass: "text-white/90",
  },
  {
    key: "crimson-rose",
    label: "Merah Mawar",
    swatchClass: "bg-[#E11D48]",
    canvasClass: "bg-gradient-to-br from-[#BE123C] to-[#F43F5E]",
    textClass: "text-white",
    subTextClass: "text-white/90",
  },
  {
    key: "midnight-ink",
    label: "Gelap Elegan",
    swatchClass: "bg-[#0F172A]",
    canvasClass: "bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#334155]",
    textClass: "text-white",
    subTextClass: "text-[#CBD5E1]",
  },
  {
    key: "blue-magenta",
    label: "Neon Biru Ungu",
    swatchClass: "bg-gradient-to-br from-[#2563EB] to-[#EC4899]",
    canvasClass: "bg-gradient-to-br from-[#2563EB] via-[#7C3AED] to-[#EC4899]",
    textClass: "text-white",
    subTextClass: "text-white/90",
  },
  {
    key: "sunset-glow",
    label: "Senja Oranye",
    swatchClass: "bg-gradient-to-br from-[#F97316] to-[#EC4899]",
    canvasClass: "bg-gradient-to-br from-[#F59E0B] via-[#F97316] to-[#EC4899]",
    textClass: "text-white",
    subTextClass: "text-white/95",
  },
  {
    key: "royal-ocean",
    label: "Biru UNSRI",
    swatchClass: "bg-gradient-to-br from-[#1E3A8A] to-[#0EA5E9]",
    canvasClass: "bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#0284C7]",
    textClass: "text-white",
    subTextClass: "text-[#DBEAFE]",
  },
  {
    key: "emerald-fresh",
    label: "Hijau Segar",
    swatchClass: "bg-gradient-to-br from-[#059669] to-[#14B8A6]",
    canvasClass: "bg-gradient-to-br from-[#047857] via-[#059669] to-[#0D9488]",
    textClass: "text-white",
    subTextClass: "text-[#D1FAE5]",
  },
  {
    key: "cosmic-indigo",
    label: "Indigo Malam",
    swatchClass: "bg-gradient-to-br from-[#312E81] to-[#6366F1]",
    canvasClass: "bg-gradient-to-br from-[#1E1B4B] via-[#3730A3] to-[#4F46E5]",
    textClass: "text-white",
    subTextClass: "text-[#E0E7FF]",
  },
];

export const TIMELINE_BG_KEYS = [
  "none",
  "vivid-purple",
  "crimson-rose",
  "midnight-ink",
  "blue-magenta",
  "sunset-glow",
  "royal-ocean",
  "emerald-fresh",
  "cosmic-indigo",
] as const;

export function getTimelineBgPreset(key?: string | null): TimelineBgPreset | null {
  if (!key || key === "none") return null;
  return TIMELINE_BG_PRESETS.find((p) => p.key === key) || null;
}
