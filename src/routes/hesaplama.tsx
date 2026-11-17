import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteLayout, PageHero } from "@/components/site/SiteLayout";
import { MATERIALS, SHAPES, weightKg, type ShapeId } from "@/lib/metal";

export const Route = createFileRoute("/hesaplama")({
  head: () => ({
    meta: [
      { title: "Metal Ağırlık Hesaplama | Hilal Alüminyum" },
      { name: "description", content: "Alüminyum ve çinko için levha, çubuk, boru ve kutu profil ağırlık hesaplayıcı." },
      { property: "og:title", content: "Metal Ağırlık Hesaplama | Hilal Alüminyum" },
      { property: "og:description", content: "Alüminyum ve çinko malzemeleri için online metal ağırlık hesaplayıcı." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});

function Page() {
  const [mat, setMat] = useState<string>(MATERIALS[0].id);
  const [shape, setShape] = useState<ShapeId>("levha");
  const [vals, setVals] = useState<Record<string, number>>({});
  const [length, setLength] = useState(1000);
  const [qty, setQty] = useState(1);
  const density = MATERIALS.find((m) => m.id === mat)!.density;
  const s = SHAPES.find((x) => x.id === shape)!;
  const kg = weightKg(shape, vals, length, density, qty);
  const perM = weightKg(shape, vals, 1000, density, 1);

  return (
    <SiteLayout>
      <PageHero eyebrow="Araçlar" title="Metal ağırlık hesaplama" text="Malzeme ve kesit tipini seçin, ölçüleri girin; ağırlık anında hesaplansın." />
      <section className="container-x grid gap-8 py-16 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8 bg-card p-8 shadow-card">
          <div>
            <p className="eyebrow mb-3">1 · Malzeme</p>
            <div className="flex flex-wrap gap-2">
              {MATERIALS.map((m) => (
                <button key={m.id} onClick={() => setMat(m.id)} className={`border px-4 py-2 text-sm font-medium transition-colors ${mat === m.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-foreground/40"}`}>
                  {m.label} <span className="font-mono text-xs opacity-70">{m.density}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-3">2 · Kesit</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SHAPES.map((x) => (
                <button key={x.id} onClick={() => { setShape(x.id); setVals({}); }} className={`border px-4 py-3 text-sm font-medium transition-colors ${shape === x.id ? "border-graphite bg-graphite text-graphite-foreground" : "border-border hover:border-foreground/40"}`}>{x.label}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-3">3 · Ölçüler</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {s.fields.map((f) => (
                <div key={f.key} className="space-y-2">
                  <Label>{f.label}</Label>
                  <Input type="number" min={0} step="any" value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: Number(e.target.value) })} />
                </div>
              ))}
              <div className="space-y-2"><Label>Uzunluk (mm)</Label><Input type="number" min={0} value={length} onChange={(e) => setLength(Number(e.target.value))} /></div>
              <div className="space-y-2"><Label>Adet</Label><Input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} /></div>
            </div>
          </div>
        </div>
        <aside className="h-fit bg-graphite p-8 text-graphite-foreground">
          <p className="eyebrow">Sonuç</p>
          <p className="mt-4 font-display text-6xl font-black">{kg.toLocaleString("tr-TR", { maximumFractionDigits: 3 })}<span className="ml-2 text-2xl text-steel">kg</span></p>
          <dl className="mt-8 space-y-3 border-t border-graphite-foreground/10 pt-6 text-sm">
            <div className="flex justify-between"><dt className="text-steel">Metre ağırlığı</dt><dd className="font-mono">{perM.toLocaleString("tr-TR", { maximumFractionDigits: 3 })} kg/m</dd></div>
            <div className="flex justify-between"><dt className="text-steel">Yoğunluk</dt><dd className="font-mono">{density} g/cm³</dd></div>
            <div className="flex justify-between"><dt className="text-steel">Adet</dt><dd className="font-mono">{qty}</dd></div>
          </dl>
        </aside>
      </section>
    </SiteLayout>
  );
}
