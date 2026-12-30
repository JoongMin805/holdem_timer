import { MongoClient, type Db } from "mongodb";

declare global {
  // 개발 중 핫 리로드나 서버리스 재사용 시 커넥션을 재사용하기 위한 전역 캐시
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI 환경변수가 설정되지 않았습니다. chips-app/.env.local 또는 배포 환경(Vercel) 환경변수를 확인하세요.",
    );
  }

  if (!global._mongoClientPromise) {
    global._mongoClientPromise = new MongoClient(uri).connect();
  }

  return global._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB ?? "members";
  return client.db(dbName);
}
