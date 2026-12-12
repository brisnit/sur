"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Download, LogOut, ShieldCheck, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Sheet } from "@/components/ui/Sheet";
import { actions, getState, requireMember, useDemo, useHydrated } from "@/lib/store";

const profileSchema = z.object({
  name: z.string().trim().min(1, "Add a name").max(40),
  hometown: z.string().trim().max(48),
  bio: z.string().trim().max(160, "Keep it under 160 characters"),
});
type ProfileForm = z.infer<typeof profileSchema>;

const PRIVACY: { k: keyof ReturnType<typeof getState>["profile"]["publicFields"]; label: string; sub: string }[] = [
  { k: "clips", label: "Approved posts on my profile", sub: "Your approved public posts appear on your member page." },
  { k: "hometown", label: "Hometown", sub: "Shown as a town only, never an address." },
  { k: "interests", label: "Interests", sub: "The sports you picked." },
  { k: "favoriteCafe", label: "Favorite café", sub: "Which Sur you call home." },
  { k: "favoriteDrink", label: "Your usual", sub: "Lets people Drink What You Drink." },
  { k: "following", label: "Who you follow", sub: "Off by default." },
];
const NOTIFS: { k: keyof ReturnType<typeof getState>["profile"]["notificationPrefs"]; label: string }[] = [
  { k: "orders", label: "Order status" },
  { k: "events", label: "Event reminders" },
  { k: "community", label: "Post reviews, comments & recognitions" },
  { k: "drops", label: "Product drops" },
  { k: "films", label: "New films" },
];

