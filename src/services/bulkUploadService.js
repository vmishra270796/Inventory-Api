const fs = require('fs');
const csv = require('csv-parser');
const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

const BATCH_SIZE = 500;

const processCsvUpload = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    let batch = [];

    const stream = fs.createReadStream(filePath)
      .pipe(csv());

    stream.on('data', (data) => {
      const row = [
        uuidv4(),           
        data.name, 
        data.image || '',
        parseFloat(data.price), 
        parseInt(data.category_id)
      ];

      batch.push(row);

      if (batch.length >= BATCH_SIZE) {
        stream.pause();
        insertBatch(batch)
          .then(() => {
            batch = []; 
            stream.resume(); 
          })
          .catch((err) => {
            stream.destroy(); 
            reject(err);
          });
      }
    });

    stream.on('end', async () => {
      if (batch.length > 0) {
        try {
          await insertBatch(batch);
        } catch (err) {
          return reject(err);
        }
      }

      fs.unlinkSync(filePath);
      resolve({ message: 'Upload processed successfully' });
    });

    stream.on('error', (err) => {
      reject(err);
    });
  });
};

const insertBatch = async (rows) => {
  if (rows.length === 0) return;

  const query = `
    INSERT INTO products (unique_id, name, image_url, price, category_id) 
    VALUES ?
  `;
  
  await db.query(query, [rows]);
};

module.exports = { processCsvUpload };