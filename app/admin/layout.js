import { Suspense } from "react";
import { AppShell, FullScreenLoader } from "@/components/layout/AppShell";

export default function AdminLayout({ children }) {
  // AppShell reads the pathname; on dynamic routes that is only known at request time.
  return (
    <Suspense fallback={<FullScreenLoader />}>
      <AppShell role="admin">{children}</AppShell>
    </Suspense>
  );
}
