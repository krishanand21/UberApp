const express = require('express');
const router = express.Router();
const { body } = require("express-validator");
const captainController = require('../controllers/captain.controller');
const authMiddleware = require('../middlewares/auth.middleware'); 

router.post('/register', [

    body('fullname.firstname')
        .isLength({ min: 3 })
        .withMessage('Firstname must be at least 3 characters long'),

    body('fullname.lastname')
        .optional({ checkFalsy: true })
        .isLength({ min: 3 })
        .withMessage('Lastname must be at least 3 characters long'),

    body('email')
        .isEmail()
        .withMessage('Please enter a valid email'),

    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),

    body('vehicle.color')
        .isLength({ min: 3 })
        .withMessage('Color must be at least 3 characters long'),

    body('vehicle.plate')
        .isLength({ min: 3 })
        .withMessage('Plate must be at least 3 characters long'),

    body('vehicle.capacity')
        .isInt({ min: 1 })
        .withMessage('Capacity must be at least 1'),

    body('vehicle.vehicleType')
        .isIn(['car', 'motorcycle', 'auto'])
        .withMessage('Vehicle type must be car, motorcycle or auto')

], captainController.registerCaptain);

router.post('/login',[
    body('email').isEmail().withMessage('Invalid email'),
    body('password').isLength({ min: 6 }).withMessage('Cryptographic security requirements dictate min 6 lengths.')
], captainController.loginCaptain);

router.get('/profile',authMiddleware.authCaptain ,captainController.getCaptainProfile);

router.get('/logout',authMiddleware.authCaptain ,captainController.logoutCaptain);

router.put('/toggle-status', authMiddleware.authCaptain, captainController.toggleStatus);

module.exports = router;
