const express =require('express');
const router = express.Router();
const planController = require('../Controllers/planController')
const authMiddleWares = require('../middleWares/authMiddleWares')



router 
    .post('/admin', authMiddleWares.protect , authMiddleWares.restrictTo('admin'), planController.createPlan)
    .get('/admin', authMiddleWares.protect , authMiddleWares.restrictTo('admin') ,planController.getAllPlans)
    .patch('/admin/:id',authMiddleWares.protect , authMiddleWares.restrictTo('admin') ,planController.updatePlan)
    .delete('/admin/:id',authMiddleWares.protect , authMiddleWares.restrictTo('admin') ,planController.deletePlan)

router
    .get('/', planController.getAllPlans)
    .get('/:id' , authMiddleWares.protect ,planController.getPlan)



module.exports=router;    