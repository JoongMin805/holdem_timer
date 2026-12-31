import { Suspense } from "react";

import MemberRegist from "../memberRegist";

export default function MemberRegistPage() {
  return (
    <Suspense fallback={null}>
      <MemberRegist />
    </Suspense>
  );
}
