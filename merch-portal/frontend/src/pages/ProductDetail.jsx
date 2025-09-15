import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";

// ⭐ Render stars helper
const renderStars = (rating) => (
  <span style={{ color: "#f39c12", fontSize: "1.2rem" }}>
    {"★".repeat(rating)}
    {"☆".repeat(5 - rating)}
  </span>
);

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  // Fetch product + reviews
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [productRes, reviewRes] = await Promise.all([
          API.get(`/products/${id}`),
          API.get(`/reviews/product/${id}`),
        ]);

        setProduct(productRes.data);
        setReviews(reviewRes.data);
      } catch (err) {
        console.error("Failed to fetch product or reviews", err);
        toast.error("Failed to load product details");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Add to cart
  const addToCart = (prod) => {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    const exists = cart.find((item) => item._id === prod._id);

    if (exists) {
      exists.quantity += 1;
    } else {
      cart.push({ ...prod, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    toast.success(`${prod.name} added to cart`);
  };

  // Buy now
  const buyNow = (prod) => {
    addToCart(prod);
    navigate("/cart");
  };

  // Submit review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user || user.role !== "user") {
      toast.error("Please login as a user to leave a review");
      return;
    }

    try {
      const res = await API.post("/reviews", {
        product: id,
        rating: newReview.rating,
        comment: newReview.comment,
      });

      setReviews((prev) => [...prev, res.data.review]);
      setNewReview({ rating: 5, comment: "" });
      toast.success("Review added!");
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to add review");
    }
  };

  if (loading) {
    return <p style={{ textAlign: "center", padding: "40px" }}>Loading...</p>;
  }

  if (!product) {
    return (
      <p style={{ textAlign: "center", padding: "40px" }}>Product not found</p>
    );
  }

  return (
    <div style={{ padding: "40px 20px", maxWidth: "1000px", margin: "0 auto" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "30px",
          alignItems: "center",
        }}
      >
        {/* Image */}
        <img
          src={product.image || "/placeholder.png"}
          alt={product.name}
          style={{
            width: "100%",
            height: "400px",
            objectFit: "cover",
            borderRadius: "8px",
            border: "1px solid #ddd",
          }}
        />

        {/* Details */}
        <div>
          <h1>{product.name}</h1>
          <p style={{ color: "#555", marginBottom: "10px" }}>
            {product.description || "No description available."}
          </p>
          <p
            style={{
              fontWeight: "bold",
              fontSize: "1.5rem",
              margin: "10px 0",
            }}
          >
            ₹{product.price}
          </p>
          {product.category && (
            <p style={{ marginBottom: "15px" }}>
              Category: <b>{product.category}</b>
            </p>
          )}
          <p>
            Stock:{" "}
            {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
          </p>

          {/* Buttons */}
          <div style={{ display: "flex", gap: "15px", marginTop: "15px" }}>
            <button
              style={{
                padding: "12px 20px",
                background: "#f39c12",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
              onClick={() => addToCart(product)}
            >
              Add to Cart
            </button>
            <button
              style={{
                padding: "12px 20px",
                background: "#2193b0",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
              onClick={() => buyNow(product)}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div style={{ marginTop: "50px" }}>
        <h2>Customer Reviews</h2>

        {reviews.length === 0 ? (
          <p>No reviews yet.</p>
        ) : (
          <ul style={{ listStyle: "none", padding: 0 }}>
            {reviews.map((r) => (
              <li
                key={r._id}
                style={{
                  background: "#f9f9f9",
                  padding: "15px",
                  marginBottom: "10px",
                  borderRadius: "6px",
                  border: "1px solid #ddd",
                }}
              >
                <strong>{r.user?.name || "Anonymous"}</strong>
                <div style={{ margin: "6px 0" }}>
                  {renderStars(r.rating)} <span>({r.rating})</span>
                </div>
                <p style={{ margin: "5px 0 0" }}>{r.comment}</p>
              </li>
            ))}
          </ul>
        )}

        {/* Add Review Form */}
        {user && user.role === "user" && (
          <form onSubmit={handleReviewSubmit} style={{ marginTop: "20px" }}>
            <h3>Write a Review</h3>

            {/* Star selection */}
            <div style={{ marginBottom: "10px" }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  style={{
                    fontSize: "1.5rem",
                    cursor: "pointer",
                    color: newReview.rating >= n ? "#f39c12" : "#ccc",
                    marginRight: "5px",
                  }}
                  onClick={() => setNewReview({ ...newReview, rating: n })}
                >
                  ★
                </span>
              ))}
            </div>

            <textarea
              placeholder="Your comment..."
              value={newReview.comment}
              onChange={(e) =>
                setNewReview({ ...newReview, comment: e.target.value })
              }
              style={{
                width: "100%",
                padding: "10px",
                marginTop: "10px",
                borderRadius: "6px",
                border: "1px solid #ccc",
              }}
            />
            <button
              type="submit"
              style={{
                marginTop: "10px",
                padding: "10px 20px",
                background: "#2193b0",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              Submit Review
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;


