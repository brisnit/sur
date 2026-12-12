import { AppShell } from "@/components/shell/AppShell";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
