import { connection, NextResponse } from "next/server";

import { getDb } from "@/lib/mongodb";

type MemberDoc = {
  name: string;
  joinDate: string | null;
  score: number;
};

export async function GET() {
  await connection();

  const db = await getDb();
  const members = await db
    .collection<MemberDoc>("members")
    .find({}, { projection: { _id: 0, name: 1, joinDate: 1, score: 1 } })
    .sort({ name: 1 })
    .toArray();

  return NextResponse.json({ members });
}

export async function POST(request: Request) {
  const body = await request.json();
  const names = body?.names;

  if (!Array.isArray(names)) {
    return NextResponse.json(
      { error: "names 배열이 필요합니다." },
      { status: 400 },
    );
  }

  const cleaned = Array.from(
    new Set(
      names
        .filter((name): name is string => typeof name === "string")
        .map((name) => name.trim())
        .filter((name) => name.length > 0),
    ),
  );

  if (cleaned.length === 0) {
    return NextResponse.json({ error: "저장할 이름이 없습니다." }, { status: 400 });
  }

  const joinDate = typeof body?.joinDate === "string" ? body.joinDate : null;

  const db = await getDb();
  const collection = db.collection<MemberDoc>("members");

  // 이름을 기준으로 없으면 추가, 있으면 가입일을 수정합니다. (점수는 최초 저장 시에만 0으로 초기화)
  await Promise.all(
    cleaned.map((name) =>
      collection.updateOne(
        { name },
        {
          $set: { name, joinDate },
          $setOnInsert: { score: 0 },
        },
        { upsert: true },
      ),
    ),
  );

  return NextResponse.json({ saved: cleaned });
}
