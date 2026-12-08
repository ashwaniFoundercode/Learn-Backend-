const { pool: db } = require("../../config/db.config");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const adminRegister = async (req, res) => {


  const { name, email, password } = req.body;
  if (!name ) {
    return res.status(400).json({
      success: false,
      message: "Name are required"
    });
  }
  if ( !email ) {
    return res.status(400).json({
      success: false,
      message: "email are required"
    });
  }
  if ( !password) {
    return res.status(400).json({
      success: false,
      message: " password are required"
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

  if (!email) {
    return res.status(400).json({ success: false, message: "Email  required" });
  }
  if (!password) {
    return res.status(400).json({ success: false, message: " password required" });
  }

  const [admins] = await db.query(
    "SELECT id, name, email, password FROM users WHERE email = ? AND user_role = 'admin' LIMIT 1",
    [email]
  );
  const admin = admins[0];

  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  const token = jwt.sign(
    { _id: admin.id, role: "admin" },
    process.env.JWT_SECRET,
    { expiresIn: "6h" }
  );

  //  Bearer token JSON response mein bhejo
  return res.status(200).json({
    success: true,
    message: "Admin login successful",
    token,
    tokenType: "Bearer",
    data: { id: admin.id, name: admin.name, email: admin.email, role: "admin" }
  });
};



const getProfile = async (req, res) => {
  try {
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

    return res.send(200).json({
      success: true,
      message: "Admin profile fetched successfully",
      profile: admins[0]
    });

  } catch (error) {
    res.send({
      success: false,
      message: "Server Error " + error
    })
  }
};



const getAllUsers = async (req, res) => {
  // ── 1. Query params se page & limit nikaalo (default: page=1, limit=20) ──
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.max(parseInt(req.query.limit) || 20, 1);

  const offset = (page - 1) * limit; // sahi formula

  try {
    // ── 2. Total count (pagination ke liye zaroori) ──
    const [countResult] = await db.query(
      `SELECT COUNT(*) AS total FROM users`
    );
    const total = countResult[0].total;

    // ── 3. Actual data query with LIMIT + OFFSET ──
    const [users] = await db.query(
      `SELECT id, name, email, created_at 
       FROM users 
       ORDER BY id ASC 
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    // ── 4. Pagination meta calculate karo ──
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    // ── 5. Response ──
    return res.status(200).json({
      stats: {
        totalUsers: total,
      },
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      },
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error: error.message,
    });
  }
};


module.exports = {
  adminLogin,
  adminRegister,
  getProfile,
  getAllUsers
};
