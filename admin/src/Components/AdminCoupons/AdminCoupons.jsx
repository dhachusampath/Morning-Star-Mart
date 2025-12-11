import React, { useState, useEffect } from "react";
import axios from "axios";
import "./Coupons.css";
import { toast } from "react-toastify";
import { FiPlus, FiTrash2, FiEdit } from "react-icons/fi";
import { useStore } from "../context/Store"; // GET BASE URL

const AdminCoupons = () => {
  const { API_BASE_URL } = useStore();

  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    code: "",
    type: "percent",
    value: "",
    minAmount: "",
    maxDiscount: "",
    expiresAt: "",
    isActive: true,
  });

  // -----------------------------------------------------
  // FETCH COUPONS
  // -----------------------------------------------------
  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/coupons/all`);
      if (res.data.success) setCoupons(res.data.coupons);
    } catch (err) {
      toast.error("Failed to load coupons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  // -----------------------------------------------------
  // HANDLE FORM CHANGE
  // -----------------------------------------------------
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  // -----------------------------------------------------
  // CREATE COUPON
  // -----------------------------------------------------
  const createCoupon = async () => {
    if (!form.code || !form.value || !form.minAmount || !form.expiresAt) {
      toast.warning("Please fill all required fields");
      return;
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/api/coupons/create`, form);

      if (res.data.success) {
        toast.success("Coupon Created");
        setModalOpen(false);
        fetchCoupons();
        resetForm();
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to create coupon");
    }
  };

  // -----------------------------------------------------
  // UPDATE COUPON
  // -----------------------------------------------------
  const updateCoupon = async () => {
    try {
      const res = await axios.put(
        `${API_BASE_URL}/api/coupons/update/${editId}`,
        form
      );

      if (res.data.success) {
        toast.success("Coupon Updated");
        setModalOpen(false);
        setIsEdit(false);
        setEditId(null);

        fetchCoupons();
        resetForm();
      }
    } catch (err) {
      toast.error("Failed to update coupon");
    }
  };

  // -----------------------------------------------------
  // DELETE COUPON
  // -----------------------------------------------------
  const deleteCoupon = async (id) => {
    if (!window.confirm("Delete this coupon?")) return;

    try {
      const res = await axios.delete(
        `${API_BASE_URL}/api/coupons/delete/${id}`
      );

      if (res.data.success) {
        toast.info("Coupon Deleted");
        fetchCoupons();
      }
    } catch (err) {
      toast.error("Failed to delete coupon");
    }
  };

  // -----------------------------------------------------
  // RESET FORM
  // -----------------------------------------------------
  const resetForm = () => {
    setForm({
      code: "",
      type: "percent",
      value: "",
      minAmount: "",
      maxDiscount: "",
      expiresAt: "",
      isActive: true,
    });
  };

  // -----------------------------------------------------
  // WHEN CLICK EDIT BUTTON
  // -----------------------------------------------------
  const openEditModal = (c) => {
    setIsEdit(true);
    setEditId(c._id);
    setForm({
      code: c.code,
      type: c.type,
      value: c.value,
      minAmount: c.minAmount,
      maxDiscount: c.maxDiscount || "",
      expiresAt: c.expiresAt.split("T")[0],
      isActive: c.isActive,
    });

    setModalOpen(true);
  };

  return (
    <div className="cp-container">
      {/* HEADER */}
      <div className="cp-header">
        <h1>Coupon Management</h1>

        <button
          className="cp-add-btn"
          onClick={() => {
            setIsEdit(false);
            resetForm();
            setModalOpen(true);
          }}
        >
          <FiPlus size={18} /> Add Coupon
        </button>
      </div>

      {/* COUPON TABLE */}
      <div className="cp-table">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Type</th>
              <th>Value</th>
              <th>Min Order</th>
              <th>Max Discount</th>
              <th>Expiry</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="cp-loading">
                  Loading...
                </td>
              </tr>
            ) : coupons.length === 0 ? (
              <tr>
                <td colSpan="8" className="cp-empty">
                  No Coupons Found
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c._id}>
                  <td>{c.code}</td>
                  <td>{c.type}</td>
                  <td>
                    {c.type === "percent" ? `${c.value}%` : `Rs.${c.value}`}
                  </td>
                  <td>Rs.{c.minAmount}</td>
                  <td>{c.maxDiscount ? `Rs.${c.maxDiscount}` : "-"}</td>
                  <td>{new Date(c.expiresAt).toLocaleDateString()}</td>

                  <td>
                    <span
                      className={`cp-status ${
                        c.isActive ? "active" : "inactive"
                      }`}
                    >
                      {c.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="cp-actions">
                    <button
                      className="cp-edit"
                      onClick={() => openEditModal(c)}
                    >
                      <FiEdit />
                    </button>

                    <button
                      className="cp-delete"
                      onClick={() => deleteCoupon(c._id)}
                    >
                      <FiTrash2 />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ------------------------------------------------------
        ADD / EDIT MODAL
      --------------------------------------------------------- */}
      {modalOpen && (
        <div className="cp-modal">
          <div className="cp-modal-content">
            <h2>{isEdit ? "Edit Coupon" : "Add Coupon"}</h2>

            <div className="cp-form-group">
              <label>Coupon Code *</label>
              <input
                type="text"
                name="code"
                value={form.code}
                onChange={handleChange}
              />
            </div>

            <div className="cp-form-group">
              <label>Type *</label>
              <select name="type" value={form.type} onChange={handleChange}>
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount</option>
              </select>
            </div>

            <div className="cp-form-group">
              <label>Value *</label>
              <input
                type="number"
                name="value"
                value={form.value}
                onChange={handleChange}
              />
            </div>

            <div className="cp-form-group">
              <label>Minimum Order Amount *</label>
              <input
                type="number"
                name="minAmount"
                value={form.minAmount}
                onChange={handleChange}
              />
            </div>

            <div className="cp-form-group">
              <label>Max Discount (Optional)</label>
              <input
                type="number"
                name="maxDiscount"
                value={form.maxDiscount}
                onChange={handleChange}
              />
            </div>

            <div className="cp-form-group">
              <label>Expiry Date *</label>
              <input
                type="date"
                name="expiresAt"
                value={form.expiresAt}
                onChange={handleChange}
              />
            </div>

            <div className="cp-form-group cp-check">
              <label>Active Status</label>
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
              />
            </div>

            <div className="cp-modal-actions">
              <button
                className="cp-save"
                onClick={isEdit ? updateCoupon : createCoupon}
              >
                {isEdit ? "Update" : "Save"}
              </button>
              <button className="cp-cancel" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCoupons;
