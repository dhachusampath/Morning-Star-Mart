import React from "react";
import ReactDOM from "react-dom/client";
import { StrictMode } from "react";

import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App.jsx";
import { CartProvider } from "./Context/CartContext";
import "./index.css";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <CartProvider>
        <App />
      </CartProvider>
    </GoogleOAuthProvider>
  </StrictMode>
);
