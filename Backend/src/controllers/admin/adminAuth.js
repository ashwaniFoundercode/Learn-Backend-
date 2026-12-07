const { pool: db } = require("../../config/db.config");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const adminRegister = async (req, res) => {


  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required"
    });
  }

  const [existingAdmins] = await db.query(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [email]
  );
  if (existingAdmins.length > 0) {
    return res.status(409).json({
      success: false,
      message: "Email already registered"
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const [result] = await db.query(
    "INSERT INTO users (name, email, password, user_role) VALUES (?, ?, ?, 'admin')",
    [name, email, hashedPassword]
  );

  return res.status(201).json({
    success: true,
    message: "Admin registered successfully",
    data: { id: result.insertId, name, email }
  });
};


const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  const [admins] = await db.query(
    "SELECT id, name, email, password FROM users WHERE email = ? AND user_role = 'admin' LIMIT 1",
    [email]
  );
  const admin = admins[0];
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password"
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: "JWT_SECRET is not configured"
    });
  }

  const token = jwt.sign(
    { id: admin.id, role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  return res.status(200).json({
    success: true,
    message: "Admin login successful",
    token,
    data: { id: admin.id, name: admin.name, email: admin.email, role: "admin" }
  });
};


const getProfile = async (req, res) => {
const id = req?.params?.id;


  const [admins] = await db.query(
    "SELECT id, name, email, created_at FROM users WHERE id = ? AND user_role = 'admin' LIMIT 1",
    [id]
  );

  if (!admins || admins.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Admin not found"
    });
  }

  return res.status(200).json({
    success: true,
    message: "Admin profile fetched successfully",
    profile: admins[0]
  });
};



module.exports = {
  adminLogin,
  adminRegister,
  getProfile,
};
