import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import Sidebar from "./Components/Sidebar/Sidebar";
import Dashboard from "./Components/Dashboard/Dashboard";
import ProductsPage from "./Components/ProductsPage";
import UserPage from "./Components/users/UserTable";
import AllOrders from "./Components/AllOrders/AllOrders";
import AdminLogin from "./Components/AdminLogin/AdminLogin";
import PrivateRoute from "./PrivateRoute";
import Reports from "./Components/Reports/Reports";
import ProductReview from "./Components/ProductReview/ProductReview";
import ProductSEO from "./Components/Seo/ProductSEO";
import Inventory from "./Components/Inventory/Inventory";
import Category from "./Components/Category/CategoryPanel";
import Coupon from './Components/AdminCoupons/AdminCoupons';
import { StoreProvider } from "./Components/context/Store";

const App = () => {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          {/* LOGIN */}
          <Route path="/admin-login" element={<AdminLogin />} />

          {/* DASHBOARD */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Sidebar>
                  <Dashboard />
                </Sidebar>
              </PrivateRoute>
            }
          />

          {/* PRODUCTS */}
          <Route
            path="/products"
            element={
              <PrivateRoute>
                <Sidebar>
                  <ProductsPage />
                </Sidebar>
              </PrivateRoute>
            }
          />

          {/* USERS */}
          <Route
            path="/users"
            element={
              <PrivateRoute>
                <Sidebar>
                  <UserPage />
                </Sidebar>
              </PrivateRoute>
            }
          />

          {/* ORDERS */}
          <Route
            path="/allorders"
            element={
              <PrivateRoute>
                <Sidebar>
                  <AllOrders />
                </Sidebar>
              </PrivateRoute>
            }
          />

          {/* REPORT */}
          <Route
            path="/report"
            element={
              <PrivateRoute>
                <Sidebar>
                  <Reports />
                </Sidebar>
              </PrivateRoute>
            }
          />

          {/* PRODUCT REVIEW */}
          <Route
            path="/product-review"
            element={
              <PrivateRoute>
                <Sidebar>
                  <ProductReview />
                </Sidebar>
              </PrivateRoute>
            }
          />

          <Route
            path="/categories"
            element={
              <PrivateRoute>
                <Sidebar>
                  <Category />
                </Sidebar>
              </PrivateRoute>
            }
          />

          {/* ⭐ SEO PAGE ROUTE (FINAL FIX) */}
          <Route
            path="/product-seo"
            element={
              <PrivateRoute>
                <Sidebar>
                  <ProductSEO />
                </Sidebar>
              </PrivateRoute>
            }
          />

          
            <Route
            path="/coupon-code"
            element={
              <PrivateRoute>
                <Sidebar>
                 <Coupon />
                </Sidebar>
              </PrivateRoute>
            }
          />
          <Route
            path="/product-inventory"
            element={
              <PrivateRoute>
                <Sidebar>
                  <Inventory />
                </Sidebar>
              </PrivateRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
};

export default App;
