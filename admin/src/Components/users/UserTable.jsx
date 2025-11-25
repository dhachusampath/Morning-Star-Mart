import React, { useEffect, useState } from "react";
import axios from "axios";
import { Eye, X } from "lucide-react";
import { useStore } from "../../context/Store";
import "./UserTable.css";


const UsersTable = () => {

  const { API_BASE_URL } = useStore();
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/auth/all-users`).then((res) => {
      if (res.data.success) {
        setUsers(res.data.users);
      }
    });
  }, []);

  return (
    <div className="user-table-wrapper">
      <h2 className="user-table-title">All Users</h2>

      <table className="user-table">
        <thead>
          <tr>
            {/* <th>Profile</th> */}
            <th>Full Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.fullName}</td>
              <td>{u.email}</td>
              <td>{u.phone || "-"}</td>

              <td>
                <button className="view-btn" onClick={() => setSelected(u)}>
                  <Eye size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ===================== MODAL ===================== */}
      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelected(null)}>
              <X size={22} />
            </button>

            <h2 className="modal-title">{selected.fullName}'s Details</h2>

            <img
              src={
                selected.profileImage
                  ? `http://localhost:5000/${selected.profileImage}`
                  : "/default-avatar.png"
              }
              className="modal-avatar"
              alt=""
            />

            <div className="modal-section">
              <p>
                <strong>Email:</strong> {selected.email}
              </p>
              <p>
                <strong>Phone:</strong> {selected.phone || "-"}
              </p>
              <p>
                <strong>Location:</strong> {selected.location || "-"}
              </p>
              <p>
                <strong>Pincode:</strong> {selected.pincode || "-"}
              </p>
              <p>
                <strong>Google Login:</strong>{" "}
                {selected.googleId ? "Yes" : "No"}
              </p>

              <h3 className="billing-title">Billing Addresses</h3>

              {selected.billingAddresses?.length > 0 ? (
                selected.billingAddresses.map((b, i) => (
                  <div key={i} className="billing-card">
                    <p>
                      <strong>Country:</strong> {b.country}
                    </p>
                    <p>
                      <strong>State:</strong> {b.state}
                    </p>
                    <p>
                      <strong>City:</strong> {b.city}
                    </p>
                    <p>
                      <strong>Address:</strong> {b.address}
                    </p>
                    <p>
                      <strong>Postal Code:</strong> {b.postalCode}
                    </p>
                  </div>
                ))
              ) : (
                <p className="no-billing">No Billing Address</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersTable;
