import Event from "../models/eventModel.js";
import { sendEmail } from "../utils/emailSender.js";

// ✅ CREATE EVENT
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      type,
      date,
      venue,
      package: pkg,
      status,
      cost,
      color,
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      notes,
      services,
    } = req.body;

    if (!title || !type || !date || !venue || !customerName || !customerEmail) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    const event = await Event.create({
      title,
      type,
      date,
      venue,
      package: pkg,
      status,
      cost,
      color,
      customerName,
      customerPhone,
      customerEmail,
      customerAddress,
      notes,
      services,
    });

    return res.status(201).json(event);
  } catch (err) {
    console.error("Create event error:", err.message);
    return res.status(500).json({ message: "Failed to create event" });
  }
};

// ✅ GET ALL EVENTS
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    return res.json(events);
  } catch (err) {
    console.error("Get events error:", err.message);
    return res.status(500).json({ message: "Failed to fetch events" });
  }
};

// ✅ UPDATE EVENT
export const updateEvent = async (req, res) => {
  try {
    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.json(updated);
  } catch (err) {
    console.error("Update event error:", err.message);
    return res.status(500).json({ message: "Failed to update event" });
  }
};

// ✅ DELETE EVENT
export const deleteEvent = async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error("Delete event error:", err.message);
    return res.status(500).json({ message: "Failed to delete event" });
  }
};

// ✅ SEND EVENT EMAIL MANUALLY (OPTIONAL)
export const sendEventEmail = async (req, res) => {
  try {
    const { email, subject, message } = req.body;

    if (!email || !subject || !message) {
      return res.status(400).json({ message: "Email, subject and message required" });
    }

    await sendEmail(email, subject, message);

    return res.json({ message: "Email sent successfully" });
  } catch (err) {
    console.error("Send event email error:", err.message);
    return res.status(500).json({ message: "Failed to send email" });
  }
};
