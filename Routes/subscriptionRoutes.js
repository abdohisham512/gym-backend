
const express= require('express');
const router = express.Router();
const subscriptionController = require('../Controllers/subscriptionController')
const authMiddleWares = require('../middleWares/authMiddleWares')



router 
    .post('/', authMiddleWares.protect ,subscriptionController.createSubscription)   
    .get('/mySubscription' , authMiddleWares.protect ,subscriptionController.getMySubscription)
    .get('/myAllSubscription' , authMiddleWares.protect ,subscriptionController.getMyAllSubscriptions)
    .patch('/:subscriptionId/cancel' , authMiddleWares.protect , subscriptionController.cancelSubscription)
    .get('/' , authMiddleWares.protect , authMiddleWares.restrictTo('admin'), subscriptionController.getAllSubscriptions)



module.exports=router;