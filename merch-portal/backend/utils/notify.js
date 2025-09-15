// backend/utils/notify.js
import nodemailer from "nodemailer";
import twilio from "twilio";
import dotenv from "dotenv";
import User from "../models/User.js"; // ⬅️ needed to look up user details

dotenv.config();

// --------------------
// Email transporter
// --------------------
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// --------------------
// Twilio client
// --------------------
const twilioClient = new twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// --------------------
// Send Email
// --------------------
export const sendEmail = async (to, subject, text) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
    });
    console.log("Email sent to:", to);
  } catch (err) {
    console.error("Email send error:", err.message);
  }
};

// --------------------
// Send SMS
// --------------------
export const sendSMS = async (to, body) => {
  try {
    await twilioClient.messages.create({
      from: process.env.TWILIO_PHONE,
      to,
      body,
    });
    console.log("SMS sent to:", to);
  } catch (err) {
    console.error("SMS send error:", err.message);
  }
};

// --------------------
// Master Notify Wrapper
// --------------------
export const notify = async ({ userId, type, data }) => {
  try {
    // 1. Find user (must have email + phone in DB)
    const user = await User.findById(userId).select("email phone name");
    if (!user) {
      console.error("Notify error: User not found", userId);
      return;
    }

    // 2. Switch based on notification type
    if (type === "paymentReminder") {
      const subject = "Payment Reminder";
      const text = `Hi ${user.name}, your order ${data.orderId} is still pending. Total: ₹${data.totalPrice}. Please complete the payment.`;

      await sendEmail(user.email, subject, text);
      if (user.phone) {
        await sendSMS(user.phone, text);
      }
    }

    if (type === "deliveryReminder") {
      const subject = "Delivery Reminder";
      const text = `Hi ${user.name}, your order ${data.orderId} will be delivered on ${new Date(
        data.deliveryDate
      ).toLocaleDateString()}.`;

      await sendEmail(user.email, subject, text);
      if (user.phone) {
        await sendSMS(user.phone, text);
      }
    }
  } catch (err) {
    console.error("Notify error:", err.message);
  }
};
