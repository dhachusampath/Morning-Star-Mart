const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    console.log("🔐 Incoming request:", req.method, req.originalUrl);

    const authHeader = req.headers.authorization;
    console.log("📌 Authorization Header:", authHeader);

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("❌ No token found in header.");
      return res.status(401).json({ msg: "No token, authorization denied" });
    }

    const token = authHeader.split(" ")[1];
    console.log("🔑 Extracted Token:", token);

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "fallback-secret-key"
    );

    console.log("🧾 Decoded Token:", decoded);

    // Attach user ID to req
    req.userId = decoded.userId;
    console.log("👤 Attached userId:", req.userId);

    next();
    
  } catch (error) {
    console.log("🔥 Token validation failed:", error.message);
    return res.status(401).json({ msg: "Invalid or expired token" });
  }
};
