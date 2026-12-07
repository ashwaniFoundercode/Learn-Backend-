const { pool } = require('../../config/db.config');

const createProductTables = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      price DECIMAL(10, 2) NOT NULL,
      discount_price DECIMAL(10, 2),
      stock INT NOT NULL DEFAULT 0,
      category_id INT NOT NULL,
      product_image VARCHAR(255) NULL,
      sub_category_id INT,
      created_by INT NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_title (title),
      CONSTRAINT fk_products_category
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
      CONSTRAINT fk_products_creator
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  const [imageColumns] = await pool.query(`
    SELECT COLUMN_NAME
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'products'
      AND COLUMN_NAME IN ('product_image', 'profile_image')
  `);
  const columnNames = imageColumns.map((column) => column.COLUMN_NAME);

  if (!columnNames.includes('product_image') && columnNames.includes('profile_image')) {
    await pool.query(`
      ALTER TABLE products
      CHANGE COLUMN profile_image product_image VARCHAR(255) NULL
    `);
  } else if (!columnNames.includes('product_image')) {
    await pool.query(`
      ALTER TABLE products
      ADD COLUMN product_image VARCHAR(255) NULL AFTER category_id
    `);
  }
};

module.exports = createProductTables;
