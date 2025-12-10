import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Category.css";

export default function CategoryPanel() {
  const API = "http://localhost:5000/api/categories";

  const [open, setOpen] = useState(false);
  const [catName, setCatName] = useState("");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await axios.get(API);
      setCategories(res.data);
    } catch (err) {
      console.log("Load error", err);
    }
  };

  const addCategory = async () => {
    if (!catName.trim()) return;

    try {
      await axios.post(API, { name: catName });
      setCatName("");
      setOpen(false);
      loadCategories();
    } catch (err) {
      alert("Error adding category");
    }
  };

  const deleteCategory = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      loadCategories();
    } catch (err) {
      console.log("Delete err", err);
    }
  };

  return (
    <div className="cat-panel">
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
