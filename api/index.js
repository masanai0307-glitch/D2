// Vercel 서버리스 함수 진입점: /api/* 요청을 모두 Express 앱이 처리
import app from "../server/src/app.js";
import { connect } from "../server/src/db.js";

export default async function handler(req, res) {
  try {
    await connect();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "데이터베이스에 연결할 수 없습니다" });
    return;
  }
  return app(req, res);
}
