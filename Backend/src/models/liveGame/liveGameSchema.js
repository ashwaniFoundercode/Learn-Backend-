const { pool } = require("../../config/db.config")

const liveGameTable = async () => {
    const sql = `
    CREATE TABLE IF NOT EXISTS LiveGame (
        id INT AUTO_INCREMENT PRIMARY KEY,
        gameId INT,
        facebookURL VARCHAR(200),
        youtube_url VARCHAR(200)
    ) ENGINE=InnoDB;
    `;
    
    await pool.query(sql);
}

module.exports = liveGameTable;