"use client";

import { useRouter } from "next/navigation";

export default function MemberList() {
  const router = useRouter();

  return (
    <div>
      <h1>Member List</h1>
        <ul>
          <li><span>홍길동</span><span>점수 : 100</span></li>
          <li><span>홍길동</span><span>점수 : 100</span></li>
          <li><span>홍길동</span><span>점수 : 100</span></li>
        </ul>
        <button className="ranking" type="button" onClick={() => router.push("/memberRegist")}>
          회원 등록
        </button>
    </div>
  );
}
