import React, { useEffect, useState } from "react";
import API from "../api/axios";
import AdminSidebar from "../components/AdminSidebar";
import "../style/AdminDashboard.css";
import { toast } from "react-toastify";

const AdminDashboard = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    image: "",
  });
  const [editProductId, setEditProductId] = useState(null);
  const [shipData, setShipData] = useState({});
  const [message, setMessage] = useState("");

  // Fetch products
  const fetchProducts = async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (err) {
      setMessage("Error fetching products");
    }
  };

  // Fetch orders
  const fetchOrders = async () => {
    try {
      const res = await API.get("/distribution");
      setOrders(res.data);
    } catch (err) {
      toast.error("Error fetching orders");
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  // Add / Update product
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: newProduct.name || "",
        description: newProduct.description || "",
        price: Number(newProduct.price) || 0,
        category: newProduct.category || "",
        stock: Number(newProduct.stock) || 0,
        image: newProduct.image || "",
      };

      let res;
      if (editProductId) {
        res = await API.put(`/products/${editProductId}`, payload);
        setMessage(res.data.msg || "Product updated successfully");
        setEditProductId(null);
      } else {
        res = await API.post("/products", payload);
        setMessage(res.data.msg || "Product added successfully");
      }

      setNewProduct({ name: "", description: "", price: "", category: "", stock: "", image: "" });
      fetchProducts();
    } catch (err) {
      setMessage(err.response?.data?.msg || "Error saving product");
    }
  };

  // Delete product
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await API.delete(`/products/${id}`);
      setMessage(res.data.msg || "Product deleted successfully");
      fetchProducts();
    } catch (err) {
      setMessage(err.response?.data?.msg || "Error deleting product");
    }
  };

  // Populate form for editing
  const handleEdit = (product) => {
    setNewProduct({
      name: product.name || "",
      description: product.description || "",
      price: product.price != null ? product.price : "",
      category: product.category || "",
      stock: product.stock != null ? product.stock : "",
      image: product.image || "",
    });
    setEditProductId(product._id);
  };

  // Mark order as shipped
  const handleShip = async (orderId) => {
    try {
      const { deliveryDate, trackingNumber } = shipData[orderId] || {};
      if (!deliveryDate || !trackingNumber) {
        toast.error("Please enter delivery date & tracking number");
        return;
      }

      const res = await API.put(`/distribution/${orderId}/ship`, {
        deliveryDate,
        trackingNumber,
      });

      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.order : o)));
      toast.success("Order marked as shipped");
    } catch (err) {
      toast.error("Failed to update shipment");
    }
  };

  // Mark order as delivered
  const handleDeliver = async (orderId) => {
    try {
      const res = await API.put(`/distribution/${orderId}/deliver`);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data.order : o)));
      toast.success("Order marked as delivered");
    } catch (err) {
      toast.error("Failed to mark delivered");
    }
  };

  if (!user || user.role !== "admin") {
    return <p style={{ padding: "20px" }}>Access denied. Admins only.</p>;
  }

  return (
    <div className="admin-dashboard">
      <AdminSidebar user={user} />
      <main className="admin-main">
        <h1>Admin Dashboard</h1>
        {message && <p className="message">{message}</p>}

        {/* Add / Edit Product Form */}
        <h2>{editProductId ? "Edit Product" : "Add Product"}</h2>
        <form className="product-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Name"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Description"
            value={newProduct.description}
            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Price"
            value={newProduct.price}
            onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Category"
            value={newProduct.category}
            onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
            required
          />
          <input
            type="number"
            placeholder="Stock"
            value={newProduct.stock}
            onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Image URL"
            value={newProduct.image}
            onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
          />
          <div className="form-buttons">
            <button type="submit">{editProductId ? "Update Product" : "Add Product"}</button>
            {editProductId && (
              <button
                type="button"
                onClick={() => {
                  setEditProductId(null);
                  setNewProduct({ name: "", description: "", price: "", category: "", stock: "", image: "" });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Product List */}
        <h2>All Products</h2>
        <ul className="product-list">
          {products.map((p) => (
            <li key={p._id} className={editProductId === p._id ? "editing" : ""}>
              {p.image && (
                <img
                  src={p.image}
                  alt={p.name}
                  style={{ width: "50px", height: "50px", objectFit: "cover", marginRight: "10px" }}
                />
              )}
              <div style={{ flex: 1 }}>
                <strong>{p.name}</strong> <br />
                Price: ₹{p.price} | Stock: {p.stock}
              </div>
              <div>
                <button onClick={() => handleEdit(p)}>Edit</button>
                <button onClick={() => handleDelete(p._id)} className="delete-btn">
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>

        {/* Orders / Distribution Section */}
        <h2>Orders Management</h2>
        {orders.length === 0 ? (
          <p>No orders found</p>
        ) : (
          <table className="order-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Products</th>
                <th>Status</th>
                <th>Delivery Date</th>
                <th>Tracking</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    {order.user?.name} <br />
                    <small>{order.user?.email}</small>
                  </td>
                  <td>
                    <ul>
                      {order.products.map((p, idx) => (
                        <li key={idx}>
                          {p.product?.name} - ₹{p.product?.price} x {p.quantity}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>{order.status}</td>
                  <td>{order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : "-"}</td>
                  <td>{order.trackingNumber || "-"}</td>
                  <td>
                    {order.status === "pending" && (
                      <div>
                        <input
                          type="date"
                          onChange={(e) =>
                            setShipData((prev) => ({
                              ...prev,
                              [order._id]: { ...prev[order._id], deliveryDate: e.target.value },
                            }))
                          }
                        />
                        <input
                          type="text"
                          placeholder="Tracking number"
                          onChange={(e) =>
                            setShipData((prev) => ({
                              ...prev,
                              [order._id]: { ...prev[order._id], trackingNumber: e.target.value },
                            }))
                          }
                          style={{ marginLeft: "10px" }}
                        />
                        <button onClick={() => handleShip(order._id)}>Ship</button>
                      </div>
                    )}
                    {order.status === "shipped" && (
                      <button onClick={() => handleDeliver(order._id)}>Mark Delivered</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;








