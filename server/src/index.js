import express from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { Task, STATUSES, PRIORITIES } from "./Task.js";

const app = express();
app.use(express.json());

// 상태 전이 규칙: 한 단계 앞으로 / 한 단계 뒤로만 허용
const idx = (s) => STATUSES.indexOf(s);
const canTransition = (from, to) => Math.abs(idx(from) - idx(to)) === 1;

const createSchema = z.object({
  title: z.string().trim().min(1, "제목을 입력하세요").max(200),
  description: z.string().max(5000).optional().default(""),
  priority: z.enum(PRIORITIES).optional().default("normal"),
  dueDate: z.string().date().nullable().optional(),
});
const statusSchema = z.object({ status: z.enum(STATUSES) });

const validId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ error: "잘못된 ID입니다" });
  next();
};

app.post("/api/tasks", async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: parsed.error.issues[0].message });
  const task = await Task.create(parsed.data);
  res.status(201).json(task);
});

app.get("/api/tasks", async (req, res) => {
  const filter = {};
  if (req.query.status) {
    if (!STATUSES.includes(req.query.status))
      return res.status(400).json({ error: "잘못된 상태 값입니다" });
    filter.status = req.query.status;
  }
  const tasks = await Task.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json(tasks);
});

app.get("/api/tasks/:id", validId, async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: "요청을 찾을 수 없습니다" });
  res.json(task);
});

app.patch("/api/tasks/:id/status", validId, async (req, res) => {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ error: "잘못된 상태 값입니다" });
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: "요청을 찾을 수 없습니다" });
  if (!canTransition(task.status, parsed.data.status))
    return res
      .status(400)
      .json({ error: `${task.status} → ${parsed.data.status} 변경은 허용되지 않습니다` });
  task.status = parsed.data.status;
  await task.save();
  res.json(task);
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "서버 오류가 발생했습니다" });
});

const { MONGODB_URI, PORT = 4000 } = process.env;
if (!MONGODB_URI) {
  console.error("MONGODB_URI가 없습니다. server/.env 파일을 확인하세요.");
  process.exit(1);
}
await mongoose.connect(MONGODB_URI);
console.log("MongoDB 연결 완료");
app.listen(PORT, () => console.log(`API 서버: http://localhost:${PORT}`));
