const jwt = require("jsonwebtoken");

const authenticate = (requiredRole) => (req, res, next) => {
  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: "Authentication is not configured"
    });
  }

  const match = /^Bearer\s+(.+)$/i.exec(req.get("authorization") || "");
  if (!match) {
    return res.status(401).json({
      success: false,
      message: "Bearer token is required"
    });
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    if (
      payload === null ||
      typeof payload !== "object" ||
      !Number.isInteger(payload.id) ||
      payload.role !== requiredRole
    ) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to access this resource"
      });
    }

    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token"
      });
    }
    return next(error);
  }
};

module.exports = authenticate;
