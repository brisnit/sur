"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Award, Check, ExternalLink, Flag, ShieldAlert, Star, Undo2, X } from "lucide-react";
import { Photo } from "@/components/media/Photo";
import { NEEDS_NOTE, RECOGNITIONS, type ModerationAction } from "@/lib/admin-ops";
import { relative } from "@/lib/format";
import { can } from "@/lib/roles";
import { allPosts, useDemo, useHydrated } from "@/lib/store";
import type { CommunityPost, PostStatus } from "@/lib/types";
import { moderate } from "./api";
import { AdminHead, useStaff } from "./ConsoleChrome";

const TABS: { id: string; label: string; statuses: PostStatus[] }[] = [
  { id: "pending", label: "Needs review", statuses: ["pending"] },
  { id: "changes", label: "Changes requested", statuses: ["changes_requested"] },
  { id: "approved", label: "Live", statuses: ["approved"] },
  { id: "closed", label: "Rejected & removed", statuses: ["rejected", "removed"] },
];

const statusTone: Record<PostStatus, string> = {
  draft: "bg-ink/10",
  pending: "bg-sunrise text-espresso",
  changes_requested: "bg-lowers/40",
  approved: "bg-kelp text-paper",
  rejected: "bg-rust text-paper",
  removed: "bg-ink text-paper",
};

export function ModerationQueue() {
  const s = useDemo();
  const hydrated = useHydrated();
  const [tab, setTab] = useState("pending");
  const posts = useMemo(() => (hydrated ? allPosts(s) : []), [hydrated, s]);
  const openReports = hydrated ? s.reports.filter((r) => r.status === "open") : [];
  const current = TABS.find((t) => t.id === tab)!;
  const list = posts.filter((p) => current.statuses.includes(p.status)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <>
      <AdminHead kicker="Community" title="Moderation">
        <p className="max-w-sm text-sm text-muted">Nothing reaches a public feed until it&apos;s approved here. Members see your note when you request changes or decline.</p>
      </AdminHead>
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Queue">
        {TABS.map((t) => {
          const n = posts.filter((p) => t.statuses.includes(p.status)).length;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`chip`}>
              {t.label} <span className="ml-1 opacity-70">{hydrated ? n : "–"}</span>
            </button>
          );
        })}
      </div>
      {!hydrated ? (
        <div className="h-64 animate-pulse rounded-sm bg-ink/5" aria-busy="true" />
      ) : list.length === 0 ? (
        <p className="rounded-sm border border-dashed border-line-strong p-10 text-center text-muted">
          {tab === "pending" ? "Queue's clear. Submit a post from the Lineup (Drop a clip) to see it land here." : "Nothing here."}
        </p>
      ) : (
        <ul className="grid gap-5 xl:grid-cols-2">
          {list.slice(0, 40).map((p) => (
            <ModerationCard key={p.id} post={p} reports={openReports.filter((r) => r.postId === p.id).length} />
          ))}
        </ul>
      )}
    </>
  );
}

