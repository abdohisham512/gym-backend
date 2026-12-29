
const Plan = require('../Models/planModel');
const Subscription = require('../Models/subscriptionModel')
const AppError = require('../utils/AppError');
const asyncErrorHandler = require('../utils/asyncErrorHandler');



// التأكد إن البلان موجودة وفعالة، ومنع المستخدم من عمل اشتراك جديد لو عنده اشتراك ساري.
// حساب تاريخ البداية والنهاية، وحفظ السعر وقت الشراء عشان يفضل ثابت حتى لو سعر البلان اتغير.
const createSubscription = asyncErrorHandler( async (req,res,next) => {
    const planId = req.body.planId; // body بتاع البلان ال اليوزر عايز يشترك فيها فالid ببعت ال 
    const userId = req.user.id; //  قبلها فبنتاكد ان توكن ده بتاع اليوزر ده ال عايز يعمل اشتراك فالبلان دي protect هنا عشان ببعت التوكن فالهيدر وبحط ميدل وير 
    
    if(!userId){
        return next(new AppError('you are not allowed',400));
    }

    const plan = await Plan.findById(planId)
    if(!plan || plan.isActive === false){
        return next(new AppError('ther is not plan with this planId',403));
    }

    const subscription = await Subscription.findOne(
        { 
        user:userId, status: 'active' , endDate: { $gt: new Date() }
        }// ده كله فمرحله الفلتر الاولى بس
    )
    if(subscription){
        return next(new AppError('subscription is still active',400));
    } 
    
    const startDate = Date.now();
    const endDate = startDate + plan.durationInDays *24*60*60*1000 ; //  لمللي ثانيه  durationInDays بحول 

    const priceAtPurchase = plan.price ;

   const newSubscription = await Subscription.create( {startDate ,endDate ,priceAtPurchase , user:userId , plan:planId }) // status,timestamps    by default بيتعملوا 
    

    res.status(200).json({
    status:'success',
    data:{
        newSubscription
        }
    })
})


const getMySubscription = asyncErrorHandler(async (req,res,next) => {
    const userId = req.user.id

    const subscription = await Subscription.findOne({
        user:userId , status:'active' , endDate :{$gt : new Date()}
    }).populate('plan' , 'name price durationInDays')  // بيشوف حقل plan اللي في السكيمة، يعرف من الـ ref بتاعه إنه رايح لـ Plan، ويسحب منه الحقول اللي اخترتها.
    // plan -->   Plan Model وهو اصلا بيشاور بنفسه ع subscriptionModel معناه الحقل ال في

    res.status(200).json({
    status:'success',
    data:{
        subscription
        }
    })    
})

const getMyAllSubscriptions = asyncErrorHandler(async (req,res,next) => {
    const userId = req.user.id;
    const subscriptions = await Subscription.find({user:userId}).populate('plan' , 'name price durationInDays').sort('-createdAt') //  عشان لو يوزر اشترك مرتين في نفس الثانية startDateال تبع تايم ستامبس ادق من createdAt بص
    res.status(200).json({
    status:'success',
    results:subscriptions.length,
    data:{
        subscriptions
        }
    })
})

const cancelSubscription = asyncErrorHandler(async (req,res,next) => {

    const userId = req.user.id;  // string  ويرجعهولك  _id بيفك الـ
    if(!userId){
        return next(new AppError('Authentication required',400));
    }

    const subscription = await Subscription.findById(req.params.subscriptionId)  //  وعملت كده عشان متلخطبش  /:id  مش  /:subscriptionId  يعني فالراوتس هكتب 
    if(!subscription){
        return next(new AppError('subscription is not found',404));
    }

    if(subscription.user.toString() !== userId){   //subscription.user -->  بيرجع نص userId بترجع اوبجيكت و 
        return next(new AppError('you are not allowed to cancel Subscription',404));
    }

    if(subscription.status !=='active'  || subscription.endDate <= Date.now()){
        return next(new AppError('subscription is not active',400));
    }

    subscription.status = 'cancelled'; // active من غرها هيفضل الاشتراك
    await subscription.save(); // لازم نحفظ التعديل فالدتابيز

    res.status(200).json({
    status:'success',
    message:'Subscription cancelled successfully',
    data:{
        subscription
        }
    })
})    


const getAllSubscriptions = asyncErrorHandler(async (req,res,next) => {
    const filter = {}; // بس status حاجه مبدايه هنعمل كويري ع
    if(req.query.status){
        filter.status = req.query.status;
    }

    const subscriptions = await Subscription.find(filter).populate('plan', 'name price durationInDays').populate('user','memberCode email name role').sort('-createdAt'); // filter -->  subscriptionModel عشان كده هيدور ع حقل اسمه فلتر فال {filter} مكنش ينفع نكتبها 

    res.status(200).json({
    status:'success',
    results: subscriptions.length,
    data:{
        subscriptions
        }
    })    
})


module.exports ={
    createSubscription,
    getMySubscription,
    getMyAllSubscriptions,
    cancelSubscription,
    getAllSubscriptions
}