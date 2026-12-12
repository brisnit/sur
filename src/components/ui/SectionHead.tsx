import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { SplitHeadline } from "./Reveal";

export function SectionHead({ kicker, title, href, linkLabel = "See all", children, className = "", size = "m" }: { kicker: string; title: string; href?: string; linkLabel?: string; children?: ReactNode; className?: string; size?: "l" | "m" | "s" }) {
  return (
    <div className={`flex flex-col gap-4 md:flex-row md:items-end md:justify-between ${className}`}>
      <div className="max-w-4xl">
        <p className="label mb-3 flex items-center gap-2 text-accent-text">
          <span className="inline-block h-px w-6 bg-current" aria-hidden />
          {kicker}
        </p>
        <h2 className={`display ${size === "l" ? "display-l" : size === "s" ? "display-s" : "display-m"}`}>
          <SplitHeadline text={title} />
        </h2>
        {children && <div className="mt-4 max-w-xl text-muted">{children}</div>}
      </div>
      {href && (
        <Link href={href} className="group label-lg inline-flex shrink-0 items-center gap-2 self-start md:self-end">
          <span className="link-u">{linkLabel}</span>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export function DemoNote({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`label inline-flex items-center gap-2 text-muted ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-sunrise" aria-hidden />
      {children}
    </p>
  );
}
