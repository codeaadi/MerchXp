import Order from "../models/Order.js";
import { notify } from "./notify.js";

/**
 * Periodically sends reminders:
 * 1. Payment reminders for pending orders
 * 2. Delivery reminders for upcoming deliveries
 */
export const scheduleOrderReminders = () => {
  // Run every 1 hour
  setInterval(async () => {
    try {
      const now = new Date();

      // -----------------------
      // Payment reminders
      // -----------------------
      const pendingOrders = await Order.find({ status: "pending" }).populate("user", "name email");
      for (const order of pendingOrders) {
        // Example: send reminder 24h after order creation
        const hoursSinceOrder = (now - order.createdAt) / (1000 * 60 * 60);
        if (hoursSinceOrder >= 24) {
          notify({
            userId: order.user._id,
            type: "paymentReminder",
            data: { orderId: order._id, totalPrice: order.totalPrice },
          });
        }
      }

      // -----------------------
      // Delivery reminders
      // -----------------------
      const upcomingDeliveries = await Order.find({
        status: "shipped",
        deliveryDate: { $gte: now, $lte: new Date(now.getTime() + 24 * 60 * 60 * 1000) }, // within next 24h
      }).populate("user", "name email");

      for (const order of upcomingDeliveries) {
        notify({
          userId: order.user._id,
          type: "deliveryReminder",
          data: { orderId: order._id, deliveryDate: order.deliveryDate },
        });
      }

    } catch (err) {
      console.error("Scheduler error:", err.message);
    }
  }, 1000 * 60 * 60); // every 1 hour
};