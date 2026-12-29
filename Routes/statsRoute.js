const express = require('express');
const router = express.Router();
const statsController  = require('../Controllers/statsController')
const authMiddleWares = require('../middleWares/authMiddleWares')



router
    .get('/',authMiddleWares.protect , authMiddleWares.restrictTo('admin','reception'), statsController.stats)





module.exports=router;