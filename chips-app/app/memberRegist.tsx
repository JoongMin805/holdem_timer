"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

type Row = { id: number; name: string; score: string };
type Player = { name: string; score: number };
type RecordItem = { date: string; players: Player[] };

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const parseDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export default function MemberRegist() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dateParam = searchParams.get("date");
  const [mounted, setMounted] = useState(false);
  const [joinDate, setJoinDate] = useState<Date | null>(null);
  const [rows, setRows] = useState<Row[]>([{ id: 1, name: "", score: "" }]);
  const nextIdRef = useRef(2);

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (dateParam) {
        try {
          const res = await fetch("/api/members");
          const data = await res.json();
          const record: RecordItem | undefined = (data.records ?? []).find(
            (item: RecordItem) => item.date === dateParam,
          );

          if (active && record) {
            setJoinDate(parseDate(record.date));
            const loaded = record.players.map((player) => ({
              id: nextIdRef.current++,
              name: player.name,
              score: String(player.score),
            }));
            setRows(
              loaded.length > 0 ? loaded : [{ id: nextIdRef.current++, name: "", score: "" }],
            );
            setMounted(true);
            return;
          }
        } catch {
          // 불러오기 실패 시 신규 등록으로 진행
        }
      }

      if (active) {
        setJoinDate(new Date());
        setMounted(true);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [dateParam]);

  const handleRowChange = (id: number, field: "name" | "score", value: string) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handleAddRow = (id: number) => {
    const newRow: Row = { id: nextIdRef.current++, name: "", score: "" };
    setRows((prev) => {
      const index = prev.findIndex((row) => row.id === id);
      const next = [...prev];
      next.splice(index + 1, 0, newRow);
      return next;
    });
  };

  const handleSave = async () => {
    if (!joinDate) {
      window.alert("날짜를 선택하세요.");
      return;
    }

    const players = rows
      .map((row) => ({ name: row.name.trim(), score: Number(row.score) || 0 }))
      .filter((player) => player.name.length > 0);

    if (players.length === 0) {
      window.alert("등록할 이름을 입력하세요.");
      return;
    }

    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: formatDate(joinDate), players }),
      });

      const data = await res.json();

      if (!res.ok) {
        window.alert(data?.error ?? "저장에 실패했습니다.");
        return;
      }

      window.alert(`${data.saved.length}명의 참여자를 저장했습니다.`);
      setRows([{ id: nextIdRef.current++, name: "", score: "" }]);
    } catch {
      window.alert("저장 중 오류가 발생했습니다.");
    }
  };

  return (
    <div>
      <h1>참여자</h1>
      <div>
        <div>
          <span>날짜 : </span>
          <div>
            {mounted && (
              <DatePicker
                selected={joinDate}
                onChange={(date: Date | null) => setJoinDate(date)}
                dateFormat="yyyy-MM-dd"
                placeholderText="날짜를 선택하세요"
              />
            )}
          </div>
        </div>
        <div>
          {rows.map((row) => (
            <div key={row.id}>
              <div>
                <span>이름 : </span>
                <input
                  type="text"
                  value={row.name}
                  onChange={(e) => handleRowChange(row.id, "name", e.target.value)}
                />
              </div>
              <div>
                <span>점수 : </span>
                <input
                  type="text"
                  value={row.score}
                  onChange={(e) => handleRowChange(row.id, "score", e.target.value)}
                />
              </div>
              <button className="btn" type="button" onClick={() => handleAddRow(row.id)}>
                추가
              </button>
            </div>
          ))}
        </div>
        <div>
          <button className="btn" type="button" onClick={handleSave}>
            저장
          </button>
        </div>
        <div>
          <button className="btn" type="button" onClick={() => router.push("/memberList")}>
            목록
          </button>
        </div>
      </div>
    </div>
  );
}
