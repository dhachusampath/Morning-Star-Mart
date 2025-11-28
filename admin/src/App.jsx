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
import { StoreProvider } from "./Components/context/Store";

const App = () => {
  return (
        <StoreProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/admin-login" element={<AdminLogin />} />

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
      </Routes>
    </BrowserRouter>
        </StoreProvider>
  );
};

export default App;
