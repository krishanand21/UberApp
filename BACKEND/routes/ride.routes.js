const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const RideController = require('../controllers/ride.controller')
const authMiddleware = require('../middlewares/auth.middleware');

router.post(
    '/create',
    authMiddleware.authUser,

    body('pickup')
        .isString()
        .isLength({ min: 3 })
        .withMessage('Invalid pickup address'),

    body('destination')
        .isString()
        .isLength({ min: 3 })
        .withMessage('Invalid destination address'),

    body('vehicleType')
        .isString()
        .isIn(['auto', 'car', 'motorcycle'])
        .withMessage('Invalid vehicle type'),

    RideController.createRide

);
router.get(
    '/get-fare',
    authMiddleware.authUser,

    query('pickup')
        .isString()
        .isLength({ min: 3 })
        .withMessage('Invalid pickup address'),

    query('destination')
        .isString()
        .isLength({ min: 3 })
        .withMessage('Invalid destination address'),

    RideController.getFare
);
router.post(
    '/confirm',
    authMiddleware.authCaptain,
    body('rideId')
        .isMongoId()
        .withMessage('Invalid ride id'),
    RideController.confirmRide
);
router.get(
    '/start-ride',
    authMiddleware.authCaptain,
    query('rideId')
        .isMongoId()
        .withMessage('Invalid ride id'),
    query('otp')
        .isString()
        .isLength({ min: 4, max: 4 })
        .withMessage('Invalid OTP'),
    RideController.startRide
);
router.post(
    '/end-ride',
    authMiddleware.authCaptain,
    body('rideId')
        .isMongoId()
        .withMessage('Invalid ride id'),
    RideController.endRide
)
module.exports = router;