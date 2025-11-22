import React from "react";
import ReactDOM from "react-dom/client";
import { StrictMode } from "react";

import { GoogleOAuthProvider } from "@react-oauth/google";
import App from "./App.jsx";
import { CartProvider } from "./Context/CartContext"; // ✅ import your CartProvider
import "./index.css";

const GOOGLE_CLIENT_ID =
  "73410052613-tiakrsg5pp4iol9mahtrh8rum9fbbndo.apps.googleusercontent.com";

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>

      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <CartProvider>
          {" "}
          {/* ✅ Wrap App inside CartProvider */}
          <App />
        </CartProvider>
      </GoogleOAuthProvider>

  </StrictMode>
);
