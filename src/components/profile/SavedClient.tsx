"use client";

import Link from "next/link";
import { FilmCard, PostCard, ProductCard, StoryCard } from "@/components/cards";
import { productBySlug } from "@/content/products";
import { storyBySlug } from "@/content/stories";
import { videoBySlug } from "@/content/watch";
import { allPosts, useDemo, useHydrated } from "@/lib/store";
import { canViewPost } from "@/lib/visibility";

export function SavedClient() {
  const s = useDemo();
  const hydrated = useHydrated();
  if (!hydrated) return <div className="min-h-[60vh]" aria-busy="true" />;
  const keys = s.saved;
  const ids = (prefix: string) => keys.filter((k) => k.startsWith(`${prefix}:`)).map((k) => k.slice(prefix.length + 1));
  const films = ids("video").map(videoBySlug).filter((v) => v !== undefined);
  const stories = ids("story").map(storyBySlug).filter((v) => v !== undefined);
  const products = ids("product").map(productBySlug).filter((v) => v !== undefined);
  const viewer = { handle: s.profile.handle, role: "member" as const, following: s.follows.filter((f) => f.startsWith("member:")).map((f) => f.slice(7)) };
  const posts = ids("post")
    .map((id) => allPosts(s).find((p) => p.id === id))
    .filter((p) => p !== undefined && canViewPost(p, viewer) && !s.blocked.includes(p.author));

  if (!keys.length)
    return (
      <div className="container-x py-16">
        <h1 className="display display-l">Saved</h1>
        <p className="mt-3 max-w-md text-muted">Tap the bookmark on any film, story, session or product to keep it here.</p>
        <Link href="/watch" className="btn btn-primary mt-8">
          Browse Sur TV
        </Link>
      </div>
    );

  return (
    <div className="container-x pb-20 pt-10">
      <h1 className="display display-l">Saved</h1>
      <p className="mt-2 text-muted">{keys.length} saved items, on this device.</p>
      {films.length > 0 && (
        <Group title="Films">
          <div className="grid gap-4 md:grid-cols-3">
            {films.map((v) => (
              <FilmCard key={v.slug} video={v} size="m" />
            ))}
          </div>
        </Group>
      )}
      {posts.length > 0 && (
        <Group title="Sessions">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {posts.map((p) => (
              <PostCard key={p!.id} post={p!} />
            ))}
          </div>
        </Group>
      )}
      {stories.length > 0 && (
        <Group title="Stories">
          <div className="grid gap-6 md:grid-cols-3">
            {stories.map((st) => (
              <StoryCard key={st.slug} story={st} />
            ))}
          </div>
        </Group>
      )}
      {products.length > 0 && (
        <Group title="Products">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </Group>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="label-lg mb-5 border-b border-line-strong pb-2">{title}</h2>
      {children}
    </section>
  );
}
