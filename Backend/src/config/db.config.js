/**
 * MySQL Database Configuration & Connection Pool
 */

const mysql = require('mysql2/promise');
const path = require('path');

// Ensure .env is loaded regardless of current directory
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

/**
 * DB Connection Test Function
 */
const configDB = async () => {
  try {
    const connection = await pool.getConnection();
    console.log(` Connected to MySQL Database [${process.env.DB_NAME}] successfully!`);
    connection.release();
    return pool;
  } catch (error) {
    console.error(` MySQL Connection Error:`, error.message);
    throw error;
  }
};

// Exports (Function + Pool for queries)
module.exports = configDB;
module.exports.configDB = configDB;
module.exports.pool = pool;
