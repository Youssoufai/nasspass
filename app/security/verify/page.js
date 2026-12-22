import { Suspense } from "react";
import { VerifyVisitor } from "@/components/screens/security/VerifyVisitor";

export const metadata = { title: "Verify Visitor" };

export default function Page() {
  return (
    <Suspense fallback={null}>
      <VerifyVisitor />
    </Suspense>
  );
}
