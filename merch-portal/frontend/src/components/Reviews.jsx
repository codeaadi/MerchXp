import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { useParams } from "react-router-dom";
import Review from "../style/Reviews.jsx"
;

const Reviews = () => {
  const { id: productId } = useParams(); // from route /product/:id
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  // Fetch reviews for this product
  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/reviews/product/${productId}`);
      setReviews(res.data);
    } catch (err) {
      console.error("Error fetching reviews", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  // Submit a new review
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/reviews", {
        product: productId,
        rating: Number(rating),
        comment,
      });
      setRating("");
      setComment("");
      fetchReviews(); // refresh list after posting
    } catch (err) {
      console.error("Error submitting review", err);
      alert("You must be logged in as a user to post reviews.");
    }
  };

  return (
    <div className="reviews-section">
      <h3>Customer Reviews</h3>

      {loading ? (
        <p>Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <p>No reviews yet. Be the first to review!</p>
      ) : (
        <ul className="reviews-list">
          {reviews.map((rev) => (
            <li key={rev._id} className="review-card">
              <div className="review-header">
                <strong>{rev.user?.name || "Anonymous"}</strong>
                <span>{"⭐".repeat(rev.rating)}</span>
              </div>
              <p>{rev.comment}</p>
              <small>{new Date(rev.createdAt).toLocaleDateString()}</small>
            </li>
          ))}
        </ul>
      )}

      {/* Review Form */}
      <form onSubmit={handleSubmit} className="review-form">
        <label>Rating:</label>
        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          required
        >
          <option value="">Select rating</option>
          {[1, 2, 3, 4, 5].map((r) => (
            <option key={r} value={r}>
              {r} ⭐
            </option>
          ))}
        </select>

        <textarea
          placeholder="Write your review..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          required
        />

        <button type="submit">Submit Review</button>
      </form>
    </div>
  );
};

export default Reviews;
