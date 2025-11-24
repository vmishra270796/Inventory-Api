const express = require('express');
const multer = require('multer');
const productController = require('../controllers/productController');
const protect = require('../middlewares/authMiddleware');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });


router.get('/export', protect, productController.exportProducts);
router.post('/upload', protect, upload.single('file'), productController.uploadProducts);


router.get('/', protect, productController.getProducts);
router.get('/:id', protect, productController.getProduct);
router.post('/', protect, productController.createProduct);
router.put('/:id', protect, productController.updateProduct);
router.delete('/:id', protect, productController.deleteProduct);

module.exports = router;