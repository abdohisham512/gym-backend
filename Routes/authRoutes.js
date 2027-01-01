const express =require('express');
const router = express.Router();
const authController = require('../Controllers/authController')
const { rateLimit } = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'fail', message: 'Too many login attempts, please try again later.' }
});

router  
    .post('/register',authController.register)


router
    .post('/login', loginLimiter, authController.login);



module.exports= router;