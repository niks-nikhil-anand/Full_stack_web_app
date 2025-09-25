import jwt from "jsonwebtoken";
import { connectDB } from "../lib/connectDB.js";
import { User } from "../models/userModels.js";

const verifyToken = async (req, res, next) => {
  try {
    const token = req.cookie.token;
    if (!token) {
      return res.status(401).json({
        error: "Access denied",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    if (!decoded) {
      return res.status(400).json({ error: "unable to decode the token" });
    }
    await connectDB();
    const user = await User.findById(decoded.id).select(-password);

    if (!user) {
      return res.status(404).json({
        error: "No user found",
      });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({ error: "Internal server error" });
  }
};

export default verifyToken;
