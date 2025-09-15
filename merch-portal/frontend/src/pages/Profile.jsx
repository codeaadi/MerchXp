
import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { toast } from "react-toastify";

const Profile = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders/my");
      setOrders(res.data);
    } catch (err) {
      toast.error("Failed to fetch orders");
    }
  };

  const payOrders = async (orderIds, totalAmount) => {
    try {
      const res = await API.post(`/payments/create-order`, { orderIds });
      const { order_id, amount, currency, key } = res.data;

      const options = {
        key,
        amount,
        currency,
        name: "Merch Portal",
        description: "Order Payment",
        order_id,
        handler: async function (response) {
          try {
            await API.post(`/payments/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderIds,
            });
            toast.success("Payment successful! 🎉");
            fetchOrders();
          } catch (err) {
            console.error("Payment verification failed:", err);
            toast.error("Payment verification failed");
          }
        },
        prefill: {
          name: "Your Customer",
          email: "customer@example.com",
          contact: "9999999999",
        },
        theme: { color: "#3399cc" },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Failed to initiate payment:", err);
      toast.error("Failed to initiate payment");
    }
  };

  const unpaidOrders = orders.filter((o) => o.status !== "paid");
  const totalUnpaidAmount = unpaidOrders.reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>My Orders</h1>

      {unpaidOrders.length > 0 && (
        <div style={{ marginBottom: "25px", textAlign: "right" }}>
          <h3>Total Pending: ₹{totalUnpaidAmount}</h3>
          <button
            onClick={() => payOrders(unpaidOrders.map((o) => o._id), totalUnpaidAmount)}
            style={{
              padding: "10px 20px",
              background: "#f39c12",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Pay All Pending Orders
          </button>
        </div>
      )}

      {orders.length === 0 ? (
        <p style={{ textAlign: "center" }}>No orders yet</p>
      ) : (
        orders.map((order) => (
          <div
            key={order._id}
            style={{
              border: "1px solid #eee",
              borderRadius: "8px",
              padding: "15px",
              marginBottom: "15px",
              backgroundColor: order.bulk ? "#fef5e7" : "#f9f9f9",
              boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>
                Order #{order._id}
                {order.bulk && (
                  <span
                    style={{
                      background: "#f39c12",
                      color: "#fff",
                      padding: "3px 8px",
                      borderRadius: "5px",
                      fontSize: "0.85rem",
                      marginLeft: "10px",
                    }}
                  >
                    Bulk Order
                  </span>
                )}
              </h3>
              {order.status !== "paid" && (
                <button
                  onClick={() => payOrders([order._id], order.totalPrice)}
                  style={{
                    padding: "6px 12px",
                    background: "#2193b0",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Pay Now
                </button>
              )}
            </div>

            <p>Status: {order.status}</p>
            <p>Total: ₹{order.totalPrice}</p>
            <p>Paid: {order.status === "paid" ? "✅ Yes" : "❌ No"}</p>

            <div style={{ marginTop: "10px" }}>
              {order.products.map((p) => (
                <p key={p._id} style={{ margin: "3px 0" }}>
                  {p.product?.name} — {p.quantity} pcs
                </p>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Profile;











