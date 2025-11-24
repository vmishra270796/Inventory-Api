const bulkUploadService = require('../services/bulkUploadService');
const reportService = require('../services/reportService');
const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');

const uploadProducts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }


    await bulkUploadService.processCsvUpload(req.file.path);

    res.status(200).json({ message: 'Bulk upload completed successfully' });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: 'Failed to process file' });
  }
};

const exportProducts = async (req, res) => {
  try {
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=products_report.csv');

    await reportService.streamProductReport(res);

  } catch (error) {
    console.error('Export Error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to export report' });
    }
  }
};
const getProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      `SELECT p.id, p.unique_id, p.name, p.price, p.image_url, c.name as category_name, c.id as category_id
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.id = ?`,
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Get Product Error:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
}
const getProducts = async (req, res) => {
  try {

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const sortDirection = req.query.sort === 'desc' ? 'DESC' : 'ASC'; // Whitelist sort
    
    const offset = (page - 1) * limit;

    const searchQuery = `%${search}%`;
    

    const sqlData = `
      SELECT p.id, p.unique_id, p.name, p.price, p.image_url, c.name as category_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.name LIKE ? OR c.name LIKE ?
      ORDER BY p.price ${sortDirection}
      LIMIT ? OFFSET ?
    `;


    const sqlCount = `
      SELECT COUNT(*) as total 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.name LIKE ? OR c.name LIKE ?
    `;
    const [products] = await db.query(sqlData, [searchQuery, searchQuery, limit, offset]);
    const [countResult] = await db.query(sqlCount, [searchQuery, searchQuery]);

    const totalItems = countResult[0].total;
    const totalPages = Math.ceil(totalItems / limit);



    res.json({
      data: products,
      pagination: {
        totalItems,
        totalPages,
        currentPage: page,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Get Products Error:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
};
const createProduct = async (req, res) => {
  try {
    const { name, price, category_id, image_url } = req.body;
    console.log(req.body,"===============");
    
    const unique_id = uuidv4();
    await db.query(
      'INSERT INTO products (unique_id, name, price, category_id, image_url) VALUES (?, ?, ?, ?, ?)',
      [unique_id, name, price, category_id, image_url]
    );

    res.status(201).json({ message: 'Product created successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, category_id, image_url } = req.body;

    await db.query(
      'UPDATE products SET name = ?, price = ?, category_id = ?, image_url = ? WHERE id = ?',
      [name, price, category_id, image_url, id]
    );

    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM products WHERE id = ?', [id]);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


module.exports = { 
  uploadProducts, 
  exportProducts, 
  getProducts, 
  getProduct,
  createProduct, 
  updateProduct, 
  deleteProduct 
};