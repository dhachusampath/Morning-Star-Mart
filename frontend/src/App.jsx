import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar";
import Footer from "./Components/Footer/Footer";
import Home from "./Pages/Home";
import About from "./Pages/About";
import Categories from "./Categories/Categories";
import WhatsAppFloatIcon from "./Components/WhatsAppFloatIcon/WhatsAppFloatIcon";
import { CartProvider } from "./Context/CartContext";
import SideCartPanel from "./Context/CartSlideBar";
import CartOverlay from "./Components/CartOverlay";
import ScrollToTop from "./Components/ScrollTop";
import ProductPage from "./Components/Product/ProductPage";
import FullCart from "./Components/FullCart/FullCart";
import Checkout from "./Components/Checkout/Checkout";
import ContactPage from "./Pages/ContactPage";
import TermsConditions from "./Pages/Policies/TermsConditions";
import PrivacyPolicy from "./Pages/Policies/RefundPolicy";
import RefundPolicy from "./Pages/Policies/ReturnPolicy";


const App = () => {
  return (
    <BrowserRouter>
      <CartProvider>
        <Navbar />
        <SideCartPanel />
        <CartOverlay />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/cart" element={<FullCart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/contact" element={<ContactPage />} />
          {/* Policy Routes */}
          <Route path="/terms-conditions" element={<TermsConditions />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
      
        </Routes>
        <WhatsAppFloatIcon />
        <Footer />
      </CartProvider>
    </BrowserRouter>
  );
};

export default App;