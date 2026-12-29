
// موديل للاجمن يشوف فيه عدد اشتراكات ال ساريه عامة وعد اشتراكات انهارده وعدد الانفيتيشن سواء المقبوله او المرفوضه 

const Subscription = require('../Models/subscriptionModel');
const CheckIn = require('../Models/checkInModel');
const asyncErrorHandler = require('../utils/asyncErrorHandler');


const stats = asyncErrorHandler(async (req,res,next) => {
    
    const startOfToday = new Date();
    startOfToday.setHours(0,0,0,0);

    const activeSubscriptions = await Subscription.countDocuments({status:'active', endDate: { $gte: new Date() } })
    const subscriptionCheckInsToday = await CheckIn.countDocuments({entryType:'subscription',status:'allowed', createdAt: { $gte: startOfToday } })
    const acceptedInvitationCheckInsToday = await CheckIn.countDocuments({entryType:'invitation' ,status:'allowed', createdAt: { $gte: startOfToday } })
    const deniedInvitationCheckInsToday = await CheckIn.countDocuments({entryType:'invitation' ,status:'denied', createdAt: { $gte: startOfToday } })

    res.status(200).json({
        status:'success',
        data:{
            activeSubscriptions,
            subscriptionCheckInsToday,
            acceptedInvitationCheckInsToday,
            deniedInvitationCheckInsToday
        }
    })

})

module.exports={stats};

