import mongoose from "mongoose";

export const STATUSES = ["requested", "in_progress", "done"];
export const PRIORITIES = ["low", "normal", "high"];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 5000 },
    priority: { type: String, enum: PRIORITIES, default: "normal" },
    status: { type: String, enum: STATUSES, default: "requested" },
    dueDate: { type: Date, default: null },
  },
  { timestamps: true }
);

taskSchema.index({ status: 1, createdAt: -1 });

export const Task = mongoose.model("Task", taskSchema);
