import { connection, NextResponse } from "next/server";

import { getDb } from "@/lib/mongodb";

type Player = {
  name: string;
  score: number;
};

type RecordDoc = {
  date: string;
  players: Player[];
};

export async function GET() {
  await connection();

  const db = await getDb();
  const records = await db
    .collection<RecordDoc>("members")
    .find({}, { projection: { _id: 0, date: 1, players: 1 } })
    .sort({ date: -1 })
    .toArray();

  const dated = records
    .filter((record) => record.date && Array.isArray(record.players))
    .map((record) => ({ date: record.date, players: record.players }));

  // 날짜별로 저장된 점수를 이름 기준으로 합산해 회원 총 점수를 만듭니다.
  const totals = new Map<string, number>();

  for (const record of dated) {
    for (const player of record.players) {
      totals.set(player.name, (totals.get(player.name) ?? 0) + player.score);
    }
  }

  const members = Array.from(totals, ([name, score]) => ({ name, score })).sort(
    (a, b) => a.name.localeCompare(b.name, "ko"),
  );

  return NextResponse.json({ members, records: dated });
}

export async function POST(request: Request) {
  const body = await request.json();

  const date = typeof body?.date === "string" ? body.date : null;
  const players = body?.players;

  if (!date) {
    return NextResponse.json({ error: "날짜가 필요합니다." }, { status: 400 });
  }

  if (!Array.isArray(players)) {
    return NextResponse.json({ error: "players 배열이 필요합니다." }, { status: 400 });
  }

  // 이름 기준 중복 제거 (뒤에 입력한 값 우선)
  const cleaned = new Map<string, number>();

  for (const player of players) {
    const name = typeof player?.name === "string" ? player.name.trim() : "";
    if (!name) continue;

    const score = Number(player?.score);
    cleaned.set(name, Number.isFinite(score) ? score : 0);
  }

  if (cleaned.size === 0) {
    return NextResponse.json({ error: "저장할 이름이 없습니다." }, { status: 400 });
  }

  const db = await getDb();
  const collection = db.collection<RecordDoc>("members");

  // 해당 날짜의 참여자 목록을 폼 내용으로 교체합니다 (수정/삭제 반영).
  const nextPlayers = Array.from(cleaned, ([name, score]) => ({ name, score }));

  await collection.updateOne(
    { date },
    { $set: { date, players: nextPlayers } },
    { upsert: true },
  );

  return NextResponse.json({ saved: nextPlayers.map((player) => player.name) });
}
