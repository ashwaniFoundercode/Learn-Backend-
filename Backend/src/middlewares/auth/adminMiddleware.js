const jwt = require('jsonwebtoken');
const User = require('../../models/users/userSchema');
const { pool: db } = require("../../config/db.config"); 

const adminMiddleware = async (req, res, next) => {
  try {
    // 1. Header se token nikaalo
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: "Authorization header missing or not Bearer"
      });
    }

    // 2. "Bearer " hata ke sirf token lo
    const token = authHeader.split(' ')[1];   // ya authHeader.slice(7)

    if (!token) {
      return res.status(401).json({ success: false, message: "Token missing" });
    }

    // 3. Verify karo
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    if (payload.role !== 'admin') {
      return res.status(403).json({ success: false, message: "Not an admin" });
    }


    // 5. DB check
    const [rows] = await db.query(
      "SELECT id, name, email FROM users WHERE id = ? LIMIT 1",
      [payload._id]
    );
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    // 6. req mein user attach karo
    req.user = user;
    req.token = token;     // logout ke time Redis mein daalne ke liye useful
    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: "Token expired" });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: "Invalid token" });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = adminMiddleware;   // ✅ default export