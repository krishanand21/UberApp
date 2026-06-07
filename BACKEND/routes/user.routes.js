const express = require('express');
const router = express.Router();
const { body } = require("express-validator");
const userController = require('../controllers/user.controller');

router.post('/register', [
    body('email').isEmail().withMessage('Invalid email'),
    body('fullname.firstname').isLength({ min: 3 }).withMessage('Minimum length standard violated.'),
    body('password').isLength({ min: 6 }).withMessage('Cryptographic security requirements dictate min 6 lengths.')
], userController.registerUser);

router.post('/login',[
    body('email').isEmail().withMessage('Invalid email'),
    body('password').isLength({ min: 6 }).withMessage('Cryptographic security requirements dictate min 6 lengths.')
], userController.loginUser);

module.exports = router;