import { Suspense } from "react";
import { AdminVisitorDetail } from "@/components/screens/admin/AdminVisitors";

export const metadata = { title: "Visitor" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <AdminVisitorDetail />
    </Suspense>
  );
}
