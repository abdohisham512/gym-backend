const express = require('express');
const router = express.Router();
const checkInController = require('../Controllers/checkInController')
const authMiddleWares = require('../middleWares/authMiddleWares')



router 
    .post('/', authMiddleWares.protect, authMiddleWares.restrictTo('admin','reception'),checkInController.createCheckIn)
    .get('/myCheckIns', authMiddleWares.protect ,checkInController.getMyCheckIns)
    .get('/', authMiddleWares.protect, authMiddleWares.restrictTo('admin','reception'),checkInController.getAllCheckIns)

    



module.exports=router;