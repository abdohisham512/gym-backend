
const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({

    user:{ 
        type:mongoose.Schema.Types.ObjectId, // بدل ما انسخ بيانات اليوزر هنا تاني زي الاسم وغيره user و subscription ده بيعمل علاقه بين
        ref:'User',  // populate('User',اسماء الحقول بتاعته ال هعوزها ) دي عشان هنحط فالكونترولر 
        required:true
    },
    plan:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Plan',
        required:true
    },
    startDate:{
        type:Date,
        default:Date.now
    },
    endDate:{
        type:Date,
        required:[true,'enter endDate for your own benefit']
    },
    priceAtPurchase:{ // السعر وقت الشراء اي تثبيت السعر وقت الشراء عشان لو الأدمن غيّر سعر الباقة بعدين ما يأثرش على اشتراك قديم
        type:Number ,
        required:[true,'enter your priceAtPurchase for your own benefit ']
    },
    status:{
        type:String,
        enum:['active', 'expired', 'cancelled'],
        default:'active'
    }

},
{
    timestamps:true   //عشان الداتابيز نفسها تسجل createdAt وupdatedAt تلقائيًا.
    // وقت ما اتخزن فعليا فالداتا بيز <--createdAt  لاحظ 
    // وقت ما الاشتراك بتاعه بدا فعليا عشان عادي فيه ناس بتحجز ع انها تبدا من اول الشهر مثلا <--startDate  لاحظ 
}

)

const subscription = mongoose.model('Subscription' ,subscriptionSchema)

module.exports =subscription; 