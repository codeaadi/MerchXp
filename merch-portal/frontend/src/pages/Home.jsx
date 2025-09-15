import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "../style/Home.css";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch featured products (limit 6)
    const fetchProducts = async () => {
      try {
        const res = await API.get("/products?limit=6");
        setProducts(res.data);
      } catch (err) {
        console.error("Failed to fetch products", err);
      }
    };

    // Fetch all categories dynamically from backend
    const fetchCategories = async () => {
      try {
        const res = await API.get("/products/categories/list");
        setCategories(res.data); // already formatted with capital letters
      } catch (err) {
        console.error("Failed to fetch categories", err);
      }
    };

    fetchProducts();
    fetchCategories();

    // Get logged-in user from localStorage
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="home-container">
      {/* Navbar */}
      <nav className="navbar">
        <h2 className="logo" onClick={() => navigate("/")}>
          MerchXP
        </h2>
        <div className="nav-links">
          <button onClick={() => navigate("/")}>Home</button>
          <button onClick={() => navigate("/products")}>Products</button>
          <button onClick={() => navigate("/about")}>About</button>

          {!user ? (
            <>
              <button onClick={() => navigate("/login")} className="login-btn">
                Login
              </button>
              <button onClick={() => navigate("/register")} className="register-btn">
                Register
              </button>
            </>
          ) : (
            <>
              {user?.role === "admin" && (
                <button className="admin-btn" onClick={() => navigate("/admin")}>
                  Admin Dashboard
                </button>
              )}
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <h1>Welcome to MerchXP</h1>
        <p>Trendy Merch, Quality Guaranteed ✨</p>
        <button onClick={() => navigate("/products")} className="shop-btn">
          Shop Now
        </button>
      </section>

      {/* Categories Section */}
      <section className="categories">
        <h2>Shop by Category</h2>
        <div className="category-scroll">
          {categories.length === 0 ? (
            <p>Loading categories...</p>
          ) : (
            categories.map((cat, i) => (
              <div
                key={i}
                className="category-card"
                onClick={() => navigate(`/products?category=${cat.toLowerCase()}`)}
              >
                <h3>{cat}</h3>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured">
        <h2>Featured Products</h2>
        {products.length === 0 ? (
          <p style={{ textAlign: "center" }}>Loading products...</p>
        ) : (
          <div className="product-grid">
            {products.map((product) => (
              <div key={product._id} className="product-card">
                <img src={product.image || "/placeholder.png"} alt={product.name} />
                <h3>{product.name}</h3>
                <p>₹{product.price}</p>
                <button onClick={() => navigate(`/product/${product._id}`)}>View</button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bulk Order Section */}
      <section className="bulk-order">
        <h2>🎉 Introducing Bulk Orders</h2>
        <p>
          Need more? Buy in bulk! Place orders of <b>10 items or more</b> and enjoy
          seamless checkout with special pricing.
        </p>
        <button onClick={() => navigate("/cart")}>Place Bulk Order</button>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>© {new Date().getFullYear()} MerchXP. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default Home;