function ModerationCard({ post, reports }: { post: CommunityPost; reports: number }) {
  const staff = useStaff();
  const [mode, setMode] = useState<ModerationAction | null>(null);
  const [note, setNote] = useState("");
  const [recognition, setRecognition] = useState<string>(RECOGNITIONS[0]);
  const [busy, setBusy] = useState(false);
  const mayModerate = can(staff.role, "community.moderate");
  const mayFeature = can(staff.role, "community.feature");

  async function go(action: ModerationAction) {
    if ((NEEDS_NOTE.includes(action) || action === "recognize") && mode !== action) {
      setMode(action);
      return;
    }
    setBusy(true);
    const ok = await moderate({ postId: post.id, action, currentStatus: post.status, note: note.trim() || undefined, recognition: action === "recognize" ? recognition : undefined });
    setBusy(false);
    if (ok) {
      setMode(null);
      setNote("");
    }
  }

  const noteId = `note-${post.id}`;
  return (
    <li className="grid overflow-hidden rounded-sm border border-line-strong bg-paper sm:grid-cols-[180px_1fr]">
      <div className="relative aspect-square bg-ink/5 sm:aspect-auto">
        {post.localImage ? (
          <Image src={post.localImage} alt="" fill unoptimized className="object-cover" />
        ) : post.media[0] ? (
          <Photo id={post.media[0]} alt="" className="absolute inset-0" sizes="180px" />
        ) : (
          <div className="grid h-full place-items-center p-4 text-center text-sm text-muted">Text story</div>
        )}
        <span className={`label absolute left-2 top-2 rounded-full px-2 py-1 text-[10px] ${statusTone[post.status]}`}>{post.status.replace("_", " ")}</span>
      </div>
      <div className="flex min-w-0 flex-col p-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <strong>{post.authorName}</strong>
          <span className="text-muted">@{post.author}</span>
          <span className="text-muted">· {relative(post.createdAt)}</span>
          {post.minorAccount && <span className="label rounded-full bg-lowers/40 px-2 py-0.5 text-[10px]">Under 18</span>}
          {reports > 0 && (
            <span className="label flex items-center gap-1 rounded-full bg-rust/15 px-2 py-0.5 text-[10px] text-rust">
              <Flag className="h-3 w-3" aria-hidden /> {reports} report{reports > 1 ? "s" : ""}
            </span>
          )}
        </div>
        <p className="mt-2 line-clamp-3">{post.caption}</p>
        {post.story && <p className="mt-1 line-clamp-2 text-sm text-muted">{post.story}</p>}
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <Meta k="Sport" v={post.sport} />
          <Meta k="Region" v={post.region || "—"} />
          <Meta k="Audience" v={post.visibility} />
          <Meta k="Credit" v={post.credit || "Self"} />
          {post.challenge && <Meta k="Challenge" v={post.challenge} />}
          {post.recognition && <Meta k="Recognition" v={post.recognition} />}
        </dl>
        {post.status === "pending" && (
          <p className="mt-3 flex items-start gap-1.5 text-xs text-muted">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> Check: no exact spot names or coordinates, no faces of minors without consent, credit is right, nothing that rewards reckless risk.
          </p>
        )}

        {mode && (
          <div className="mt-4 rounded-sm bg-ink/5 p-3">
            {mode === "recognize" ? (
              <>
                <label htmlFor={`rec-${post.id}`} className="label mb-1 block">
                  Recognition
                </label>
                <select id={`rec-${post.id}`} className="field" value={recognition} onChange={(e) => setRecognition(e.target.value)}>
                  {RECOGNITIONS.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </>
            ) : null}
            <label htmlFor={noteId} className="label mb-1 mt-2 block">
              {NEEDS_NOTE.includes(mode) ? "Note to the member (required)" : "Note (optional)"}
            </label>
            <textarea id={noteId} className="field min-h-20" maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} placeholder={mode === "request_changes" ? "e.g. Please swap the spot name for a general region." : ""} />
            <div className="mt-2 flex gap-2">
              <button type="button" className="btn btn-ink btn-sm" disabled={busy || (NEEDS_NOTE.includes(mode) && !note.trim())} onClick={() => go(mode)}>
                {busy ? "Saving…" : "Confirm"}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMode(null)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          {mayModerate && (post.status === "pending" || post.status === "changes_requested") && (
            <>
              <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => go("approve")}>
                <Check className="h-4 w-4" aria-hidden /> Approve
              </button>
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => go("request_changes")}>
                Request changes
              </button>
              <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => go("reject")}>
                <X className="h-4 w-4" aria-hidden /> Decline
              </button>
            </>
          )}
          {post.status === "approved" && (
            <>
              {mayFeature && (
                <>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => go("recognize")}>
                    <Award className="h-4 w-4" aria-hidden /> Recognize
                  </button>
                  {!post.staffPick && (
                    <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => go("staff_pick")}>
                      <Star className="h-4 w-4" aria-hidden /> Staff pick
                    </button>
                  )}
                </>
              )}
              {mayModerate && (
                <button type="button" className="btn btn-ghost btn-sm text-rust" disabled={busy} onClick={() => go("remove")}>
                  Remove
                </button>
              )}
            </>
          )}
          {mayModerate && post.status === "removed" && (
            <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => go("restore")}>
              <Undo2 className="h-4 w-4" aria-hidden /> Restore
            </button>
          )}
          <Link href={`/lineup/post/${post.id}`} className="btn btn-ghost btn-sm ml-auto" target="_blank">
            Open <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">(opens in a new tab)</span>
          </Link>
        </div>
      </div>
    </li>
  );
}

function Meta({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-1.5">
      <dt className="text-muted">{k}</dt>
      <dd className="truncate font-medium">{v}</dd>
    </div>
  );
}
