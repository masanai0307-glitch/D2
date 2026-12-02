import mongoose from "mongoose";

// 서버리스 인스턴스가 재사용될 때 연결도 재사용 (연결이 계속 쌓이는 것을 방지)
let connecting = null;
export function connect() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!connecting) {
    if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI 환경변수가 없습니다");
    connecting = mongoose.connect(process.env.MONGODB_URI).catch((err) => {
      connecting = null;
      throw err;
    });
  }
  return connecting;
}
