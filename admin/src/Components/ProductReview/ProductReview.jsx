import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaStar } from "react-icons/fa";
import { FiEdit, FiTrash2, FiPlus, FiX } from "react-icons/fi";
import "./ProductReview.css";
import { useStore } from "../context/Store";

const ProductReview = () => {
  const [reviews, setReviews] = useState([]);
  const [category, setCategory] = useState("");
  const [productId, setProductId] = useState("");
  const [products, setProducts] = useState([]);
  const [reviewImages, setReviewImages] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    rating: 5,
    reviewText: "",
    productId: "",
    isAdmin: true,
  });

  const [editId, setEditId] = useState(null);
  const { API_BASE_URL } = useStore();

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/products`).then((res) => {
      setProducts(Array.isArray(res.data) ? res.data : []);
    });

    loadReviews();
  }, []);

  const loadReviews = () => {
    axios
      .get(`${API_BASE_URL}/api/reviews`, { params: { category, productId } })
      .then((res) => setReviews(res.data.reviews || []))
      .catch(() => setReviews([]));
  };

  const handleImageUpload = (e) => {
    setReviewImages([...e.target.files]);
  };

  const handleSubmit = () => {
    if (!form.productId) return alert("Select a product");

    const data = new FormData();
    Object.keys(form).forEach((key) => data.append(key, form[key]));
    reviewImages.forEach((img) => data.append("reviewImages", img));

    if (editId) {
      axios.put(`${API_BASE_URL}/api/reviews/${editId}`, data).then(() => {
        setEditId(null);
        setShowForm(false);
        setReviewImages([]);
        loadReviews();
      });
    } else {
      axios.post(`${API_BASE_URL}/api/reviews`, data).then(() => {
        setShowForm(false);
        setReviewImages([]);
        loadReviews();
      });
    }
  };

  const handleDelete = (id) => {
    axios.delete(`${API_BASE_URL}/api/reviews/${id}`).then(loadReviews);
  };

  return (
    <div className="pr-container-uni">
      <div className="pr-header-uni">
        <h2>Review Management</h2>

        <button
          className="pr-add-btn-uni"
          onClick={() => {
            setEditId(null);
            setShowForm(true);
          }}
        >
          <FiPlus size={18} /> Add Review
        </button>
      </div>

      <div className="pr-filter-row-uni">
        <select
          className="pr-select-uni"
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          <option>Beauty</option>
          <option>Fitness</option>
          <option>Health</option>
          <option>Grocery</option>
        </select>

        <select
          className="pr-select-uni"
          onChange={(e) => setProductId(e.target.value)}
        >
          <option value="">All Products</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.title}
            </option>
          ))}
        </select>

        <button className="pr-filter-btn-uni" onClick={loadReviews}>
          Apply Filters
        </button>
      </div>

      {showForm && (
        <div className="pr-form-wrapper">
          <div className="pr-form-uni">
            <div className="pr-form-head">
              <h3>{editId ? "Edit Review" : "Add New Review"}</h3>
              <FiX
                className="pr-close-uni"
                onClick={() => setShowForm(false)}
              />
            </div>

            {/* ---------- FORM ROW 1 ---------- */}
            <div className="pr-row">
              <input
                type="text"
                placeholder="Customer Name"
                value={form.customerName}
                onChange={(e) =>
                  setForm({ ...form, customerName: e.target.value })
                }
              />

              <select
                value={form.rating}
                onChange={(e) =>
                  setForm({ ...form, rating: Number(e.target.value) })
                }
              >
                {[1, 2, 3, 4, 5].map((s) => (
                  <option key={s} value={s}>
                    {s} Star
                  </option>
                ))}
              </select>

              <textarea
                placeholder="Write a review..."
                value={form.reviewText}
                onChange={(e) =>
                  setForm({ ...form, reviewText: e.target.value })
                }
              ></textarea>
            </div>

            {/* ---------- FORM ROW 2 ---------- */}
            <div className="pr-row">
              <input
                type="file"
                multiple
                className="pr-file-uni"
                onChange={handleImageUpload}
              />

              <select
                value={form.productId}
                onChange={(e) =>
                  setForm({ ...form, productId: e.target.value })
                }
              >
                <option value="">Select Product</option>
                {products.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Image previews */}
            <div className="pr-preview-row-uni">
              {reviewImages.map((img, i) => (
                <img
                  src={URL.createObjectURL(img)}
                  key={i}
                  className="pr-preview-uni"
                />
              ))}
            </div>

            <button className="pr-save-btn-uni" onClick={handleSubmit}>
              {editId ? "Update Review" : "Add Review"}
            </button>
          </div>
        </div>
      )}

      {/* ---------- REVIEW LIST ---------- */}
      <div className="pr-list-uni">
        {reviews.map((r) => (
          <div className="pr-card-uni" key={r._id}>
            <div className="pr-card-head">
              <h4>{r.customerName}</h4>
              {r.isAdmin && <span className="pr-admin-tag-uni">ADMIN</span>}
            </div>

            <div className="pr-stars-uni">
              {[...Array(r.rating)].map((_, i) => (
                <FaStar key={i} />
              ))}
            </div>

            <p className="pr-text-uni">{r.reviewText}</p>

            <div className="pr-img-list-uni">
              {r.reviewImages?.map((img, i) => (
                <img src={`${API_BASE_URL}/${img}`} className="pr-img-uni" />
              ))}
            </div>

            <small className="pr-product-tag">{r.productId?.title}</small>

            <div className="pr-actions-uni">
              <button
                onClick={() => {
                  setEditId(r._id);
                  setShowForm(true);
                  setForm({
                    customerName: r.customerName,
                    rating: r.rating,
                    reviewText: r.reviewText,
                    productId: r.productId._id,
                    isAdmin: true,
                  });
                }}
              >
                <FiEdit />
              </button>

              <button onClick={() => handleDelete(r._id)}>
                <FiTrash2 />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductReview;
