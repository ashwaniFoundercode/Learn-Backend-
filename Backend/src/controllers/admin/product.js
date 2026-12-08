const { pool: db } = require("../../config/db.config");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const multer = require("multer");

const uploadDirectory = path.join(__dirname, "../../../uploads/products");
const imageExtensions = new Map([
    ["image/jpeg", ".jpg"],
    ["image/png", ".png"],
    ["image/webp", ".webp"],
]);

const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, callback) => {
            fs.mkdir(uploadDirectory, { recursive: true }, (error) => {
                callback(error, uploadDirectory);
            });
        },
        filename: (req, file, callback) => {
            callback(null, `${crypto.randomBytes(16).toString("hex")}${imageExtensions.get(file.mimetype)}`);
        },
    }),
    fileFilter: (req, file, callback) => {
        if (!imageExtensions.has(file.mimetype)) {
            callback(new Error("Only JPEG, PNG, and WebP images are allowed"));
            return;
        }
        callback(null, true);
    },
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

const uploadProductImage = (req, res, next) => {
    upload.single("product_image")(req, res, (error) => {
        if (!error) {
            next();
            return;
        }

        const isFileTooLarge = error.code === "LIMIT_FILE_SIZE";
        res.status(isFileTooLarge ? 413 : 400).json({
            success: false,
            message: isFileTooLarge
                ? "Product image must be 5 MB or smaller"
                : error.message,
        });
    });
};

const removeUploadedFile = (filePath) => {
    if (!filePath) return;

    fs.unlink(filePath, (error) => {
        if (error && error.code !== "ENOENT") {
            console.error("Failed to remove uploaded product image:", error);
        }
    });
};

const addProducts = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      discount_price,
      stock,
      category_id,
      created_by,
      is_active,
      sub_category_id,
    } = req.body;

    // 1. Pehle product_image define karein (validation se upar)
    const product_image = req.file
      ? `${req.protocol}://${req.get("host")}/uploads/products/${req.file.filename}`
      : null;

    // 2. Sirf schema ke NOT NULL required fields ko validate karein
    if (
      !title?.trim() ||
      !description?.trim() ||
      price === undefined ||
      price === "" ||
      !category_id ||
      !created_by
    ) {
      removeUploadedFile(req.file?.path);
      return res.status(400).json({
        success: false,
        message: "Title, description, price, category_id, and created_by are required",
      });
    }

    // 3. Optional & default fields ko properly normalize karein
    const normalizedPrice = Number(price);
    const normalizedDiscountPrice =
      discount_price !== undefined && discount_price !== "" && discount_price !== null
        ? Number(discount_price)
        : null;
    const normalizedStock =
      stock !== undefined && stock !== "" && stock !== null ? Number(stock) : 0;
    const normalizedSubCategoryId =
      sub_category_id !== undefined && sub_category_id !== "" && sub_category_id !== null
        ? Number(sub_category_id)
        : null;
    const normalizedIsActive =
      is_active === undefined || is_active === ""
        ? 1
        : is_active === true || is_active === "true" || is_active === "1" || is_active === 1
        ? 1
        : 0;

    const sql = `
      INSERT INTO products (
        title,
        description,
        price,
        discount_price,
        stock,
        category_id,
        created_by,
        is_active,
        sub_category_id,
        product_image
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      title.trim(),
      description.trim(),
      normalizedPrice,
      normalizedDiscountPrice,
      normalizedStock,
      Number(category_id),
      Number(created_by),
      normalizedIsActive,
      normalizedSubCategoryId,
      product_image,
    ]);

    return res.status(201).json({
      success: true,
      message: "Product added successfully",
      data: [
        {
          id: result.insertId,
          title: title.trim(),
          description: description.trim(),
          price: normalizedPrice,
          discount_price: normalizedDiscountPrice,
          stock: normalizedStock,
          category_id: Number(category_id),
          created_by: Number(created_by),
          is_active: normalizedIsActive,
          sub_category_id: normalizedSubCategoryId,
          product_image,
        },
      ],
    });
  } catch (error) {
    removeUploadedFile(req.file?.path);
    return res.status(500).json({
      success: false,
      message: "Server error: " + error.message,
    });
  }
};

const getProducts = async (req, res) => {
    try {
        const sql = `SELECT * FROM products`;
        const [results] = await db.query(sql);
        res.json({ success: true, data: results });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, price, discount_price, stock, category_id, created_by, is_active, sub_category_id } = req.body;


        const sql = `UPDATE products SET title = ?, description = ?, price = ?, discount_price = ?, stock = ?, category_id = ?, created_by = ?, is_active = ?, sub_category_id = ? WHERE id = ?`;

        const [result] = await db.query(sql, [title, description, price, discount_price, stock, category_id, created_by, is_active, sub_category_id, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, message: 'Product updated successfully', data: { id, title, description, price, discount_price, stock, category_id, created_by, is_active, sub_category_id } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `DELETE FROM products WHERE id = ?`;
        const [result] = await db.query(sql, [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {
    uploadProductImage,
    addProducts,
    getProducts,
    updateProduct,
    deleteProduct
}