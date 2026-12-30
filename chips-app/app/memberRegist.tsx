"use client";

import { useEffect, useRef, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

type Row = { id: number; value: string };

export default function MemberRegist() {
  const [mounted, setMounted] = useState(false);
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

  return (
    <div>
      <h1>Member Regist</h1>
      <div>
        <div><span>Member Name : </span><div><input type="text" /></div></div>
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
      </div>
    </div>
  );
}
