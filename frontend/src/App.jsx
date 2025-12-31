import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar";
import Footer from "./Components/Footer/Footer";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Categories from "./Categories/Categories";
import WhatsAppFloatIcon from "./Components/WhatsAppFloatIcon/WhatsAppFloatIcon";
import ScrollToTop from "./Components/ScrollTop";
import ProductPage from "./Components/Product/ProductPage";
import ContactPage from "./Pages/ContactPage";
import TermsConditions from "./Pages/Policies/TermsConditions";
import PrivacyPolicy from "./Pages/Policies/RefundPolicy";
import RefundPolicy from "./Pages/Policies/ReturnPolicy";
import { UserProvider } from "./Context/UserContext";
import BlogPage from "./Pages/Blogs/page/BlogPage";
import BlogPage2 from "./Pages/Blogs/page/BlogPage2";
import BlogPage3 from "./Pages/Blogs/page/BlogPage3";
import BlogPage4 from "./Pages/Blogs/page/BlogPage4";
import BlogPage5 from "./Pages/Blogs/page/BlogPage5";
import BlogList from "./Pages/Blogs/page/BlogList";
import { CartProvider } from "./Context/CartContext"; // ✅ Keep this
import CartSidebar from "./Components/Cart/CartSidebar";
import Profile from "./Pages/Profiles/Profile";
import CheckoutPage from "./Components/Checkout/Checkout";

import AuthPage from "./Components/Auth/AuthModal";
import MyOrders from "./Components/MyOrders/MyOrders";
import OrderFailed from "./Components/OrderResult/OrderFailed";
import OrderSuccess from "./Components/OrderResult/OrderSuccess";

import Sale from "./Sale/Sale";
const App = () => {
  return (
    <BrowserRouter>
      <UserProvider>
        {/* ✅ Wrap everything inside CartProvider */}
        <CartProvider>
          <Navbar />
          <ScrollToTop />

          <CartSidebar />

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/account" element={<AuthPage />} />
            <Route path="/sale/:slug" element={<Sale />} />
            {/* Policy Routes */}
            <Route path="/terms-conditions" element={<TermsConditions />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/refund-policy" element={<RefundPolicy />} />

            <Route path="/blog" element={<BlogList />} />
            <Route
              path="/blog/3x-omega-3-fish-oil-benefits"
              element={<BlogPage />}
            />
            <Route
              path="/how-to-use-total-wellness-trio-pro-optimal-health-morning-star-mart"
              element={<BlogPage2 />}
            />

            <Route
              path="/xtreme-booster-natural-testosterone-support-men"
              element={<BlogPage3 />}
            />
            <Route
              path="/vitamin-c-chewable-tablets-benefits-immunity-skin-health"
              element={<BlogPage4 />}
            />
            <Route path="/profile" element={<Profile />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/micronized-creatine-monohydrate-for-beginners-tips-benefits-morning-star-mart" element={<BlogPage5 />} />
            <Route
              path="/order-success"
              element={
                <OrderSuccess
                  orderId={new URLSearchParams(window.location.search).get(
                    "orderId"
                  )}
                />
              }
            />
            <Route
              path="/order-failed"
              element={
                <OrderFailed
                  orderId={new URLSearchParams(window.location.search).get(
                    "orderId"
                  )}
                />
              }
            />
          </Routes>

          <WhatsAppFloatIcon />
          <Footer />
        </CartProvider>
      </UserProvider>
    </BrowserRouter>
  );
};

export default App;
