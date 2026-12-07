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

        const { title, description, price, discount_price, stock, category_id, created_by, is_active, sub_category_id } = req.body;
        const product_image = req.file
            ? `${req.protocol}://${req.get("host")}/uploads/products/${req.file.filename}`
            : null;

        if (!title || !description || !price || !discount_price || !stock || !category_id || !created_by || !is_active || !sub_category_id || !product_image) {
            removeUploadedFile(req.file?.path);
            return res.status(400).json({ message: 'All fields are required' });
        }

        const sql = `
        INSERT INTO products (title, description, price, discount_price, stock, category_id, created_by, is_active, sub_category_id, product_image)
        VALUES(?,?,?,?,?,?,?,?,?,?)
        `;

        const [result] = await db.query(sql, [title, description, price, discount_price, stock, category_id, created_by, is_active, sub_category_id, product_image]);


        res.send({
            success: true,
            message: 'Product added successfully',
            data: [
                {
                    id: result.insertId,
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
                }
            ]
        })


    }
    catch (error) {
        removeUploadedFile(req.file?.path);
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }

}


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