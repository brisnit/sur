"use client";

import { Heart, Minus, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { menuItemById, modifierGroups } from "@/content/menu";
import { describeSelection, money, normalizeSelection, unitPrice } from "@/lib/pricing";
import { actions, requireMember } from "@/lib/store";
import type { DrinkSelection } from "@/lib/types";
import { MenuThumb } from "./MenuThumb";

export type CustomizerTarget = {
  selection: DrinkSelection;
  /** When editing a line already in the cart. */
  lineId?: string;
  /** Contextual heading, e.g. "Kai's usual". */
  context?: string;
};

/** Bottom sheet (mobile) / side panel (desktop) for building one drink. */
export function DrinkCustomizer({ target, onClose, unavailable }: { target: CustomizerTarget | null; onClose: () => void; unavailable?: boolean }) {
  return (
    <Sheet open={Boolean(target)} onClose={onClose} title={target ? menuItemById(target.selection.menuItemId)?.name ?? "Customize" : "Customize"}>
      {target && <CustomizerBody key={`${target.lineId ?? ""}${target.selection.menuItemId}${target.context ?? ""}`} target={target} onDone={onClose} unavailable={unavailable} />}
    </Sheet>
  );
}

function CustomizerBody({ target, onDone, unavailable }: { target: CustomizerTarget; onDone: () => void; unavailable?: boolean }) {
  const item = menuItemById(target.selection.menuItemId)!;
  const [sel, setSel] = useState<DrinkSelection>(() => normalizeSelection(target.selection));
  const norm = useMemo(() => normalizeSelection(sel), [sel]);
  const price = unitPrice(norm);
  const summary = describeSelection(norm);
  const has = (g: string) => item.modifiers.includes(g);
  const patch = (p: Partial<DrinkSelection>) => setSel((s) => ({ ...s, ...p }));

  const submit = () => {
    if (target.lineId) actions.replaceDrink(target.lineId, norm);
    else actions.addDrink(norm);
    onDone();
  };

  return (
    <div className="pb-2">
      <div className="flex gap-4">
        <MenuThumb item={item} className="h-24 w-24 shrink-0 rounded-sm" />
        <div className="min-w-0">
          {target.context && <p className="label text-accent-text">{target.context}</p>}
          <p className="mt-1 text-sm text-muted">{item.description}</p>
          <p className="numeral mt-2 text-3xl">{money(price)}</p>
        </div>
      </div>

      {item.temps.length > 1 && (
        <Group label="Hot or iced">
          <Segmented
            value={norm.temperature!}
            options={item.temps.map((t) => ({ id: t, label: t === "iced" ? "Iced" : "Hot" }))}
            onChange={(v) => patch({ temperature: v as "hot" | "iced" })}
          />
        </Group>
      )}
      {has("size") && <SingleGroup groupId="size" value={norm.size} onChange={(v) => patch({ size: v })} />}
      {has("milk") && <SingleGroup groupId="milk" value={norm.milk} onChange={(v) => patch({ milk: v })} />}
      {has("shots") && (
        <Group label="Espresso shots" hint={`${money(modifierGroups.shots.options[0].price)} per extra shot`}>
          <Stepper value={norm.shots!} min={modifierGroups.shots.min ?? 1} max={modifierGroups.shots.max ?? 5} onChange={(n) => patch({ shots: n })} label="shots" />
        </Group>
      )}
      {has("sweetness") && <SingleGroup groupId="sweetness" value={norm.sweetness} onChange={(v) => patch({ sweetness: v })} />}
      {has("syrups") && (
        <Group label="Syrups" hint="Pick any">
          <div className="flex flex-wrap gap-2">
            {modifierGroups.syrups.options.map((o) => {
              const on = norm.syrups?.includes(o.id) ?? false;
              return (
                <button key={o.id} type="button" className="chip" aria-pressed={on} onClick={() => patch({ syrups: on ? norm.syrups!.filter((x) => x !== o.id) : [...(norm.syrups ?? []), o.id] })}>
                  {o.label} <span className="opacity-60">+{money(o.price)}</span>
                </button>
              );
            })}
          </div>
        </Group>
      )}
      {has("ice") && norm.temperature === "iced" && <SingleGroup groupId="ice" value={norm.ice} onChange={(v) => patch({ ice: v })} />}
      {has("warm") && <SingleGroup groupId="warm" value={norm.notes?.includes("Not warmed") ? "as-is" : "warmed"} onChange={(v) => patch({ notes: v === "as-is" ? "Not warmed" : undefined })} />}

      <Group label="Notes for the bar" hint="Optional · 140 characters">
        <input className="field" maxLength={140} value={sel.notes ?? ""} onChange={(e) => patch({ notes: e.target.value })} placeholder="e.g. Extra foam, please" />
      </Group>

      <div className="mt-6 flex items-center justify-between border-t rule pt-5">
        <Stepper value={norm.quantity} min={1} max={20} onChange={(n) => patch({ quantity: n })} label="quantity" />
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => requireMember("Save favorites to reorder in one tap.", () => actions.saveFavorite(norm, `${summary.label}${summary.detail !== "As it comes" ? ` · ${summary.detail.split(" · ").slice(0, 2).join(", ")}` : ""}`))}
        >
          <Heart className="h-4 w-4" /> Save favorite
        </button>
      </div>
      <p className="mt-3 text-sm text-muted">{summary.detail}</p>
      <button type="button" className="btn btn-primary mt-5 w-full justify-between" onClick={submit} disabled={unavailable}>
        <span>{unavailable ? "Not available at this café" : target.lineId ? "Update item" : "Add to order"}</span>
        <span className="numeral text-lg">{money(price * norm.quantity)}</span>
      </button>
    </div>
  );
}

function Group({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-6">
      <legend className="mb-2.5 flex w-full items-baseline justify-between">
        <span className="label">{label}</span>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

function SingleGroup({ groupId, value, onChange }: { groupId: string; value?: string; onChange: (v: string) => void }) {
  const g = modifierGroups[groupId];
  return (
    <Group label={g.label}>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={g.label}>
        {g.options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className="chip aria-checked:bg-ink aria-checked:text-paper aria-checked:border-ink" onClick={() => onChange(o.id)}>
            {o.label}
            {o.price > 0 && <span className="opacity-60">+{money(o.price)}</span>}
          </button>
        ))}
      </div>
    </Group>
  );
}

function Segmented({ value, options, onChange }: { value: string; options: { id: string; label: string }[]; onChange: (v: string) => void }) {
  return (
    <div className="inline-grid grid-flow-col rounded-full border border-line-strong p-1" role="radiogroup">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={`label rounded-full px-5 py-2 transition-colors ${value === o.id ? "bg-ink text-paper" : "hover:bg-ink/5"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex items-center rounded-full border border-line-strong" role="group" aria-label={`Adjust ${label}`}>
      <button type="button" className="grid h-10 w-10 place-items-center rounded-full disabled:opacity-30" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`Fewer ${label}`}>
        <Minus className="h-4 w-4" />
      </button>
      <output className="numeral w-8 text-center text-xl" aria-live="polite">
        {value}
      </output>
      <button type="button" className="grid h-10 w-10 place-items-center rounded-full disabled:opacity-30" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`More ${label}`}>
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
