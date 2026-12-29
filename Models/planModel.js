const mongoose =require('mongoose');
const validator =require('validator');

const planSchema = new mongoose.Schema({

    name:{
        type:String,
        enum:['month' , '3months' , 'year'],
        required :[true , 'you must enter one plan of month , 3months , year'],
    },

    durationInDays:{
        type:Number,
        required:[true,'enter durationInDays of plan'],
        min:1
    },

    price:{
        type:Number,
        min:1000,
        required :[true , 'price is required']
    },

    isActive:{
        type:Boolean,
        default:true
    }

}

);

const Plan = mongoose.model('Plan' , planSchema);
module.exports =Plan;