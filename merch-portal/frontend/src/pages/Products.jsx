import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../api/axios";
import "../style/Product.css";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const categoryQuery = queryParams.get("category");

  // Fetch all categories dynamically from products
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await API.get("/products");
        const uniqueCats = [...new Set(res.data.map((p) => p.category))];
        setCategories(uniqueCats);
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch products filtered by category (case-insensitive)
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        let url = "/products";
        if (categoryQuery) {
          url += `?category=${encodeURIComponent(categoryQuery)}`;
        }
        const res = await API.get(url);
        setProducts(res.data);
      } catch (err) {
        console.error("Failed to fetch products", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [categoryQuery]);

  return (
    <div className="products-page">
      {/* Categories Filter */}
      <div className="categories-filter">
        <h3>Categories</h3>
        <div className="category-buttons">
          <button
            onClick={() => navigate("/products")}
            className={!categoryQuery ? "active" : ""}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => navigate(`/products?category=${cat}`)}
              className={cat.toLowerCase() === categoryQuery?.toLowerCase() ? "active" : ""}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <h2 className="products-title">
        {categoryQuery ? `${categoryQuery} Collection` : "All Products"}
      </h2>

      {loading ? (
        <p className="products-message">Loading products...</p>
      ) : products.length === 0 ? (
        <p className="products-message">No products found.</p>
      ) : (
        <div className="products-grid">
          {products.map((product) => (
            <div key={product._id} className="product-card">
              <img
                src={product.image || "/placeholder.png"}
                alt={product.name}
                className="product-image"
              />
              <div className="product-info">
                <h3>{product.name}</h3>
                <p>₹{product.price}</p>
                <p>Stock: {product.stock != null ? product.stock : 0}</p>
                <button onClick={() => navigate(`/product/${product._id}`)}>
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;





