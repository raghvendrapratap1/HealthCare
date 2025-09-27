import jwt from "jsonwebtoken";

/**
 * @typedef {Object} JwtPayload
 * @property {string} id
 * @property {"patient" | "doctor" | "admin"} role
 */

export function requireAuth(roles) {
  return (req, res, next) => {
    try {
      const header = req.headers.authorization;
      const token = header?.startsWith("Bearer ") ? header.slice(7) : req.cookies?.token;
      if (!token) return res.status(401).json({ message: "Unauthorized" });
      const secret = process.env.JWT_SECRET;
      if (!secret) return res.status(500).json({ message: "Server not configured (JWT secret missing)" });
      const decoded = jwt.verify(token, secret);
      req.user = decoded;
      if (roles && roles.length > 0 && !roles.includes(decoded.role)) {
        return res.status(403).json({ message: "Forbidden" });
      }
      next();
    } catch (err) {
      return res.status(401).json({ message: "Unauthorized" });
    }
  };
}