export function SettingsClient() {
  const s = useDemo();
  const hydrated = useHydrated();
  const router = useRouter();
  const [del, setDel] = useState(false);
  const [confirm, setConfirm] = useState("");
  const { register, handleSubmit, formState } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: { name: s.profile.name, hometown: s.profile.hometown, bio: s.profile.bio },
  });

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;
  if (!s.signedIn)
    return (
      <div className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
        <div>
          <h1 className="display display-l">Sign in to manage settings.</h1>
          <button type="button" className="btn btn-primary mt-8" onClick={() => requireMember("Sign in to manage your settings.", () => {})}>
            Sign in
          </button>
        </div>
      </div>
    );

  const exportData = () => {
    const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `sur-demo-data-${s.profile.handle}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container-x max-w-3xl pb-20 pt-8">
      <Link href="/profile" className="label inline-flex items-center gap-1.5 text-muted hover:text-[var(--fg)]">
        <ArrowLeft className="h-4 w-4" /> My Sur
      </Link>
      <h1 className="display display-l mt-3">Settings</h1>

      <Section title="Profile">
        <form
          onSubmit={handleSubmit((v) => {
            actions.updateProfile(v);
          })}
          className="grid gap-4"
          noValidate
        >
          <Field label="Display name" error={formState.errors.name?.message}>
            <input className="field" {...register("name")} aria-invalid={Boolean(formState.errors.name)} />
          </Field>
          <Field label="Hometown (town or region only)" error={formState.errors.hometown?.message}>
            <input className="field" {...register("hometown")} />
          </Field>
          <Field label="Bio" error={formState.errors.bio?.message}>
            <textarea className="field min-h-24" {...register("bio")} aria-invalid={Boolean(formState.errors.bio)} />
          </Field>
          <div className="flex items-center gap-3">
            <button type="submit" className="btn btn-ink">
              Save profile
            </button>
            {formState.isSubmitSuccessful && <span className="text-sm text-kelp" role="status">Saved.</span>}
          </div>
        </form>
      </Section>

      <Section title="Privacy" sub="Control what other members see on your profile.">
        <ul className="divide-y divide-line">
          {PRIVACY.map((p) => (
            <Toggle key={p.k} label={p.label} sub={p.sub} checked={s.profile.publicFields[p.k]} onChange={(v) => actions.updateProfile({ publicFields: { ...s.profile.publicFields, [p.k]: v } })} disabled={s.profile.isMinor && (p.k === "hometown" || p.k === "favoriteCafe")} />
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">Sur never shows your exact location, and photo GPS data is stripped on upload.</p>
      </Section>

      <Section title="Younger members" sub="Protections for members aged 13–17.">
        <div className="rounded-sm bg-paper p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="h-4 w-4 text-kelp" aria-hidden /> When a member is under 18:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted">
            <li>Hometown, favorite café and post regions are never shown publicly.</li>
            <li>Their posts are excluded from Local and Trending feeds.</li>
            <li>Comments on their posts are turned off.</li>
            <li>They can&apos;t be tagged by other members, and there are no direct messages on Sur.</li>
            <li>Rewards that involve meeting adults in person, like athlete meetups, can&apos;t be redeemed.</li>
          </ul>
        </div>
        <ul className="mt-3">
          <Toggle label="Preview as an under-18 member (demo)" sub="Turns the protections on for this demo account so you can see them." checked={s.profile.isMinor} onChange={(v) => actions.updateProfile({ isMinor: v, publicFields: v ? { ...s.profile.publicFields, hometown: false, favoriteCafe: false } : s.profile.publicFields })} />
        </ul>
      </Section>

      <Section title="Notifications">
        <ul className="divide-y divide-line">
          {NOTIFS.map((n) => (
            <Toggle key={n.k} label={n.label} checked={s.profile.notificationPrefs[n.k]} onChange={(v) => actions.updateProfile({ notificationPrefs: { ...s.profile.notificationPrefs, [n.k]: v } })} />
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">Push and email delivery are production integrations; in this demo notifications appear in your inbox only.</p>
      </Section>

      <Section title="Blocked accounts">
        {s.blocked.length ? (
          <ul className="divide-y divide-line">
            {s.blocked.map((h) => (
              <li key={h} className="flex items-center justify-between py-3">
                <span>@{h}</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => actions.unblock(h)}>
                  Unblock
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">You haven&apos;t blocked anyone.</p>
        )}
      </Section>

      <Section title="Your data">
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn btn-ghost" onClick={exportData}>
            <Download className="h-4 w-4" /> Download my data
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              actions.signOut();
              router.push("/");
            }}
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
          <button type="button" className="btn btn-ghost text-rust" onClick={() => setDel(true)}>
            <Trash2 className="h-4 w-4" /> Delete account
          </button>
        </div>
      </Section>

      <Sheet open={del} onClose={() => setDel(false)} title="Delete your account?" variant="center">
        <p>This permanently deletes your profile, posts, favorites, passport stamps and points. Orders are kept only as required for tax records.</p>
        <p className="mt-3 text-sm text-muted">In production, deletion runs server-side with a 30-day recovery window. In this demo it clears all demo data on this device.</p>
        <label className="mt-5 block">
          <span className="label mb-1.5 block">Type DELETE to confirm</span>
          <input className="field" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
        </label>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn btn-ghost" onClick={() => setDel(false)}>
            Keep my account
          </button>
          <button
            type="button"
            className="btn btn-ink"
            disabled={confirm !== "DELETE"}
            onClick={() => {
              actions.reset();
              actions.signOut();
              setDel(false);
              router.push("/");
            }}
          >
            Delete account
          </button>
        </div>
      </Sheet>
    </div>
  );
}

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="mt-12" aria-label={title}>
      <h2 className="display border-b border-line-strong pb-2 text-3xl">{title}</h2>
      {sub && <p className="mt-2 text-sm text-muted">{sub}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label mb-1.5 block">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-rust">{error}</span>}
    </label>
  );
}

function Toggle({ label, sub, checked, onChange, disabled }: { label: string; sub?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span>
        <span className="block font-medium">{label}</span>
        {sub && <span className="block text-sm text-muted">{sub}</span>}
        {disabled && <span className="block text-xs text-kelp">Locked off while under-18 protections are on.</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked && !disabled}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-40 ${checked && !disabled ? "bg-kelp" : "bg-ink/20"}`}
      >
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-paper shadow transition-transform ${checked && !disabled ? "translate-x-6" : "translate-x-1"}`} />
      </button>
    </li>
  );
}
