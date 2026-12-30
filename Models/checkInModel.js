
const mongoose = require('mongoose');

const checkInSchema = new mongoose.Schema({

    entryType:{
        type:String,
        enum:['subscription', 'invitation'],
        required:[true,'enter your entryType']
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref : 'User',
    },
    guest:{
        name:{
            type:String,
            trim:true
        },
        phone:{
            type:String,
            trim:true  // save بتتحفظ وقت ال
        },
    },
    subscription:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Subscription'
    },
    invitedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref : 'User',
    },  
    status:{
        type:String,
        enum:['denied','allowed'],
        default:'allowed'
    },
    reason:{
        type:String
    },
    recordedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref : 'User',    
    }
},
{
    timestamps:true
}
)

/* schema.index(
  {  1. الحقول اللي هتتفهرس },
  {  2. الخيارات / القواعد (اختياري) }
); */ 
//  فهرس مركب لتسريع البحث اي عدّ دعوات الضيوف المقبولة (الحد الأقصى 3 مرات في الجيم كله) فمش محتاجين الباراميتر التاني
checkInSchema.index({ entryType: 1, 'guest.phone': 1, status: 1 }); // 1 ده ترتيب تصاعدي يعني

const CheckIn = mongoose.model('CheckIn',checkInSchema );
module.exports = CheckIn;