"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Member = { name: string; joinDate: string | null; score: number };

export default function MemberList() {
  const router = useRouter();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div>
      <h1>Member List</h1>
      {loading ? (
        <p>불러오는 중...</p>
      ) : members.length === 0 ? (
        <p>등록된 회원이 없습니다.</p>
      ) : (
        <ul>
          {members.map((member) => (
            <li key={member.name}>
              <span>{member.name}</span>
              <span>점수 : {member.score}</span>
            </li>
          ))}
        </ul>
      )}
        <button className="ranking" type="button" onClick={() => router.push("/memberRegist")}>
          회원 등록
        </button>
    </div>
  );
}
