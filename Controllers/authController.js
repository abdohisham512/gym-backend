
const User = require('../Models/userModel');
const JWT =require('jsonwebtoken');
const AppError = require('../utils/AppError');
const asyncErrorHandler = require('../utils/asyncErrorHandler');


const signToken = (_id) => {
    return JWT.sign( {_id}, process.env.JWT_SECRET ,
        {expiresIn: process.env.LOGIN_EXPIRES}
    )
}


const register = asyncErrorHandler( async (req,res,next) => {
    
    const user = await User.create({name:req.body.name , email:req.body.email , password:req.body.password});
    if(!user){
        return next(new AppError('Please just provide: name , email and password', 400));
    }
    user.password = undefined; //  ممهم عشان ميظهرش فالرد وهو مشفر حد يشوفه يعرف طريقه التشفير ويفكه
   
    const token = signToken(user._id);
   
    res.status(201).json({
        status:'success',
        token,
        data:{
            user
        }
    })

})


const login = asyncErrorHandler( async (req,res,next) => {



    const {email , password} = req.body; // لازم تستقبلهم الاول قبل ما تبحث
    
    // 1) خطأ متوقع (Operational Error)
    if (!email || !password) {
    return next(new AppError('Please provide email and password', 400));
  }
    const user = await User.findOne({email}).select('+password');
     if(!user ){
        return next(new AppError('Invalid email or password', 401));
    }

    const checkpass =await user.comparePassword(password , user.password);
    if(!checkpass){ 
    return next(new AppError('Invalid email or password', 401));
    }

    const token = signToken(user._id);

    user.password=undefined;

    res.status(200).json({
        status:'success',
        token,
        data:{
            user
        }
    })
    
})



module.exports = {
    register,
    login
}