import type { Metadata } from "next";
import { Suspense } from "react";
import { PostDetail } from "@/components/community/PostDetail";

export const metadata: Metadata = { title: "Session · The Lineup" };

async function Body({ params }: { params: PageProps<"/lineup/post/[id]">["params"] }) {
  const { id } = await params;
  return <PostDetail id={id} />;
}

export default function PostPage({ params }: PageProps<"/lineup/post/[id]">) {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" aria-busy="true" />}>
      <Body params={params} />
    </Suspense>
  );
}
