import { Suspense } from "react";
import { StaffVisitorDetail } from "@/components/screens/staff/StaffVisitorDetail";

export const metadata = { title: "Visitor" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <StaffVisitorDetail />
    </Suspense>
  );
}
