
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";

const Cart = () => {
  const [cart, setCart] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem("cart")) || [];
    setCart(savedCart);
  }, []);

  const updateQuantity = (id, qty) => {
    const updated = cart.map((item) =>
      item._id === id ? { ...item, quantity: qty } : item
    );
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const removeItem = (id) => {
    const updated = cart.filter((item) => item._id !== id);
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  // ------------------------
  // Place normal order
  // ------------------------
  const placeOrder = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      toast.error("Please login/register to place an order");
      navigate("/login", { state: { from: "/cart" } });
      return;
    }
    if (cart.length === 0) {
      toast.error("Cart is empty!");
      return;
    }

    try {
      const products = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      }));
      const res = await API.post("/orders", { products, bulk: false });

      localStorage.removeItem("cart");
      setCart([]);
      toast.success("Order placed! Please pay from Profile page.");
      navigate("/profile");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.msg || "Error placing order");
    }
  };

  // ------------------------
  // Place bulk order (≥10 per item)
  // ------------------------
  const placeBulkOrder = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      toast.error("Please login/register to place a bulk order");
      navigate("/login", { state: { from: "/cart" } });
      return;
    }
    if (cart.length === 0) {
      toast.error("Cart is empty!");
      return;
    }

    try {
      const products = cart.map((item) => ({
        product: item._id,
        quantity: item.quantity < 10 ? 10 : Math.ceil(item.quantity / 10) * 10,
      }));

      await API.post("/orders", { products, bulk: true });

      localStorage.removeItem("cart");
      setCart([]);
      toast.success("Bulk order placed! Please pay from Profile page.");
      navigate("/profile");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.msg || "Error placing bulk order");
    }
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>Your Cart</h1>
      {cart.length === 0 ? (
        <p style={{ textAlign: "center" }}>No items in cart</p>
      ) : (
        <div>
          {cart.map((item) => (
            <div
              key={item._id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                border: "1px solid #eee",
                borderRadius: "8px",
                padding: "15px",
                marginBottom: "15px",
                background: "#fff",
                boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
                <img
                  src={item.image || "/placeholder.png"}
                  alt={item.name}
                  style={{ width: "80px", height: "80px", objectFit: "cover", borderRadius: "6px" }}
                />
                <div>
                  <h3 style={{ margin: "0 0 5px" }}>{item.name}</h3>
                  <p style={{ margin: 0 }}>₹{item.price}</p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <input
                  type="number"
                  value={item.quantity}
                  min="1"
                  style={{ width: "60px", padding: "5px", borderRadius: "4px", border: "1px solid #ccc" }}
                  onChange={(e) => updateQuantity(item._id, parseInt(e.target.value))}
                />
                <button
                  onClick={() => removeItem(item._id)}
                  style={{
                    padding: "6px 12px",
                    background: "#e74c3c",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div style={{ textAlign: "right", marginTop: "20px" }}>
            <h2>Total: ₹{total}</h2>
            <div style={{ marginTop: "10px", display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button
                onClick={placeOrder}
                style={{
                  padding: "10px 20px",
                  background: "#2193b0",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Place Normal Order
              </button>
              <button
                onClick={placeBulkOrder}
                style={{
                  padding: "10px 20px",
                  background: "#f39c12",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Place Bulk Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;







