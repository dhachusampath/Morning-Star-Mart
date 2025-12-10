// ManageProducts.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import "./ManageProducts.css";
import {
  FaEye,
  FaEdit,
  FaTrash,
  FaSearch,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/Store";
import { FaCopy } from "react-icons/fa";


export default function ManageProducts({ onEdit }) {
  const { API_BASE_URL } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("createdAt"); // createdAt, title, stock
  const [sortDir, setSortDir] = useState("desc"); // asc | desc

  // pagination
  const [page, setPage] = useState(1);
  const perPage = 10;

  // modal state
  const [activeProduct, setActiveProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setErrMsg("");
      const res = await axios.get(`${API_BASE_URL}/api/products`);
      // ensure newest first (backend already sorts but we normalize here)
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      setErrMsg(err?.response?.data?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  // Search + sort + pagination (memoized)
  const filtered = useMemo(() => {
    let data = products.slice();

    if (query.trim()) {
      const q = query.toLowerCase();
      data = data.filter(
        (p) =>
          (p.title || "").toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          String(p.id || "").includes(q)
      );
    }

    data.sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      if (sortBy === "title")
        return (a.title || "").localeCompare(b.title || "") * dir;
      if (sortBy === "stock") return (Number(a.stock) - Number(b.stock)) * dir;
      // fallback by createdAt
      return (
        (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) *
        dir
      );
    });

    return data;
  }, [products, query, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice((page - 1) * perPage, page * perPage);

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages]);

  // Actions
  const handleView = (product) => {
    setActiveProduct(product);
    setIsModalOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setActiveProduct(null);
    document.body.style.overflow = "";
  };


  const handleDuplicate = async (product) => {
  const ok = window.confirm(
    `Duplicate "${product.title}" (ID: ${product.id})?`
  );
  if (!ok) return;

  try {
    setLoading(true);
    const resp = await axios.post(
      `${API_BASE_URL}/api/products/${product.id}/duplicate`
    );

    // Add to list immediately
    setProducts((prev) => [resp.data.product, ...prev]);

    alert("Product duplicated!");

  } catch (err) {
    console.error(err);
    alert(err?.response?.data?.message || "Failed to duplicate product");
  } finally {
    setLoading(false);
  }
};


  const handleEdit = (product) => {
    if (onEdit) onEdit(product); // Pass product to parent
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (product) => {
    const ok = window.confirm(
      `Delete "${product.title}" (ID: ${product.id})? This action is permanent.`
    );
    if (!ok) return;
    try {
      setLoading(true);
      await axios.delete(`${API_BASE_URL}/api/products/${product.id}`);
      // optimistic update
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "Failed to delete product");
    } finally {
      setLoading(false);
    }
  };

  // Small helpers
  const firstImage = (p) => {
    if (!p) return "";
    if (Array.isArray(p.mediaGallery) && p.mediaGallery.length)
      return p.mediaGallery[0];
    if (Array.isArray(p.bannerImages) && p.bannerImages.length)
      return p.bannerImages[0];
    return "";
  };

  return (
    <div className="mp-root">
      <div className="mp-card">
        <div className="mp-header">
          <h2 className="mp-title">Manage Products</h2>
          <div className="mp-controls">
            <div className="mp-search">
              <FaSearch className="mp-icon" />
              <input
                className="mp-search-input"
                placeholder="Search by title, id or description..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="mp-filter">
              <select
                className="mp-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="createdAt">Newest</option>
                <option value="title">Title</option>
                <option value="stock">Stock</option>
              </select>
              <select
                className="mp-select"
                value={sortDir}
                onChange={(e) => setSortDir(e.target.value)}
              >
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
              <button
                className="mp-btn mp-btn-primary"
                onClick={() => fetchProducts()}
                disabled={loading}
              >
                Refresh
              </button>
            </div>
          </div>
        </div>

        <div className="mp-body">
          {loading && <div className="mp-loading">Loading…</div>}
          {errMsg && <div className="mp-error">{errMsg}</div>}

          <div className="mp-table-wrap">
            <table className="mp-table">
              <thead>
                <tr>
                  <th className="mp-col-id">ID</th>
                  <th className="mp-col-img">Image</th>
                  <th className="mp-col-title">Title</th>
                  <th className="mp-col-price">Price</th>
                  <th className="mp-col-stock">Stock</th>
                  <th className="mp-col-visible">Visible</th>
                  <th className="mp-col-date">Created</th>
                  <th className="mp-col-actions">Actions</th>
                </tr>
              </thead>

              <tbody>
                {pageItems.length === 0 && !loading && (
                  <tr>
                    <td colSpan={8} className="mp-empty">
                      No products found.
                    </td>
                  </tr>
                )}

                {pageItems.map((p) => (
                  <tr key={p.id} className="mp-row">
                    <td>{p.id}</td>
                    <td>
                      <div className="mp-thumb-wrap">
                        {firstImage(p) ? (
                          <img
                            className="mp-thumb"
                            src={`${API_BASE_URL}${firstImage(p)}`}
                            alt={p.title}
                          />
                        ) : (
                          <div className="mp-thumb-placeholder">No Image</div>
                        )}
                      </div>
                    </td>
                    <td className="mp-title-cell">
                      <div className="mp-title-text">{p.title}</div>
                      <div className="mp-desc-snippet">
                        {(p.description || "").slice(0, 80)}
                        {(p.description || "").length > 80 ? "…" : ""}
                      </div>
                    </td>
                    <td>
                      ₹{p.currentPrice?.toLocaleString?.() ?? p.currentPrice}
                    </td>
                    <td>{p.stock}</td>
                    <td>{p.isVisible ? "Yes" : "No"}</td>
                    <td>{new Date(p.createdAt).toLocaleString()}</td>
                 <td className="mp-actions">
  <button
    className="mp-action mp-view"
    title="View"
    onClick={() => handleView(p)}
  >
    <FaEye />
  </button>

  <button
    className="mp-action mp-edit"
    title="Edit"
    onClick={() => handleEdit(p)}
  >
    <FaEdit />
  </button>

  <button
    className="mp-action mp-duplicate"
    title="Duplicate"
    onClick={() => handleDuplicate(p)}
  >
    <FaCopy />
  </button>

  <button
    className="mp-action mp-delete"
    title="Delete"
    onClick={() => handleDelete(p)}
  >
    <FaTrash />
  </button>
</td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mp-footer">
            <div className="mp-pagination">
              <button
                className="mp-pg-btn"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <FaChevronLeft />
              </button>
              <span className="mp-pg-indicator">
                Page {page} of {totalPages}
              </span>
              <button
                className="mp-pg-btn"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <FaChevronRight />
              </button>
            </div>

            <div className="mp-stats">
              <span>{filtered.length} products</span>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && activeProduct && (
        <div className="mp-modal-backdrop" onClick={closeModal}>
          <div className="mp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mp-modal-header">
              <h3>
                {activeProduct.title}{" "}
                <small className="mp-modal-id">#{activeProduct.id}</small>
              </h3>
              <button className="mp-modal-close" onClick={closeModal}>
                Close
              </button>
            </div>

            <div className="mp-modal-body">
              <div className="mp-modal-left">
                <div className="mp-modal-mainimg">
                  {firstImage(activeProduct) ? (
                    <img
                      src={`${API_BASE_URL}${firstImage(activeProduct)}`}
                      alt={activeProduct.title}
                    />
                  ) : (
                    <div className="mp-thumb-placeholder">No Image</div>
                  )}
                </div>

                <div className="mp-modal-gallery">
                  {(activeProduct.mediaGallery || [])
                    .slice(0, 6)
                    .map((u, i) => (
                      <img
                        key={i}
                        className="mp-modal-gallery-item"
                        src={`${API_BASE_URL}${u}`}
                        alt={`g${i}`}
                      />
                    ))}
                </div>
              </div>

              <div className="mp-modal-right">
                <div className="mp-modal-row">
                  <div className="mp-badge">₹{activeProduct.currentPrice}</div>
                  <div className="mp-badge mp-badge-muted">
                    Stock: {activeProduct.stock}
                  </div>
                  <div className="mp-badge">
                    {activeProduct.isVisible ? "Visible" : "Hidden"}
                  </div>
                </div>

                <div className="mp-modal-desc">
                  <h4>Description</h4>
                  <p>{activeProduct.description}</p>
                </div>

                <div className="mp-modal-section">
                  <h5>Benefits</h5>
                  <ul className="mp-list">
                    {(activeProduct.benefits || []).map((b, i) => (
                      <li key={i} className="mp-list-item">
                        <strong>{b.title}</strong> — {b.description}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mp-modal-section">
                  <h5>Certificates</h5>
                  <div className="mp-cert-row">
                    {(activeProduct.certificates || []).map((c, i) => (
                      <div key={i} className="mp-cert">
                        {c.image && (
                          <img
                            src={`${API_BASE_URL}${c.image}`}
                            alt={c.title}
                            className="mp-cert-img"
                          />
                        )}
                        <div className="mp-cert-title">{c.title}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mp-modal-section">
                  <h5>How to Consume</h5>
                  <p>{activeProduct.howToConsume?.howToConsume || "-"}</p>
                  <small className="mp-muted">
                    When: {activeProduct.howToConsume?.whenToConsume || "-"}
                  </small>
                </div>

                <div className="mp-modal-section">
                  <h5>Specifications</h5>
                  <ul className="mp-list small">
                    {(activeProduct.howToConsume?.specifications || []).map(
                      (s, i) => (
                        <li key={i} className="mp-spec">
                          {s.name}: <span className="mp-muted">{s.value}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mp-modal-footer">
              <button
                className="mp-btn"
                onClick={() => {
                  handleEdit(activeProduct);
                  closeModal();
                }}
              >
                Edit
              </button>
              <button
                className="mp-btn mp-btn-danger"
                onClick={() => {
                  closeModal();
                  handleDelete(activeProduct);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
