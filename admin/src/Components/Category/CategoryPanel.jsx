import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Category.css";
import { useStore } from "../context/Store";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function CategoryPanel() {
  const { API_BASE_URL } = useStore();

  const [open, setOpen] = useState(false);
  const [catName, setCatName] = useState("");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/categories`);
      setCategories(res.data);
    } catch (err) {
      toast.error("Failed to load categories");
    }
  };

  const addCategory = async () => {
    if (!catName.trim()) return;

    try {
      await axios.post(`${API_BASE_URL}/api/categories`, { name: catName });
      setCatName("");
      setOpen(false);
      loadCategories();
      toast.success("Category added successfully!");
    } catch (err) {
      toast.error("Error adding category");
    }
  };

  const deleteCategory = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/categories/${id}`);
      loadCategories();
      toast.warning("Category deleted");
    } catch (err) {
      toast.error("Error deleting category");
    }
  };

  return (
    <div className="cat-panel">
      <ToastContainer position="bottom-center" />

      {/* HEADER */}
      <div className="cat-top-bar">
        <h2 className="cat-title">Category Management</h2>
        <button className="add-btn" onClick={() => setOpen(true)}>
          + Add Category
        </button>
      </div>

      {/* LIST */}
      <div className="cat-list-wrapper">
        {categories.map((c) => (
          <div key={c._id} className="cat-card">
            <span className="cat-name">{c.name}</span>
            <button
              className="cat-del-btn"
              onClick={() => deleteCategory(c._id)}
            >
              🗑
            </button>
          </div>
        ))}
      </div>

      {/* POPUP */}
      {open && (
        <div className="cat-modal">
          <div className="cat-modal-content">
            <h3>Add Category</h3>
            <input
              type="text"
              placeholder="Category name"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
            />

            <div className="modal-actions">
              <button className="save-btn" onClick={addCategory}>
                Save
              </button>
              <button className="cancel-btn" onClick={() => setOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
