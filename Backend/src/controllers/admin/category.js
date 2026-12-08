const { pool: db } = require("../../config/db.config");

const addCategory = async (req, res) => {
    try {
        const { name, description, is_active } = req.body;

        if (!name ) {
            return res.status(400).json({ message: 'Name fields are required' });
        }
        if (!description ) {
            return res.status(400).json({ message: 'Description fields are required' });
        }
        if ( !is_active) {
            return res.status(400).json({ message: 'Status fields are required' });
        }

        const sql = `
        INSERT INTO categories (name, description,is_active)
        VALUES(?,?,?)
        `;

        const [result] = await db.query(sql, [name, description, is_active]);


        res.send({
            success: true,
            message: 'Category added successfully',
            data: [
                {
                    name,
                    description,
                    is_active
                }
            ]
        })


    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error: ---' + error.message });
    }

}


const getCategory = async (req, res) => {
  try {
    const sql = `SELECT * FROM categories ORDER BY id DESC`;
    const [rows] = await db.query(sql);

    return res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: rows
    });
  } catch (error) {
    console.error("Get Category Error:", error);
    return res.status(500).json({
      success: false,
      message: "Server Error: " + error.message
    });
  }
};

module.exports = {
    addCategory,
    getCategory
}