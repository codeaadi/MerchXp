
import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const BulkOrder = () => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(10);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await API.get("/products");
      setProducts(res.data);
    } catch (err) {
      toast.error("Failed to load products");
    }
  };

  const placeBulkOrder = async () => {
    if (!selectedProduct) {
      toast.error("Please select a product");
      return;
    }
    if (quantity < 10) {
      toast.error("Bulk orders must be at least 10 units");
      return;
    }

    try {
      const res = await API.post("/orders", {
        products: [{ product: selectedProduct, quantity }],
        bulk: true,
      });

      toast.success("Bulk order placed! Please complete payment in Profile");
      navigate("/profile");
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.msg || "Error placing bulk order");
    }
  };

  return (
    <div>
      <h1>Place a Bulk Order</h1>
      <div>
        <label>Select Product:</label>
        <select
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
        >
          <option value="">-- Select --</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} - ₹{p.price}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Quantity (min 10):</label>
        <input
          type="number"
          value={quantity}
          min="10"
          onChange={(e) => setQuantity(parseInt(e.target.value))}
        />
      </div>

      <button onClick={placeBulkOrder}>Place Bulk Order</button>
    </div>
  );
};

export default BulkOrder;
