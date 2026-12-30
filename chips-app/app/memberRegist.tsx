"use client";

import { useEffect, useRef, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

type Row = { id: number; value: string };

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export default function MemberRegist() {
  const [mounted, setMounted] = useState(false);
  const [name, setName] = useState("");
  const [joinDate, setJoinDate] = useState<Date | null>(null);
  const [rows, setRows] = useState<Row[]>([{ id: 1, value: "" }]);
  const nextIdRef = useRef(2);

  useEffect(() => {
    setJoinDate(new Date());
    setMounted(true);
  }, []);

  const handleRowChange = (id: number, value: string) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, value } : row)));
  };

  const handleAddRow = (id: number) => {
    const newRow: Row = { id: nextIdRef.current++, value: "" };
    setRows((prev) => {
      const index = prev.findIndex((row) => row.id === id);
      const next = [...prev];
      next.splice(index + 1, 0, newRow);
      return next;
    });
  };

  const handleSave = async () => {
    const names = [name, ...rows.map((row) => row.value)];

    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          names,
          joinDate: joinDate ? formatDate(joinDate) : null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        window.alert(data?.error ?? "저장에 실패했습니다.");
        return;
      }

      window.alert(`${data.saved.length}명의 회원을 저장했습니다.`);
      setName("");
      setRows([{ id: nextIdRef.current++, value: "" }]);
    } catch {
      window.alert("저장 중 오류가 발생했습니다.");
    }
  };

  return (
    <div>
      <h1>Member Regist</h1>
      <div>
        <div><span>Member Name : </span><div><input type="text" value={name} onChange={(e) => setName(e.target.value)} /></div></div>
        <div>
          <span>Join Date : </span>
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
              <input
                type="text"
                value={row.value}
                onChange={(e) => handleRowChange(row.id, e.target.value)}
              />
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
      </div>
    </div>
  );
}
