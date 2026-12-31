"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Member = { name: string; score: number };

export default function MemberTotal() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"name" | "score" | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/members")
      .then((res) => res.json())
      .then((data) => {
        if (active) setMembers(data.members ?? []);
      })
      .catch(() => {
        if (active) setMembers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const sorted =
    sortBy === null
      ? members
      : [...members].sort((a, b) =>
          sortBy === "name"
            ? a.name.localeCompare(b.name, "ko")
            : b.score - a.score,
        );

  return (
    <div>
      <h1>Member Total</h1>
      {loading ? (
        <p>불러오는 중...</p>
      ) : sorted.length === 0 ? (
        <p>등록된 회원이 없습니다.</p>
      ) : (
        <div>
          {sorted.map((member) => (
            <div key={member.name}>
              {member.name} 회원의 총 점수 : {member.score}
            </div>
          ))}
        </div>
      )}
      <div>
        <button type="button" onClick={() => setSortBy("name")}>이름순</button>
        <button type="button" onClick={() => setSortBy("score")}>점수순</button>
      </div>
      <div>
          <button className="btn" type="button" onClick={() => router.push("/memberList")}>
            목록
          </button>
        </div>
    </div>
  );
}
