import React, { useState, useEffect } from "react";
import axios from "axios";
import Select from "react-select";

import { useStore } from "../context/Store";
import "./Seo.css";

const ProductSEO = () => {
  const { API_BASE_URL } = useStore();
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [message, setMessage] = useState("");

  const [seoList, setSeoList] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  const [search, setSearch] = useState("");
  const [filterProduct, setFilterProduct] = useState("");

  /* ---------------- LOAD PRODUCTS ---------------- */
  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/products`).then((res) => {
      const list = Array.isArray(res.data) ? res.data : res.data.products || [];

      setProducts(list.map((p) => ({ value: p._id, label: p.title })));
    });
  }, []);

  /* ---------------- LOAD SEO LIST ---------------- */
  const loadSeoList = () => {
    axios
      .get(`${API_BASE_URL}/api/product-seo`)
      .then((res) => setSeoList(res.data || []));
  };

  useEffect(() => {
    loadSeoList();
  }, []);

  /* ---------------- FILTER LOGIC ---------------- */
  const filteredList = seoList.filter((item) => {
    const matchSearch =
      item.metaTitle.toLowerCase().includes(search.toLowerCase()) ||
      item.metaDescription.toLowerCase().includes(search.toLowerCase()) ||
      item.productTitle.toLowerCase().includes(search.toLowerCase());

    const matchProduct = filterProduct ? item.product === filterProduct : true;

    return matchSearch && matchProduct;
  });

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

    setMessage(isEditing ? "✔ SEO Updated!" : "✔ SEO Added!");

    setMetaTitle("");
    setMetaDescription("");
    setProductId("");
    setIsEditing(false);
    loadSeoList();
  };

  const deleteSEO = async (id) => {
    await axios.delete(`${API_BASE_URL}/api/product-seo/${id}`);
    setMessage("🗑 Deleted");
    loadSeoList();
  };

  return (
    <div className="seoUni-wrapper">
      {/* FILTER BAR */}
      <div className="seoUni-topbar">
        <input
          type="text"
          placeholder="Search SEO..."
          className="seoUni-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="seoUni-filter-select">
          <Select
            options={products}
            placeholder="Filter by product..."
            onChange={(s) => setFilterProduct(s ? s.value : "")}
            isClearable
            classNamePrefix="seoUni-select"
          />
        </div>

        <button className="seoUni-filter-btn">Apply</button>
      </div>

      {message && <div className="seoUni-alert">{message}</div>}

      {/* FORM */}
      <div className="seoUni-card">
        <h3 className="seoUni-card-title">
          {isEditing ? "Edit SEO" : "Add SEO"}
        </h3>

        <div className="seoUni-form-group">
          <label>Select Product</label>
          <Select
            options={products}
            value={products.find((x) => x.value === productId) || null}
            onChange={(s) => setProductId(s.value)}
            classNamePrefix="seoUni-select"
          />
        </div>

        <div className="seoUni-form-group">
          <label>Meta Title</label>
          <input
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            className="seoUni-input"
          />
        </div>

        <div className="seoUni-form-group">
          <label>Meta Description</label>
          <textarea
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            className="seoUni-input"
          ></textarea>
        </div>

        <button className="seoUni-save-btn" onClick={handleSave}>
          {isEditing ? "Update SEO" : "Save SEO"}
        </button>
      </div>

      {/* TABLE */}
      <div className="seoUni-table-card">
        <h3 className="seoUni-table-title">SEO List</h3>

        <table className="seoUni-table">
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
                <td>{item.metaDescription.substring(0, 70)}...</td>
                <td>
                  <button
                    className="seoUni-edit-btn"
                    onClick={() => editSEO(item)}
                  >
                    Edit
                  </button>
                  <button
                    className="seoUni-delete-btn"
                    onClick={() => deleteSEO(item._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {filteredList.length === 0 && (
              <tr>
                <td colSpan="4" className="seoUni-empty">
                  No SEO Records Found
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
