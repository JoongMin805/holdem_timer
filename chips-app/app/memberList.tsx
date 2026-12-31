"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Player = { name: string; score: number };
type RecordItem = { date: string; players: Player[] };

export default function MemberList() {
  const router = useRouter();
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetch("/api/members")
      .then((res) => res.json())
      .then((data) => {
        if (active) setRecords(data.records ?? []);
      })
      .catch(() => {
        if (active) setRecords([]);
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
      <h1>Daily Score</h1>
      {loading ? (
        <p>불러오는 중...</p>
      ) : records.length === 0 ? (
        <p>등록된 회원이 없습니다.</p>
      ) : (
        <div>
          {records.map((record) => (
            <div key={record.date}>
              <div>
                <button
                  type="button"
                  onClick={() => router.push(`/memberRegist?date=${record.date}`)}
                >
                  <span>날짜: </span>
                  <span>{record.date}</span>
                </button>
              </div>
              <ul>
                {record.players.map((player) => (
                  <li key={player.name}>
                    <span>{player.name}</span>
                    <span>점수 : {player.score}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
        <button className="ranking" type="button" onClick={() => router.push("/memberRegist")}>
          점수 등록
        </button>
        <div>
          <button className="btn" type="button" onClick={() => router.push("/")}>
            메인
          </button>
        </div>
    </div>
  );
}
