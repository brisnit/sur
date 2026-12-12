import type { Metadata } from "next";

export const metadata: Metadata = { title: "Community guidelines", description: "How The Lineup works: respect, safety, secret spots, younger members and fair rewards." };

const SECTIONS: { title: string; points: string[] }[] = [
  {
    title: "Be the person you'd want in the lineup",
    points: ["Be kind in posts and comments. No harassment, hate, threats or pile-ons.", "Respect locals and local rules. Share waves, share trails, share the bowl.", "Credit whoever shot the photo or clip."],
  },
  {
    title: "Safety over spectacle",
    points: [
      "Don't post anything that encourages reckless behavior, trespassing, or riding beyond your ability.",
      "Challenges and rewards are never based on size, speed or risk. Bigger isn't better here.",
      "Wipeouts are welcome. Injuries aren't content.",
      "If someone is in danger, contact local emergency services first.",
    ],
  },
  {
    title: "Secret spots stay secret",
    points: ["Tag a general region — a town or coastline — never an exact spot.", "We strip GPS data from every upload and remove coordinates and map links from captions and regions.", "Moderators will ask for changes if a post gives away a sensitive location."],
  },
  {
    title: "Only post what's yours to post",
    points: ["You took it, or you have permission to share it.", "Anyone clearly identifiable is OK with being posted — especially kids.", "No brand logos or music you don't have rights to in clips we might feature."],
  },
  {
    title: "Younger members",
    points: [
      "Members aged 13–17 can post and join challenges with extra protections on by default.",
      "Their hometown, café and post regions are never shown publicly, and comments on their posts are off.",
      "Their posts aren't surfaced in Local or Trending feeds.",
      "Rewards involving meeting adults in person aren't available to them.",
    ],
  },
  {
    title: "How review works",
    points: [
      "Every post is reviewed before it's public. Until then only you can see it.",
      "Moderators can approve, ask for changes, or decline — with a reason.",
      "Recognitions like Clip of the Week are chosen by people, not algorithms.",
      "Report anything that breaks these guidelines from the ••• menu on a post. Reports are confidential.",
    ],
  },
  {
    title: "Fair rewards",
    points: ["Each post, event, order and challenge can only earn points once.", "Post rewards are capped each week to discourage farming.", "Accounts that game the system can lose points or access.", "All reward values are proposed and may change before launch."],
  },
];

export default function GuidelinesPage() {
  return (
    <div className="container-x max-w-4xl pb-20 pt-10">
      <p className="label text-accent-text">The Lineup</p>
      <h1 className="display display-xl mt-2 leading-[0.8]">Community guidelines</h1>
      <p className="lede mt-4">Short version: be kind, be safe, keep spots secret, credit people, and post what&apos;s yours.</p>
      <ol className="mt-12 space-y-12">
        {SECTIONS.map((s, i) => (
          <li key={s.title} className="grid gap-4 border-t border-line-strong pt-6 md:grid-cols-[120px_1fr]">
            <span className="numeral text-5xl text-muted">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="display text-4xl leading-none">{s.title}</h2>
              <ul className="mt-4 space-y-2 text-lg">
                {s.points.map((p) => (
                  <li key={p} className="flex gap-3">
                    <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-sunrise" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-16 text-sm text-muted">Draft guidelines for this concept, for review by Sur before launch.</p>
    </div>
  );
}
