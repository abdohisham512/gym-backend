
const CheckIn = require('../Models/checkInModel')
const Subscription = require('../Models/subscriptionModel')
const User = require('../Models/userModel')
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/APIFeatures');
const asyncErrorHandler = require('../utils/asyncErrorHandler');
const {expireIfNeeded} =require('../utils/subscriptionHelper')



const createCheckIn = asyncErrorHandler(async (req,res,next) => {
    
    const recordedById = req.user._id; // ده هنا الادمن لان  هو ال بيحضر
    const {entryType ,memberCode } = req.body;


    if(entryType === 'subscription' ){  

    if (!memberCode) {
    return next(new AppError(' subscriptionCode are required', 400));
    }

    const member = await User.findOne({memberCode:memberCode})
    if (!member) {
    return next(new AppError('code is wrong', 400));
    }

    const subscription = await Subscription.findOne({user:member._id}).sort('-createdAt'); 
    
    if(!subscription){
    return next(new AppError('subscription is not found',404));
    } 
    
    await expireIfNeeded(subscription); // لو الاشتراك خلص تاريخه يقلبه expired في الداتابيز ويحدّث الأوبجكت قبل الفحص
    if(subscription.status !=='active' || new Date(subscription.endDate) <= new Date()){
        return next(new AppError('subscription is not active', 400));  // اي امنعه يدخل
    }
    
    const checkIn = await CheckIn.create({recordedBy:recordedById , user:member._id , subscription:subscription._id , entryType , status:'allowed' })
     
    res.status(200).json({status: 'success' , data:{checkIn}})
    }

    else if(entryType === 'invitation'){

        let checkIn;

        const {guestName , guestPhone , hostMemberCode} =req.body;
        if(!guestName || !guestPhone || !hostMemberCode){
            return next(new AppError('guestName, guestPhone and hostMemberCode are required', 400));
        }

        const host = await User.findOne({memberCode:hostMemberCode});
        if(!host){
            return next(new AppError('code is wrong', 400));
        }

        const subscription = await Subscription.findOne({
            status:'active' , user:host._id , endDate: {$gt :new Date()}
        })
        if(!subscription){
        return next(new AppError('subscription is not active',400));
        }       

        const normalizedPhone = String(guestPhone).trim(); // توحيد شكل الرقم قبل العدّ والحفظ عشان مسافة في الأول أو الآخر متخليش نفس الضيف يتسجل كشخص مختلف
      
        const countInvitations = await CheckIn.countDocuments({ entryType: 'invitation', 'guest.phone': normalizedPhone , status: 'allowed' }); // لل عاملها فالموديل  checkInSchema.index  ودي بتروح لcountDocuments -->  find داله متعرفه فمونجوس زيها زي
        if(countInvitations >= 3){
            checkIn = await CheckIn.create({ guest: { name: guestName, phone: normalizedPhone }, recordedBy: recordedById ,invitedBy: host._id, entryType: 'invitation', status:'denied', reason:' sorry, you passed the limit of invitations' })
            res.status(400).json({status: 'failed' , data:{checkIn}});
            return
        }

            checkIn = await CheckIn.create({invitedBy:host._id, guest:{name:guestName ,phone:normalizedPhone} , recordedBy:recordedById , subscription:subscription._id , entryType , status:'allowed' });
            res.status(200).json({status: 'success' , data:{checkIn}})
    }
    else{
        return next(new AppError('there is a problem in checkIn',400));
    }
})


const getMyCheckIns =asyncErrorHandler(async (req,res,next) => {
    
    const userId = req.user._id;

    const { user , date , ...safeQueries} = req.query;  // من الحقول ال مسموحلها يتعمل عليها كويري date , user بتشيل 
    const features = new APIFeatures( CheckIn.find({user:userId}) , safeQueries)
    .filter()
    .sort()
    .limitFields()
    .paginate();
    
    const allCheckIns = await features.query
    .populate('subscription' , 'plan startDate endDate status')
   
    res.status(200).json({
    status:'success',
    results:allCheckIns.length,
    data:{
        allCheckIns
        }
    })    
})

const getAllCheckIns =asyncErrorHandler(async (req,res,next) => {
    
    //const userId = req.user._id;

    const checkInScope = {};

    if(req.query.date){  // في الـ Backend / new Date(...) / MongoDB: 2026-12-28 (ISO)     فهنبعت التاريخ بالمشقلب
        const start = new Date(`${req.query.date}T00:00:00.000+02:00`);
        const end = new Date(`${req.query.date}T23:59:59.999+02:00`);
        checkInScope.createdAt = { $gte: start, $lte: end }; // معناها جيبلي من اول بدايه اليوم لاخر متجيبش اي حاجه اتسجلت قبله ولا بعده
    }

    const { date, ...queryFeatures } = req.query; // يسحب date لوحده ويحط باقي الـ query params في queryFeatures

    const features = new APIFeatures(CheckIn.find(checkInScope), queryFeatures)
    .filter()
    .sort()
    .limitFields()
    .paginate();

    const checkIns = await features.query
    .populate('user','memberCode email name role')
    .populate('subscription' , 'plan startDate endDate status')
    .populate('invitedBy', 'memberCode name')
    .populate('recordedBy', 'name role')
   
    res.status(200).json({
    status:'success',
    results:checkIns.length,
    data:{
        checkIns
        }
    })    
})



module.exports={
    createCheckIn,
    getAllCheckIns,
    getMyCheckIns

}