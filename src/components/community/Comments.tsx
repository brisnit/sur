"use client";

import { useState } from "react";
import { Reply } from "lucide-react";
import { relative } from "@/lib/format";
import { actions, useDemo, useHydrated } from "@/lib/store";
import type { Comment } from "@/lib/types";

export function Comments({ threadKey, seed = [], title = "Comments" }: { threadKey: string; seed?: Comment[]; title?: string }) {
  const s = useDemo();
  const hydrated = useHydrated();
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const local = hydrated ? s.comments[threadKey] ?? [] : [];
  const all = [...seed, ...local].filter((c) => !s.blocked.includes(c.author));
  const repliesFor = (c: Comment) => [...(c.replies ?? []), ...(hydrated ? s.comments[`reply:${c.id}`] ?? [] : [])];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    actions.addComment(threadKey, body, replyTo?.id);
    setBody("");
    setReplyTo(null);
  };

  return (
    <section aria-labelledby={`c-${threadKey}`}>
      <h2 id={`c-${threadKey}`} className="label-lg">
        {title} · {all.length}
      </h2>
      <ul className="mt-4 space-y-5">
        {all.map((c) => (
          <li key={c.id}>
            <CommentBody c={c} onReply={() => setReplyTo(c)} />
            {repliesFor(c).length > 0 && (
              <ul className="ml-6 mt-3 space-y-3 border-l rule pl-4">
                {repliesFor(c).map((r) => (
                  <li key={r.id}>
                    <CommentBody c={r} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
        {all.length === 0 && <li className="text-sm text-muted">No comments yet. Be the first — keep it kind.</li>}
      </ul>
      <form onSubmit={submit} className="mt-6">
        {replyTo && (
          <p className="label mb-2 flex items-center gap-2 text-muted">
            Replying to @{replyTo.author}
            <button type="button" className="underline" onClick={() => setReplyTo(null)}>
              cancel
            </button>
          </p>
        )}
        <label htmlFor={`cbox-${threadKey}`} className="sr-only">
          Add a comment
        </label>
        <div className="flex gap-2">
          <input id={`cbox-${threadKey}`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={500} placeholder={replyTo ? "Write a reply…" : "Add a comment…"} className="field" />
          <button className="btn btn-ink shrink-0" disabled={!body.trim()}>
            Post
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">Be kind. Comments follow the <a href="/guidelines" className="underline">Community Guidelines</a>.</p>
      </form>
    </section>
  );
}

function CommentBody({ c, onReply }: { c: Comment; onReply?: () => void }) {
  return (
    <div>
      <p className="text-sm">
        <span className="font-semibold">@{c.author}</span> <span className="text-muted">· {relative(c.createdAt)}</span>
      </p>
      <p className="mt-0.5">{c.body}</p>
      {onReply && (
        <button onClick={onReply} className="label mt-1 inline-flex items-center gap-1 text-muted hover:text-fg">
          <Reply className="h-3 w-3" /> Reply
        </button>
      )}
    </div>
  );
}
