"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { roleLabels, rolePermissions } from "@/lib/roles";
import type { Role } from "@/lib/types";

const STAFF: Role[] = ["super_admin", "administrator", "editor", "community_moderator", "cafe_manager"];
const schema = z.object({
  name: z.string().trim().min(1, "Add your name for the audit log.").max(40),
  role: z.enum(STAFF as [Role, ...Role[]]),
  passcode: z.string().min(1, "Enter the passcode."),
});
type Form = z.infer<typeof schema>;

export function LoginForm({ demo }: { demo: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, control, formState } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { name: "", role: "community_moderator", passcode: "" } });
  const role = useWatch({ control, name: "role" });
  const { errors, isSubmitting } = formState;

  async function onSubmit(v: Form) {
    setError(null);
    const res = await fetch("/api/admin/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return setError(data.error ?? "Couldn't sign in.");
    const next = params.get("next");
    router.replace(next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <h2 className="display text-5xl leading-none">Sign in</h2>
      <div>
        <label htmlFor="name" className="label mb-1.5 block">
          Your name
        </label>
        <input id="name" className="field" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-e" : undefined} {...register("name")} />
        {errors.name && (
          <p id="name-e" className="mt-1 text-sm text-rust">
            {errors.name.message}
          </p>
        )}
      </div>
      <fieldset>
        <legend className="label mb-1.5">Role {demo && "(demo)"}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {STAFF.map((r) => (
            <label key={r} className={`flex cursor-pointer items-center gap-2 rounded-sm border p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink text-sm transition-colors ${role === r ? "border-ink bg-ink text-paper" : "border-line-strong hover:border-ink"}`}>
              <input type="radio" value={r} className="sr-only" {...register("role")} />
              {roleLabels[r]}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Can: {rolePermissions[role].filter((p) => p !== "admin.access").join(", ").replaceAll(".", " ")}</p>
      </fieldset>
      <div>
        <label htmlFor="passcode" className="label mb-1.5 block">
          Passcode
        </label>
        <input id="passcode" type="password" className="field" autoComplete="current-password" aria-invalid={Boolean(errors.passcode)} {...register("passcode")} />
        {errors.passcode && <p className="mt-1 text-sm text-rust">{errors.passcode.message}</p>}
      </div>
      {error && (
        <p className="rounded-sm bg-rust/10 p-3 text-sm text-rust" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary w-full" disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : "Enter the staff portal"}
      </button>
    </form>
  );
}
