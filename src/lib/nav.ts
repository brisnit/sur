export const primaryNav = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  { href: "/watch", label: "Watch", match: (p: string) => p.startsWith("/watch") },
  { href: "/order", label: "Order", match: (p: string) => p.startsWith("/order") },
  { href: "/lineup", label: "The Lineup", match: (p: string) => p.startsWith("/lineup") },
  { href: "/shop", label: "Shop", match: (p: string) => p.startsWith("/shop") || p.startsWith("/bag") },
] as const;

export const menuGroups = [
  {
    title: "Discover",
    links: [
      { href: "/athletes", label: "The Sur Crew", hint: "Athletes" },
      { href: "/sports", label: "Sports", hint: "Surf to snow" },
      { href: "/events", label: "Events", hint: "Show up" },
      { href: "/explore", label: "Explore", hint: "Map & conditions" },
      { href: "/journal", label: "Sur Journal", hint: "Stories" },
    ],
  },
  {
    title: "Coffee",
    links: [
      { href: "/locations", label: "Cafés", hint: "Five locations" },
      { href: "/shop/finder", label: "Find Your Ritual", hint: "Coffee finder" },
      { href: "/shop/subscribe", label: "Subscriptions", hint: "Roaster's Club" },
      { href: "/club", label: "The Ritual Club", hint: "Rewards" },
    ],
  },
  {
    title: "You",
    links: [
      { href: "/profile", label: "My Sur", hint: "Profile" },
      { href: "/saved", label: "Saved", hint: "Films & stories" },
      { href: "/notifications", label: "Notifications", hint: "Updates" },
      { href: "/profile/settings", label: "Settings", hint: "Privacy" },
    ],
  },
  {
    title: "Sur",
    links: [
      { href: "/about", label: "About Sur", hint: "Since 2015" },
      { href: "/guidelines", label: "Community Guidelines", hint: "Be kind" },
      { href: "/credits", label: "Media Credits", hint: "Attribution" },
    ],
  },
] as const;
