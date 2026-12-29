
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

// فهرس مركب لتسريع عدّ دعوات الضيوف المقبولة (الحد الأقصى 3 مرات في الجيم كله)
checkInSchema.index({ entryType: 1, 'guest.phone': 1, status: 1 });

const CheckIn = mongoose.model('CheckIn',checkInSchema );
module.exports = CheckIn;