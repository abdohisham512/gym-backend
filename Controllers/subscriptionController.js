
const Plan = require('../Models/planModel');
const Subscription = require('../Models/subscriptionModel')
const AppError = require('../utils/AppError');
const asyncErrorHandler = require('../utils/asyncErrorHandler');
const APIFeatures = require('../utils/APIFeatures');
const {expireIfNeeded} =require('../utils/subscriptionHelper')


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
    


    /*  بيعمل تنظيف سريع قبل ما تعمل اشتراك جديد لليوزر ده:
- بيدوّر على أي اشتراك يخص userId ده، ولسه حالته active بس تاريخ نهايته (endDate) بقى أصغر من أو يساوي دلوقتي فيغيّر الـ status بتاعته من 'active' إلى 'expired'. ولو ملقاش --> ولا حاجة، بيعدّي عادي ومفيش إيرور.
    */
    await Subscription.updateMany( // في حاله ان واحد كان مشترك و بيجدد الاشتراك Subscription Model بتروج للانديكس ال عامله فال
        {user:userId , status:'active', endDate:{$lte : new Date()}},
        {status:'expired'}
    )

    const startDate = Date.now();
    const endDate = startDate + plan.durationInDays *24*60*60*1000 ; //  لمللي ثانيه  durationInDays بحول 

    const priceAtPurchase = plan.price ;

   const newSubscription = await Subscription.create( {startDate ,endDate ,priceAtPurchase , user:userId , plan:planId }) // status,timestamps    by default بيتعملوا 
    

    res.status(201).json({
    status:'success',
    data:{
        newSubscription
        }
    })
})


const getMySubscription = asyncErrorHandler(async (req,res,next) => {
    const userId = req.user.id

    const subscription = await Subscription.findOne({user:userId }).sort('-createdAt').populate('plan' , 'name price durationInDays')  // بيشوف حقل plan اللي في السكيمة، يعرف من الـ ref بتاعه إنه رايح لـ Plan، ويسحب منه الحقول اللي اخترتها.
    // plan -->   Plan Model وهو اصلا بيشاور بنفسه ع subscriptionModel معناه الحقل ال في

    await expireIfNeeded(subscription); // لو الاشتراك خلص تاريخه يقلبه expired في الداتابيز ويحدّث الأوبجكت قبل الفحص

    res.status(200).json({
    status:'success',
    data:{
        subscription
        }
    })    
})

const getMyAllSubscriptions = asyncErrorHandler(async (req,res,next) => {
    const userId = req.user.id;

    const {user , ...safeQueries}= req.query; // حد تاني ميظهرلوش idده عملناه عشان نعزل حصل اليوزر عن باقي الحقول ال مسموحلها تتبعت فالكويري عشان لو حد بعت يوزر وكتب 
    const features = new APIFeatures(Subscription.find({ user: userId }), safeQueries) // user كلها عشان نمنع ان اليوزر يبحث فالكويري بحقل req.query بدل safeQueries هنا بعتناله
    .filter()
    .sort()
    .limitFields()
    .paginate();
 
     const subscriptions = await features.query.populate('plan' , 'name price durationInDays').sort('-createdAt') //  عشان لو يوزر اشترك مرتين في نفس الثانية startDateال تبع تايم ستامبس ادق من createdAt بص

    await Promise.all(subscriptions.map((sub) => expireIfNeeded(sub)));
  // await Promise.all(...) -->  بتاخد كل الـ promises بتاعة الاشتراكات وتشغلهم مع بعض بالتوازي (أسرع من for...of لو في اشتراكات كتير)، وبتوقف السطر لحد ما كلهم يخلصوا حفظ في الداتابيز قبل ما تبعت الـ response.
    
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
        return next(new AppError('you are not allowed to cancel Subscription',403));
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

    const features = new APIFeatures( Subscription.find(), req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate(); 

    const subscriptions = await features.query.populate('plan', 'name price durationInDays').populate('user','memberCode email name role');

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