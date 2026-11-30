// Conexão com o MySQL usando um pool de conexões (mysql2/promise).
// Todos os models importam esse "pool" para executar consultas.

require("dotenv").config();
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,

    ssl: process.env.DB_SSL === "true"
        ? {
            rejectUnauthorized: true,
            ...(process.env.DB_SSL_CA
                ? { ca: process.env.DB_SSL_CA }
                : {})
        }
        : undefined,

    waitForConnections: true,
    connectionLimit: 10
});

module.exports = pool;
