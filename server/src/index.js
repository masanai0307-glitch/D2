// 로컬 개발용 진입점 (Vercel에서는 api/index.js가 사용됨)
import app from "./app.js";
import { connect } from "./db.js";

const { PORT = 4000 } = process.env;
try {
  await connect();
} catch (err) {
  console.error("DB 연결 실패:", err.message);
  process.exit(1);
}
console.log("MongoDB 연결 완료");
app.listen(PORT, () => console.log(`API 서버: http://localhost:${PORT}`));
