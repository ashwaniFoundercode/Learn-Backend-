/**
- User Panel Controller
- Yahan User ke saare actions (login, register, profile etc.) ka logic hota hai.
 */

const { pool: db } = require("../../config/db.config");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// 1. User Register
const userRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name are required"
      });
    }
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "email are required"
      });
    }
    if (!password) {
      return res.status(400).json({
        success: false,
        message: " password are required"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = `
      INSERT INTO users (name, email, password)
      VALUES(?,?,?)
    `;

    const [result] = await db.query(sql, [name, email, hashedPassword]);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: { id: result.insertId, name, email }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 2. User Login
const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "email are required"
      });
    }
    
    if (!password) {
      return res.status(400).json({
        success: false,
        message: " password are required"
      });
    }

    const [users] = await db.query(
      "SELECT id, name, email, password FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    const user = users[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = jwt.sign(
      { id: user.id, role: "user" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Cookie mein token set karein
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.status(200).json({
      success: true,
      message: "User login successful",
      token,
      data: { id: user.id, name: user.name, email: user.email, role: "user" }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 3. User Profile
const getUserProfile = async (req, res) => {

  console.log("Fetching user profile for user ID:");

  try {
    const [users] = await db.query(
      "SELECT id, name, email, created_at FROM users ",
    );
    const user = users[0];

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      profile: user
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  userRegister,
  userLogin,
  getUserProfile
};