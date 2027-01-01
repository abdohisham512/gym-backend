
const Plan = require('../Models/planModel');
const AppError = require('../utils/AppError');
const asyncErrorHandler = require('../utils/asyncErrorHandler');
const APIFeatures = require('../utils/APIFeatures');


const createPlan = asyncErrorHandler(async (req,res,next) => {
    
    const plan = await Plan.create(req.body);

    res.status(201).json({
        status:'success',
        data:{
            plan
        }
    })
});

const getAllPlans = asyncErrorHandler(async (req,res,next) => {
   

        const roleBasedPlanFilter = req.user?.role === 'admin' ?{} :{isActive:true} ; // roleBasedPlanFilter --> بس ولو ادمن يشوف كله active عشان ندي صلاحيات لو مش ادمن يشوف الاشتراكات ال role بتحددلنا ال
         // الـ ?. اسمها Optional Chaining — وهي اختصار آمن يسأل: «هل req.user موجود؟ لو آه هات role، ولو لأ (null أو undefined) ارجع undefined من غير ما تكسر السيرفر».

        const {isActive , ...safeQueries}=req.query;  //  فجنب وباقي الحقول ال ممكن تتبعت فالكويري فجنب  isActive السطر ده معناه شيل
        const features = new APIFeatures(Plan.find(roleBasedPlanFilter) , safeQueries) //  فالكويري احسن يحصل خلل ويوف الاشتراكات المقفوله وميكونش الادمن isActive ال عملناها من السطر ال فوق من الاخر عشان منخليش اليوزر يستخدم safeQueries هنا بقى حطينا 
        .filter()
        .sort()
        .limitFields()
        .paginate();    
        
        const Plans = await features.query;


        res.status(200).json({
        status:'success',
        data:{
            Plans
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
            runValidators:true 
            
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