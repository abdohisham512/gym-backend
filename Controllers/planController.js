
const Plan = require('../Models/planModel');
const AppError = require('../utils/AppError');
const asyncErrorHandler = require('../utils/asyncErrorHandler');


const createPlan = asyncErrorHandler(async (req,res,next) => {
    
    const plan = await Plan.create(req.body);

    res.status(200).json({
        status:'success',
        data:{
            plan
        }
    })
});

const getAllPlans = asyncErrorHandler(async (req,res,next) => {
   

        let plans;  // لاحظ في JavaScript، const لازم يتعمله initialization وقت التعريف (هيرمي SyntaxError). فاستخدم let plans; بدلها.
        plans = await Plan.find({isActive : true})

        if(req.user?.role=== 'admin'){ // الـ ?. اسمها Optional Chaining — وهي اختصار آمن يسأل: «هل req.user موجود؟ لو آه هات role، ولو لأ (null أو undefined) ارجع undefined من غير ما تكسر السيرفر».
            plans = await Plan.find();
        } //  سواء المفتوحه والمعروضه والمقفوله كمان  plans ده ليه راوت لوحده مخصوص عشان يقدر يشوف كل ال


        res.status(200).json({
        status:'success',
        data:{
            plans
        }
    })
});    

const getPlan = asyncErrorHandler(async (req,res,next) => {

    const plan = await Plan.findById(req.params.id);
    if(!plan ){
        return next(new AppError('Not Found Plan',404));
    }else if(plan.isActive === false && req.user?.role!== 'admin'){
         return next(new AppError('you are not allowed to get this plan',403));
    }
    
    res.status(200).json({
    status:'success',
    data:{
        plan
        }
    })
});


const updatePlan = asyncErrorHandler(async (req,res,next) => { // دي معموله للادمن بس هو ال يقدر يعدل 
    
   // const { name , durationInDays, price, isActive} = req.body;
    
    const allowedElements = [ 'name' , 'durationInDays', 'price', 'isActive']
    let updates = {};
    Object.keys(req.body).forEach( Key =>{
        if(allowedElements.includes(Key)){
            updates[Key] = req.body[Key];
        }
    })  //  كله وهو كان ممكن يزود حقول لااي كلام من دماغه فيتبعت معاه  req.body  الاوبجيكت ده بدل ما كنا نبعت  findByIdAndUpdate  عملنا الحوار ده كله عشان نبعت تحت فال


    // req.body كده بقى كانها updates

    const plan = await Plan.findByIdAndUpdate(req.params.id , updates ,  
        {
            new:true,
            runValidators:false // مش عايز يتحقق هنا عشان ده متاح للادمن بس ال يعدل 
            
        }
    ) 
    
    if (!plan) {
        return next(new AppError('Plan not found', 404));
    }

    res.status(200).json({
    status:'success',
    data:{
        plan
        }
    })
});


const deletePlan = asyncErrorHandler(async (req,res,next) => {
    
    const plan = await Plan.findById(req.params.id);
    if (!plan) {
        return next(new AppError('Plan not found', 404));
    }

    plan.isActive =false; // بيتحفظ التعديل فالذاكره بس ومش كفايه
    await plan.save(); // دي لازم عشان تحفظ السطر ال فوقها فالداتا بيز

    res.status(200).json({ // 204 --> بترجع كده بقفلتها json هنا فالحذف مينفعش اكتب وراه اي حاجه فال
    status:'success',
    message:'Deleted Successfully!',
    data:{
        plan :null
        }
    })
})

module.exports={
    createPlan,
    getAllPlans,
    getPlan,
    updatePlan,
    deletePlan
}