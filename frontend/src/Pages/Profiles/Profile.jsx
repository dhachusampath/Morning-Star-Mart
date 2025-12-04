import React, { useState, useEffect } from "react";
import { User, Lock, CreditCard, Edit3, Upload } from "lucide-react";
import axios from "axios";
import { useUser } from "../../Context/UserContext";
import "./Profile.css";

const API = "http://localhost:5000/api/auth";

const Profile = () => {
  const { updateUser } = useUser();
  const token = localStorage.getItem("token");

  const [activeSection, setActiveSection] = useState("profile");
  const [editing, setEditing] = useState(false);

  // PASSWORD MODAL
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    address: "",
    phone: "",
    location: "",
    pincode: "",
  });

  const [profileImage, setProfileImage] = useState("/dummy-user.png");
  const [addresses, setAddresses] = useState([]);

  /* LOAD PROFILE */
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await axios.get(`${API}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.data || !res.data.user) {
          console.warn("User data is missing or null");
          return; // ⛔ Prevent crashing
        }

        const data = res.data.user;

        setProfileData({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          email: data.email || "",
          address: data.address || "",
          phone: data.phone || "",
          location: data.location || "",
          pincode: data.pincode || "",
        });

        setAddresses(data.billingAddresses || []);

        if (data.profileImage) {
          setProfileImage(`http://localhost:5000/${data.profileImage}`);
        }

        updateUser(data);
      } catch (err) {
        console.log("Profile fetch failed:", err);
      }
    };

    loadProfile();
  }, [token]);

  /* SAVE PROFILE */
  const saveProfile = async () => {
    try {
      const res = await axios.put(
        `${API}/profile`,
        {
          firstName: profileData.firstName,
          lastName: profileData.lastName,
          address: profileData.address,
          phone: profileData.phone,
          location: profileData.location,
          pincode: profileData.pincode,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      updateUser(res.data.user);
      setEditing(false);
      alert("Profile updated!");
    } catch (err) {
      alert("Update failed!");
    }
  };

  /* UPLOAD IMAGE */
  const uploadImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const form = new FormData();
    form.append("image", file);

    try {
      const res = await axios.put(`${API}/profile-image`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setProfileImage(`http://localhost:5000/${res.data.image}`);
      alert("Image Updated!");
    } catch (err) {
      alert("Image upload failed!");
    }
  };

  /* UPDATE PASSWORD (MODAL SUBMIT) */
  const updatePassword = async () => {
    try {
      await axios.put(
        `${API}/profile-password`,
        { currentPassword, newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Password updated!");
      setShowPasswordModal(false);
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      alert("Password update failed!");
    }
  };

  /* ADD ADDRESS */
  const addAddress = () => {
    setAddresses([
      ...addresses,
      {
        country: "",
        state: "",
        address: "",
        city: "",
        postalCode: "",
      },
    ]);
  };

  /* SAVE BILLING */
  const saveBilling = async () => {
    try {
      await axios.put(
        `${API}/billing`,
        { addresses },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Billing Updated!");
    } catch (err) {
      alert("Billing update failed!");
    }
  };

  return (
    <div className="msm-profile-wrapper">
      {/* SIDEBAR */}
      <div className="msm-sidebar">
        <button
          className={`msm-sidebar-item ${
            activeSection === "profile" ? "active" : ""
          }`}
          onClick={() => setActiveSection("profile")}
        >
          <User size={18} /> Personal Information
        </button>

        <button
          className={`msm-sidebar-item ${
            activeSection === "password" ? "active" : ""
          }`}
          onClick={() => setActiveSection("password")}
        >
          <Lock size={18} /> Login & Password
        </button>

        <button
          className={`msm-sidebar-item ${
            activeSection === "billing" ? "active" : ""
          }`}
          onClick={() => setActiveSection("billing")}
        >
          <CreditCard size={18} /> Billing Address
        </button>
      </div>

      {/* MAIN AREA */}
      <div className="msm-main">
        <div className="msm-profile-card">
          {/* ONLY SHOW IMAGE + NAME IN PROFILE SECTION */}
          {activeSection === "profile" && (
            <div className="msm-avatar-section">
              <div className="msm-avatar-wrapper">
                <img src={profileImage} className="msm-avatar" />
              </div>

              <label className="msm-upload-btn">
                <Upload size={14} /> Upload
                <input type="file" accept="image/*" onChange={uploadImage} />
              </label>

              <h2 className="msm-profile-name">
                {profileData.firstName} {profileData.lastName}
              </h2>
            </div>
          )}

          {/* PERSONAL INFO */}
          {activeSection === "profile" && (
            <>
              <div className="msm-section-row">
                <h3>Personal Information</h3>
                <Edit3
                  className="msm-edit-icon"
                  onClick={() => setEditing(!editing)}
                />
              </div>

              <div className="msm-two-col">
                <div className="msm-input-group">
                  <label>First Name</label>
                  <input
                    disabled={!editing}
                    value={profileData.firstName}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        firstName: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="msm-input-group">
                  <label>Last Name</label>
                  <input
                    disabled={!editing}
                    value={profileData.lastName}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        lastName: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="msm-input-group">
                <label>Email</label>
                <input disabled value={profileData.email} />
              </div>

              <div className="msm-input-group">
                <label>Address</label>
                <input
                  disabled={!editing}
                  value={profileData.address}
                  onChange={(e) =>
                    setProfileData({ ...profileData, address: e.target.value })
                  }
                />
              </div>

              <div className="msm-two-col">
                <div className="msm-input-group">
                  <label>Phone Number</label>
                  <input
                    disabled={!editing}
                    value={profileData.phone}
                    onChange={(e) =>
                      setProfileData({ ...profileData, phone: e.target.value })
                    }
                  />
                </div>

                <div className="msm-input-group">
                  <label>Pincode</label>
                  <input
                    disabled={!editing}
                    value={profileData.pincode}
                    onChange={(e) =>
                      setProfileData({
                        ...profileData,
                        pincode: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              {editing && (
                <button className="msm-submit-btn" onClick={saveProfile}>
                  Save Changes
                </button>
              )}
            </>
          )}

          {/* PASSWORD SECTION */}
          {activeSection === "password" && (
            <>
              <h3>Login & Password</h3>
              <button
                className="msm-submit-btn"
                onClick={() => setShowPasswordModal(true)}
              >
                Update Password
              </button>
            </>
          )}

          {/* BILLING */}
          {activeSection === "billing" && (
            <>
              <div className="msm-section-row">
                <h3>Billing Address</h3>
                <button className="msm-add-btn" onClick={addAddress}>
                  + Add Address
                </button>
              </div>

              {addresses.map((addr, index) => (
                <div className="msm-address-card" key={index}>
                  <div className="msm-input-group">
                    <label>Address</label>
                    <input
                      value={addr.address}
                      onChange={(e) =>
                        setAddresses(
                          addresses.map((a, i) =>
                            i === index ? { ...a, address: e.target.value } : a
                          )
                        )
                      }
                    />
                  </div>

                  <div className="msm-input-group">
                    <label>State</label>
                    <input
                      value={addr.state}
                      onChange={(e) =>
                        setAddresses(
                          addresses.map((a, i) =>
                            i === index ? { ...a, state: e.target.value } : a
                          )
                        )
                      }
                    />
                  </div>

                  <div className="msm-two-col">
                    <div className="msm-input-group">
                      <label>City</label>
                      <input
                        value={addr.city}
                        onChange={(e) =>
                          setAddresses(
                            addresses.map((a, i) =>
                              i === index ? { ...a, city: e.target.value } : a
                            )
                          )
                        }
                      />
                    </div>

                    <div className="msm-input-group">
                      <label>Postal Code</label>
                      <input
                        value={addr.postalCode}
                        onChange={(e) =>
                          setAddresses(
                            addresses.map((a, i) =>
                              i === index
                                ? { ...a, postalCode: e.target.value }
                                : a
                            )
                          )
                        }
                      />
                    </div>
                  </div>

                  <div className="msm-input-group">
                    <label>Country</label>
                    <input
                      value={addr.country}
                      onChange={(e) =>
                        setAddresses(
                          addresses.map((a, i) =>
                            i === index ? { ...a, country: e.target.value } : a
                          )
                        )
                      }
                    />
                  </div>
                </div>
              ))}

              <button className="msm-submit-btn" onClick={saveBilling}>
                Save Billing Details
              </button>
            </>
          )}
        </div>
      </div>

      {/* PASSWORD MODAL */}
      {showPasswordModal && (
        <div className="msm-modal-overlay">
          <div className="msm-modal">
            <h3>Update Password</h3>

            <div className="msm-input-group">
              <label>Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="msm-input-group">
              <label>New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="msm-modal-actions">
              <button
                className="msm-cancel-btn"
                onClick={() => setShowPasswordModal(false)}
              >
                Cancel
              </button>

              <button className="msm-submit-btn" onClick={updatePassword}>
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
