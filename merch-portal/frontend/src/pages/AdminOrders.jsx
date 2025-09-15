import React, { useEffect, useState } from "react";
import API from "../api/axios";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  const fetchOrders = async () => {
    try {
      const res = await API.get("/orders");
      setOrders(res.data);
    } catch (err) {
      setMessage("Error fetching orders");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/orders/${id}`, { status });
      fetchOrders();
    } catch (err) {
      setMessage("Error updating status");
    }
  };

  return (
    <div>
      <h1>All Orders</h1>
      {message && <p>{message}</p>}
      <ul>
        {orders.map((order) => (
          <li key={order._id} style={{ marginBottom: "10px" }}>
            <strong>Order ID:</strong> {order._id} <br/>
            <strong>User:</strong> {order.user?.name} ({order.user?.email})<br/>
            <strong>Total:</strong> ₹{order.totalPrice}<br/>
            <strong>Status:</strong> {order.status}<br/>
            <button onClick={() => updateStatus(order._id, "shipped")}>Mark as Shipped</button>
            <button onClick={() => updateStatus(order._id, "delivered")}>Mark as Delivered</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AdminOrders;
