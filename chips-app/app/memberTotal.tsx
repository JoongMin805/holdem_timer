"use client";

import { useState } from "react";

type Member = { name: string; score: number };

const MEMBERS: Member[] = [
  { name: "ㄱ", score: 50 },
  { name: "ㅎ", score: 120 },
  { name: "ㅅ", score: 10 },
  { name: "ㅇ", score: 70 },
  { name: "ㅂ", score: 80 },
];

export default function MemberTotal() {
  const [sortBy, setSortBy] = useState<"name" | "score" | null>(null);

  const members =
    sortBy === null
      ? MEMBERS
      : [...MEMBERS].sort((a, b) =>
          sortBy === "name"
            ? a.name.localeCompare(b.name, "ko")
            : b.score - a.score,
        );

  return (
    <div>
      <h1>Member Total</h1>
      <div>
        {members.map((member) => (
          <div key={member.name}>
            {member.name} 회원의 총 점수 : {member.score}
          </div>
        ))}
      </div>
      <div>
        <button type="button" onClick={() => setSortBy("name")}>이름순</button>
        <button type="button" onClick={() => setSortBy("score")}>점수순</button>
      </div>
    </div>
  );
}
