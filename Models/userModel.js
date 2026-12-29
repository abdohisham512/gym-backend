const mongoose =require('mongoose');
const validator =require('validator');
const bcrypt = require('bcrypt');
const Counter = require('./counterModel')

const userSchema = new mongoose.Schema({

name:{
    type:String,
    required:[true,'name is required'],
    trim:true
},

email:{
    type:String,
    required:[true,'email is required'],
    unique:true,
    lowercase: true,
    validate: [validator.isEmail, 'Please enter a valid email'],
},

password:{
    type:String,
    select : false, // انا ال بمنعه هناك بنفسي register لكت مش بتمنعه فال  find دي بتخليه يختفي فحالات البحث
    required:[true,'password is required'],
    minlength : 8
},

role:{
    type:String,
    enum:['admin' , 'reception' , 'member'],
    default:'member'
},
memberCode:{  // رقم العضو ده بالذات، لكل عضو رقمه ومبيتغيرش
    type:Number,
    unique:true,
    sparse:true  // sparse بتخلي unique يتجاهل المستند اللي الحقل مش موجود فيه أصلًا، لكن null بتتحسب قيمة وممكن تتعارض.
},
});

userSchema.pre('save', async function() {
   if (!(this.isModified('password'))) return;

    this.password = await bcrypt.hash(this.password , 12);
    
})

userSchema.pre('save', async function() {
   if (!this.isNew) return;

   if ( this.role !== 'member') return;

  const counter= await Counter.findOneAndUpdate({name:'memberNum'}, // memberNum -->  counter فموديل ال name اسم العداد فحقل ال
    {$inc :{value : 1}}, // هنا بتزود الحقل value بمقدار 1.
    {
        upsert:true, // الكلمة نفسها من update + insert: عدل، ولو مفيش حاجة تتعدل زي فحاله اول عضو كده فضيف بقى
        returnDocument:'after' //new:true  --> يعني رجعلي القيمة بعد الزيادة دي او دي تنفع
    })

    this.memberCode = counter.value;

    /*
بيشتغل قبل حفظ عضو جديد بس:

1.       يزود عداد memberNum ال فموديل ال counter بواحد (ولو مش موجود يعمله).
2.       ياخد الرقم بعد الزيادة.
3.        يحطه في memberCode بتاع العضو .

    */

});

userSchema.methods.comparePassword= async function(pass , hashedPassword) {
   return await bcrypt.compare(pass,hashedPassword)
}



const User = mongoose.model('User',userSchema);
module.exports = User ;