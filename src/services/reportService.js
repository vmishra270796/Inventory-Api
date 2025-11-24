const db = require('../config/db');
const { format } = require('fast-csv');

const streamProductReport = async (res) => {

  const pool = require('mysql2').createPool({
     host: process.env.DB_HOST || 'localhost',
     user: process.env.DB_USER || 'root',
     password: process.env.DB_PASSWORD || '',
     database: process.env.DB_NAME || 'shop',
     waitForConnections: true,
     connectionLimit: 10,
     queueLimit: 0
  });

  const sqlStream = pool.query('SELECT name, price, image_url, category_id FROM products').stream();

  const csvStream = format({ headers: true });

  sqlStream
    .pipe(csvStream)
    .pipe(res);

  sqlStream.on('error', (err) => {
    console.error('SQL Stream Error:', err);
    res.end();
  });

  csvStream.on('error', (err) => {
    console.error('CSV Stream Error:', err);
    res.end();
  });
  
  sqlStream.on('end', () => {
     pool.end();
  });
};

module.exports = { streamProductReport };