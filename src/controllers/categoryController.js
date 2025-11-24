const db = require('../config/db');
const { v4: uuidv4 } = require('uuid');


const getAllCategories = async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM categories ORDER BY name ASC');
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const unique_id = uuidv4();

    await db.query('INSERT INTO categories (unique_id, name) VALUES (?, ?)', [unique_id, name]);
    res.status(201).json({ message: 'Category created', unique_id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    await db.query('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
    res.json({ message: 'Category updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query('DELETE FROM categories WHERE id = ?', [id]);
    res.json({ message: 'Category deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { getAllCategories, createCategory, updateCategory, deleteCategory };