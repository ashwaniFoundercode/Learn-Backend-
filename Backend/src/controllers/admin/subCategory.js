const { pool: db } = require("../../config/db.config");

const addSubCategory = async (req, res) => {
    try {
        const { name, description, category_id, is_active } = req.body;


        if (!name || !description || !category_id || !is_active) {
            return res.status(400).json({ message: 'All fields are required' });
        }



        const sql = `
        INSERT INTO sub_categories (name, description, category_id, is_active)
        VALUES(?,?,?,?)`

        const [result] = await db.query(sql, [name, description, category_id, is_active]);

        res.send({
            success: true,
            message: 'Sub-category added successfully',
            data: [
                {
                    id: result.insertId,
                    name,
                    description,
                    category_id,
                    is_active
                }
            ]
        });


    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }
}


const getSubCategory=async (req,res) => {
    try {
    const sql = `SELECT * FROM sub_categories ORDER BY id DESC`;
    const [rows] = await db.query(sql);

    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: rows
    });
  } catch (error) {
    console.error("Get Sub-Category Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error: " + error.message
    });
  }
}

module.exports = {
    addSubCategory,getSubCategory
}