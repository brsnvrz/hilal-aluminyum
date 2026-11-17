// Metal weight calculator. Dimensions in mm, length in mm, result in kg.
export const MATERIALS = [
  { id: "aluminyum", label: "Alüminyum", density: 2.7 },
  { id: "cinko", label: "Çinko", density: 7.14 },
] as const;

export type ShapeId = "levha" | "yuvarlak" | "kare" | "boru" | "kutu" | "altigen";

export const SHAPES: { id: ShapeId; label: string; fields: { key: string; label: string }[] }[] = [
  { id: "levha", label: "Levha / Lama", fields: [{ key: "a", label: "Genişlik (mm)" }, { key: "t", label: "Kalınlık (mm)" }] },
  { id: "yuvarlak", label: "Yuvarlak Çubuk", fields: [{ key: "d", label: "Çap (mm)" }] },
  { id: "kare", label: "Kare Çubuk", fields: [{ key: "a", label: "Kenar (mm)" }] },
  { id: "boru", label: "Boru", fields: [{ key: "d", label: "Dış Çap (mm)" }, { key: "t", label: "Et Kalınlığı (mm)" }] },
  { id: "kutu", label: "Kutu Profil", fields: [{ key: "a", label: "Genişlik (mm)" }, { key: "b", label: "Yükseklik (mm)" }, { key: "t", label: "Et Kalınlığı (mm)" }] },
  { id: "altigen", label: "Altıgen Çubuk", fields: [{ key: "a", label: "Anahtar Ağzı (mm)" }] },
];

/** Cross-section area in mm² */
export function sectionArea(shape: ShapeId, v: Record<string, number>): number {
  const { a = 0, b = 0, d = 0, t = 0 } = v;
  switch (shape) {
    case "levha": return a * t;
    case "yuvarlak": return (Math.PI * d * d) / 4;
    case "kare": return a * a;
    case "boru": return t * 2 > d ? 0 : (Math.PI * (d * d - (d - 2 * t) ** 2)) / 4;
    case "kutu": return t * 2 > Math.min(a, b) ? 0 : a * b - (a - 2 * t) * (b - 2 * t);
    case "altigen": return (Math.sqrt(3) / 2) * a * a;
  }
}

/** Weight in kg for given qty. density g/cm³, length mm */
export function weightKg(shape: ShapeId, v: Record<string, number>, lengthMm: number, density: number, qty = 1): number {
  const volumeCm3 = (sectionArea(shape, v) * lengthMm) / 1000;
  return (volumeCm3 * density * qty) / 1000;
}
