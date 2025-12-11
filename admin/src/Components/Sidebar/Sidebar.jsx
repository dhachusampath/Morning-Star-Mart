import React, { useState } from "react";
import {
  LayoutDashboard,
  BarChart3,
  Package,
  FileText,
  Bell,
  Settings,
  Users,
  Menu,
  Search,
  LogOut,
  Boxes,
  ClipboardList,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Sidebar.css";

const DashboardLayout = ({ children }) => {
  const [isOpen, setIsOpen] = useState(true);
  const navigate = useNavigate();
  const [productOpen, setProductOpen] = useState(false);

  // LOGOUT FUNCTION
  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn");
    navigate("/admin-login");
  };

  return (
    <div className="layout-container-uni">
      {/* Sidebar */}
      <aside className={`sidebar-uni ${isOpen ? "open" : "collapsed"}`}>
        <div>
          {/* --- TOP BRAND SECTION --- */}
          <div className="sidebar-top-uni">
            <div className="brand-uni">
              <LayoutDashboard className="brand-icon-uni" />
              {isOpen && <span className="brand-text-uni">Admin</span>}
            </div>
            <button
              className="menu-toggle-uni"
              onClick={() => setIsOpen(!isOpen)}
            >
              <Menu size={20} />
            </button>
          </div>

          {/* --- MENU --- */}
          <nav className="menu-uni">
            <NavLink to="/" className="menu-item-uni">
              <LayoutDashboard size={18} /> {isOpen && <span>Dashboard</span>}
            </NavLink>

            <NavLink to="/users" className="menu-item-uni">
              <Users size={18} /> {isOpen && <span>Users</span>}
            </NavLink>

            <div
              className="menu-item-uni dropdown-uni"
              onClick={() => setProductOpen(!productOpen)}
            >
              <Boxes size={18} />
              {isOpen && <span>Products</span>}
            </div>

            {productOpen && (
              <div className="dropdown-list-uni">
                <NavLink to="/products" className="dropdown-item-uni">
                  All Products
                </NavLink>
                <NavLink to="/product-review" className="dropdown-item-uni">
                  Review Management
                </NavLink>
                <NavLink to="/product-seo" className="dropdown-item-uni">
                  SEO Tags Update
                </NavLink>
                <NavLink to="/product-inventory" className="dropdown-item-uni">
                  Inventory
                </NavLink>

                <NavLink to="/coupon-code" className='dropdown-item-uni'>
                Coupon Code
                </NavLink>
                <NavLink to="/categories" className="dropdown-item-uni">
                Category
                </NavLink>
              </div>
            )}

            <NavLink to="/allorders" className="menu-item-uni">
              <ClipboardList size={18} /> {isOpen && <span>Orders</span>}
            </NavLink>

            <NavLink to="/report" className="menu-item-uni">
              <FileText size={18} /> {isOpen && <span>Reports</span>}
            </NavLink>

            <NavLink to="/404" className="menu-item-uni">
              <Settings size={18} /> {isOpen && <span>Settings</span>}
            </NavLink>
          </nav>
        </div>

        {/* --- BOTTOM USER + LOGOUT --- */}
        <div className="sidebar-bottom-uni">
          <div className="user-uni">
            <div className="avatar-uni">A</div>
            {isOpen && (
              <div>
                <p className="user-name-uni">Admin User</p>
                <p className="user-email-uni">admin@morningstarmart.com</p>
              </div>
            )}
          </div>

          {/* LOGOUT BUTTON */}
          <button className="logout-btn-uni" onClick={handleLogout}>
            <LogOut size={18} />
            {isOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Section */}
      <div className="main-section-uni">
        <header className="header-uni">
          <div className="search-box-uni">
            <Search size={18} />
            <input type="text" placeholder="Search..." />
          </div>

          <div className="header-actions-uni">
            <div className="profile-uni">
              <div className="profile-avatar-uni">A</div>
              <div>
                <p className="profile-name-uni">Admin User</p>
                <p className="profile-role-uni">Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <main className="content-uni">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
