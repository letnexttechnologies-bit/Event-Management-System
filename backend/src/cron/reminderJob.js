import cron from "node-cron";
import Event from "../models/eventModel.js";
import { sendEmail } from "../utils/emailSender.js";

// Runs every 1 minute (testing)
cron.schedule("* * * * *", async () => {
  console.log("⏰ Running reminder check...");

  try {
    const now = new Date();
    now.setSeconds(0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const events = await Event.find();

    for (const ev of events) {
      if (!ev.customerEmail || !ev.date) continue;

      const eventDate = new Date(ev.date);
      eventDate.setHours(0, 0, 0, 0);

      const diffDays = Math.round(
        (eventDate.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
      );

      // Only send if within next 7 days
      if (diffDays >= 0 && diffDays <= 7) {

        // 💥 Prevent sending more than once every 12 hours
        const twelveHours = 12 * 60 * 60 * 1000;

        if (ev.lastReminderDate) {
          const last = new Date(ev.lastReminderDate);

          if ((now.getTime() - last.getTime()) < twelveHours) {
            console.log(`⏸ Skipped (12-hour limit): ${ev.customerEmail}`);
            continue;
          }
        }

        // Email content
        const subject = "🔔 Upcoming Event Reminder";
        const message = `
Hello ${ev.customerName || ""},

This is a reminder that your event:

🎉 Event: ${ev.title}
📅 Date: ${eventDate.toDateString()}
📍 Venue: ${ev.venue || "Not Provided"}

Your event is coming in ${diffDays} day(s).

Regards,
Event Management System
        `;

        await sendEmail(ev.customerEmail, subject, message);

        console.log(`✅ Email sent to: ${ev.customerEmail}`);

        // Update last reminder timestamp
        ev.lastReminderDate = now;
        await ev.save();
      }
    }
  } catch (err) {
    console.error("❌ Reminder job failed:", err.message);
  }
});
