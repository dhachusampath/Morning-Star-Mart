import React, { useState, useEffect } from "react";
import axios from "axios";
import Select from "react-select";
import "./Seo.css";
import { useStore } from "../context/Store";
const ProductSEO = () => {
  const { API_BASE_URL } = useStore();

  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [message, setMessage] = useState("");

  const [seoList, setSeoList] = useState([]);
  const [filteredList, setFilteredList] = useState([]);

  const [isEditing, setIsEditing] = useState(false);

  const [searchText, setSearchText] = useState("");

  // Load products
  useEffect(() => {
    axios.get("/api/products").then((res) => {
      const list = Array.isArray(res.data) ? res.data : res.data.products || [];
      setProducts(list.map((p) => ({ value: p._id, label: p.title })));
    });
  }, []);

  // Load SEO list
  const loadSeoList = () => {
    axios.get("/api/product-seo").then((res) => {
      setSeoList(res.data || []);
      setFilteredList(res.data || []);
    });
  };

  useEffect(() => {
    loadSeoList();
  }, []);

  // Filter Function
  const filterData = () => {
    const lower = searchText.toLowerCase();

    const filtered = seoList.filter(
      (item) =>
        item.productTitle.toLowerCase().includes(lower) ||
        item.metaTitle.toLowerCase().includes(lower) ||
        item.metaDescription.toLowerCase().includes(lower)
    );

    setFilteredList(filtered);
  };

  const editSEO = (item) => {
    setProductId(item.product);
    setMetaTitle(item.metaTitle);
    setMetaDescription(item.metaDescription);
    setIsEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!productId) return setMessage("⚠ Select a product");

    await axios.post(`${API_BASE_URL}/api/product-seo/${productId}`, {
      metaTitle,
      metaDescription,
    });

    setMessage(isEditing ? "✔ Updated" : "✔ Saved");

    setProductId("");
    setMetaTitle("");
    setMetaDescription("");
    setIsEditing(false);
    loadSeoList();
  };

  const deleteSEO = async (id) => {
    await axios.delete(`/api/product-seo/${id}`);
    setMessage("🗑 Deleted Successfully");
    loadSeoList();
  };

  return (
    <div className="seo-wrapper">
      <h2 className="page-title">SEO Tags Update</h2>

      {message && <div className="alert-box">{message}</div>}

      <div className="seo-card">
        <h3 className="card-title">{isEditing ? "Edit SEO" : "Add SEO"}</h3>

        <div className="form-row">
          <div className="form-group">
            <label>Select Product</label>
            <Select
              options={products}
              value={products.find((x) => x.value === productId) || null}
              onChange={(s) => setProductId(s.value)}
              placeholder="Search product..."
            />
          </div>

          <div className="form-group">
            <label>Meta Title</label>
            <input
              value={metaTitle}
              onChange={(e) => setMetaTitle(e.target.value)}
              placeholder="Enter Meta Title"
            />
          </div>

          <div className="form-group">
            <label>Meta Description</label>
            <textarea
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              placeholder="Enter Meta Description"
            ></textarea>
          </div>
        </div>

        <button className="add-btn" onClick={handleSave}>
          {isEditing ? "Update SEO" : "Save SEO"}
        </button>
      </div>

      {/* 🔍 Search Filter Section */}
      <div className="filter-section">
        <input
          type="text"
          placeholder="Search SEO records..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="search-input"
        />

        <button className="filter-btn" onClick={filterData}>
          Filter
        </button>
      </div>

      <h3 className="table-title">Saved SEO List</h3>

      <div className="seo-table-card">
        <table className="seo-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Meta Title</th>
              <th>Meta Description</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredList.map((item) => (
              <tr key={item._id}>
                <td>{item.productTitle}</td>
                <td>{item.metaTitle}</td>
                <td>{item.metaDescription.substring(0, 50)}...</td>
                <td>
                  <button className="edit-btn" onClick={() => editSEO(item)}>
                    Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteSEO(item._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredList.length === 0 && (
              <tr>
                <td colSpan="4" className="empty">
                  No matching search results
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductSEO;
