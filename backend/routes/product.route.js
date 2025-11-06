const express = require('express');
const router = express.Router();
const multer = require('multer');
const verifyToken = require('../middleware/authMiddleware');

const productController = require('../controllers/product.controller')

//multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  },
});

const upload = multer({ storage });

router.post('/product', verifyToken, upload.single('image'), productController.createProduct);

router.get('/product', verifyToken, productController.getProducts);

router.get('/product/:id', verifyToken, productController.getProductById);

router.put('/product/:id', verifyToken, upload.single('image'), productController.updateProduct)

router.delete('/product/:id', verifyToken, productController.deleteProduct);

router.post('/bulk-import', verifyToken, upload.single('file'), productController.bulkImport);

router.get('/export', verifyToken, productController.generateProductReport);


module.exports = router;
