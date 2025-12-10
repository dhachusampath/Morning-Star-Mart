import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Inventory.css";
import { useStore } from "../context/Store";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ProductStockTable = () => {
  const { API_BASE_URL } = useStore();
  const API = `${API_BASE_URL}/api/products`;

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState("");
  const [qty, setQty] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await axios.get(API);
      setProducts(res.data);
    } catch (err) {
      toast.error("Failed to load products");
    }
  };

  const openModal = (product, type) => {
    setSelectedProduct(product);
    setMode(type);
    setQty("");
    setModalOpen(true);
  };

  const updateStock = async () => {
    try {
      const route =
        mode === "add"
          ? `${API}/${selectedProduct.id}/stock/add`
          : `${API}/${selectedProduct.id}/stock/reduce`;

      await axios.post(route, { qty: Number(qty) });

      toast.success("Stock updated successfully!", { position: "bottom-center" });

      setModalOpen(false);
      loadProducts();
    } catch (err) {
      toast.error("Error updating stock", { position: "bottom-center" });
    }
  };

  // ⭐ UPDATED SEARCH LOGIC - MATCH TITLE OR ID
  const filteredProducts = products.filter((p) => {
    const searchTerm = search.toLowerCase();

    const matchTitle = p.title.toLowerCase().includes(searchTerm);

    const matchId = p.id.toString().includes(searchTerm);

    const matchFilter = filter === "all" || p.category === filter;

    return (matchTitle || matchId) && matchFilter;
  });

  return (
    <div className="pst-wrapper">
      <ToastContainer />

      <h1 className="pst-title">Product Stock Manager</h1>

      {/* SEARCH + FILTER */}
      <div className="pst-controls">
        <input
          type="text"
          className="pst-search"
          placeholder="Search by product or ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="pst-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All Categories</option>
          <option value="Beauty">Beauty</option>
          <option value="Fitness">Fitness</option>
          <option value="Health">Health</option>
        </select>
      </div>

      {/* TABLE */}
      <div className="pst-table-container">
        <table className="pst-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Product</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Manage</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.title}</td>
                <td>{p.category}</td>
                <td>
                  <b>{p.stock}</b>
                </td>
                <td className="pst-action-col">
                  <button
                    className="pst-add-btn"
                    onClick={() => openModal(p, "add")}
                  >
                    +
                  </button>
                  <button
                    className="pst-reduce-btn"
                    onClick={() => openModal(p, "reduce")}
                  >
                    −
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredProducts.length === 0 && (
          <p className="pst-no-data">No products found</p>
        )}
      </div>

      {/* MODAL */}
      {modalOpen && (
        <div className="pst-modal-overlay">
          <div className="pst-modal">
            <h2>
              {mode === "add" ? "Add Stock" : "Reduce Stock"}
              <span className="pst-modal-product"> {selectedProduct.title}</span>
            </h2>

            <input
              type="number"
              className="pst-modal-input"
              placeholder="Enter quantity"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />

            <button className="pst-modal-submit" onClick={updateStock}>
              Update Stock
            </button>

            <button className="pst-modal-close" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductStockTable;
