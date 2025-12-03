// backend/src/models/eventModel.js
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, required: true },
    date: { type: Date, required: true },
    venue: { type: String, required: true },

    package: { type: String },
    cost: { type: String },
    color: { type: String, default: "blue" },

    status: { type: String, default: "pending" },

    customerName: { type: String, required: true },
    customerPhone: { type: String },
    customerEmail: { type: String, required: true },
    customerAddress: { type: String },

    notes: { type: String },
    services: [{ type: String }],

    lastReminderDate: { type: Date, default: null },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);

export default Event;
