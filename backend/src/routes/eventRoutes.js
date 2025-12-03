import express from "express";
import { createEvent, getEvents, updateEvent, deleteEvent, sendEventEmail } from "../controllers/eventController.js";

const router = express.Router();

router.post("/", createEvent);
router.get("/", getEvents);
router.put("/:id", updateEvent);
router.delete("/:id", deleteEvent);
router.post("/send-email", sendEventEmail);

export default router;
