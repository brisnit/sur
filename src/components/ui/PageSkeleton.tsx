/** Layout-matched fallback for detail routes whose content depends on the URL param. */
export function DetailSkeleton({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className={`flex min-h-[80svh] items-end ${tone === "dark" ? "bg-espresso" : "bg-sand/40"}`}>
        <div className="container-x w-full space-y-4 pb-[calc(var(--tab-h)+2.5rem)] lg:pb-16">
          <div className="skeleton h-3 w-40 rounded-full opacity-40" />
          <div className="skeleton h-16 w-3/4 max-w-3xl rounded opacity-40" />
          <div className="skeleton h-4 w-1/2 max-w-xl rounded-full opacity-40" />
        </div>
      </div>
      <div className="container-x grid gap-4 py-12 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton aspect-[4/3] rounded" />
        ))}
      </div>
    </div>
  );
}
