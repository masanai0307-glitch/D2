async function request(url, options) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "요청에 실패했습니다");
  return data;
}

export const listTasks = (status) =>
  request(`/api/tasks${status ? `?status=${status}` : ""}`);
export const createTask = (body) =>
  request("/api/tasks", { method: "POST", body: JSON.stringify(body) });
export const updateStatus = (id, status) =>
  request(`/api/tasks/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
