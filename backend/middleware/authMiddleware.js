const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ msg: "No token, authorization denied" });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "fallback-secret-key"
    );

    // ✅ SUPPORT BOTH TOKEN TYPES
    req.userId = decoded.userId || decoded.id;

    if (!req.userId) {
      return res.status(401).json({ msg: "Invalid token payload" });
    }

    next();
  } catch (error) {
    return res.status(401).json({ msg: "Invalid or expired token" });
  }
};
