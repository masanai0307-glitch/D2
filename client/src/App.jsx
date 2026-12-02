import { useEffect, useState, useCallback } from "react";
import { listTasks, createTask, updateStatus } from "./api.js";

const STATUS = [
  { key: "requested", label: "요청됨" },
  { key: "in_progress", label: "진행중" },
  { key: "done", label: "완료" },
];
const PRIORITY = { low: "낮음", normal: "보통", high: "높음" };
const label = (key) => STATUS.find((s) => s.key === key).label;

function NewTaskForm({ onCreated }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "normal",
    dueDate: "",
  });
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      await createTask({ ...form, dueDate: form.dueDate || null });
      setForm({ title: "", description: "", priority: "normal", dueDate: "" });
      onCreated();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>새 업무 요청</h2>
      <input placeholder="제목" value={form.title} onChange={set("title")} />
      <textarea
        placeholder="설명"
        rows={3}
        value={form.description}
        onChange={set("description")}
      />
      <div className="row">
        <label>
          우선순위
          <select value={form.priority} onChange={set("priority")}>
            {Object.entries(PRIORITY).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          마감일
          <input type="date" value={form.dueDate} onChange={set("dueDate")} />
        </label>
      </div>
      {error && <p className="error">{error}</p>}
      <button type="submit">요청하기</button>
    </form>
  );
}

function TaskItem({ task, onChange }) {
  const i = STATUS.findIndex((s) => s.key === task.status);
  const prev = STATUS[i - 1];
  const next = STATUS[i + 1];

  async function move(to) {
    try {
      await updateStatus(task._id, to.key);
      onChange();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <li className="card task">
      <div className="head">
        <strong>{task.title}</strong>
        <span className={`badge p-${task.priority}`}>{PRIORITY[task.priority]}</span>
        <span className={`badge s-${task.status}`}>{label(task.status)}</span>
      </div>
      {task.description && <p className="desc">{task.description}</p>}
      <div className="meta">
        마감: {task.dueDate ? task.dueDate.slice(0, 10) : "-"} · 등록:{" "}
        {new Date(task.createdAt).toLocaleString("ko-KR")}
      </div>
      <div className="actions">
        {prev && <button className="ghost" onClick={() => move(prev)}>← {prev.label}</button>}
        {next && <button onClick={() => move(next)}>{next.label} →</button>}
      </div>
    </li>
  );
}

export default function App() {
  const [filter, setFilter] = useState("");
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setTasks(await listTasks(filter));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  return (
    <main>
      <h1>업무 요청</h1>
      <NewTaskForm onCreated={load} />
      <div className="tabs">
        <button className={!filter ? "active" : ""} onClick={() => setFilter("")}>전체</button>
        {STATUS.map((s) => (
          <button key={s.key} className={filter === s.key ? "active" : ""} onClick={() => setFilter(s.key)}>
            {s.label}
          </button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      <ul className="list">
        {tasks.map((t) => <TaskItem key={t._id} task={t} onChange={load} />)}
        {!tasks.length && !error && <p className="empty">요청이 없습니다.</p>}
      </ul>
    </main>
  );
}
