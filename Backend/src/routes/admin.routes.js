const express = require('express');
const router = express.Router();

// Controller import (Industry standard path & filename)
const {
  adminLogin,
  adminRegister,
  getProfile,
getAllUsers,
  getUsers
} = require('../controllers/admin/adminAuth.js');
const { uploadProductImage, addProducts, getProducts, updateProduct, deleteProduct } = require('../controllers/admin/product.js');
const { addCategory,getCategory } = require('../controllers/admin/category.js');
const { addSubCategory,getSubCategory } = require('../controllers/admin/subCategory.js');
const adminMiddleware = require('../middlewares/auth/adminMiddleware.js');

// Admin Panel Routes
router.post('/register', adminRegister);
router.post('/login', adminLogin);
router.get('/getprofile/:id',adminMiddleware, getProfile);

router.get('/getAllUser',adminMiddleware, getAllUsers);




// CURD operation 

router.post('/add-product',adminMiddleware, uploadProductImage, addProducts);
router.get('/get-products',adminMiddleware, getProducts);
router.put('/update-product/:id',adminMiddleware, updateProduct);
router.delete('/delete-product/:id',adminMiddleware, deleteProduct);



router.post('/add-category',adminMiddleware, addCategory);
router.get('/getCategory',adminMiddleware, getCategory);






router.post('/add-subcategory', addSubCategory);
router.get('/getSubcategory', getSubCategory);



module.exports = router;
