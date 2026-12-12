import type { Metadata } from "next";

export const metadata: Metadata = { title: "Offline" };

/** Served by the service worker when a navigation fails without a network connection. */
export default function OfflinePage() {
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-espresso px-6 text-center text-paper">
      <div>
        <p className="label text-sunrise">No signal</p>
        <h1 className="display mt-3 text-[clamp(3.5rem,14vw,8rem)] leading-[0.82]">
          Out past
          <br />
          the break.
        </h1>
        <p className="mx-auto mt-5 max-w-sm text-paper/75">You&apos;re offline. Pages you&apos;ve already visited still work. Your Ritual Club card, usual order and saved items are on this device.</p>
        {/* A full reload is intentional here: it retries the network. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn btn-primary mt-8">
          Try again
        </a>
      </div>
    </main>
  );
}
