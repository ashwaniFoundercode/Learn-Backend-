const express = require('express');
const router = express.Router();

// Controller import (Industry standard path & filename)
const {
  adminLogin,
  adminRegister,
  getProfile,
  getUsers
} = require('../controllers/admin/adminAuth.js');
const { uploadProductImage, addProducts, getProducts, updateProduct, deleteProduct } = require('../controllers/admin/product.js');
const { addCategory,getCategory } = require('../controllers/admin/category.js');
const { addSubCategory,getSubCategory } = require('../controllers/admin/subCategory.js');

// Admin Panel Routes
router.post('/register', adminRegister);
router.post('/login', adminLogin);
router.get('/getprofile/:id', getProfile);


// CURD operation 

router.post('/add-product', uploadProductImage, addProducts);
router.get('/get-products', getProducts);
router.put('/update-product/:id', updateProduct);
router.delete('/delete-product/:id', deleteProduct);



router.post('/add-category', addCategory);
router.get('/getCategory', getCategory);






router.post('/add-subcategory', addSubCategory);
router.get('/getSubcategory', getSubCategory);



module.exports = router;
