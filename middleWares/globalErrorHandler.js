const AppError = require("../utils/AppError");

const devError = (res,err) => {
    res.status(err.statusCode).json({
        status:err.status,
        message: err.message,
        stackTrace: err.stack,
        error: err
    });
}

const proError = (res,err) => {
    if(err.isOperational){  // new AppError() اي لو الايرور ده انا ال مندله وباعته برسالته وكوده عن طريق
        res.status(err.statusCode).json({
            status:err.status,
            message: err.message
        });
    }else{
        res.status(500).json({
            status: 'error',
            message: 'Something went wrong! Please try again later.',
        });
    }
    
}

const castErrorHandler = (err) => { // متدمر يعني مش بنفس عدده الصحيح + فيه حروف وخرف بقى objId وده ايرور ناتج عن اني ببعت "CastError" ده مخصص لل
    const message = `invalid value for ${err.path} : ${err.value}! `; // err.path--> ال هبعته غلط _id الجزء الغلط ال هو غالبا
    return new AppError( message,400);
}


const duplicateKeyErrorHandler = (err) => { // 11000 فبيرجع كود رقمه unique ده ايرور بيحصل لما بيتبعت حقل كان موجود قبل كده ومحطوط فيه
    
    if (err.keyValue?.user) {
    return new AppError('You already have an active subscription.', 400);
    }

    if (err.keyValue?.email) {
    return new AppError(`Email "${err.keyValue.email}" is already in use.`, 400);
    }

    if (err.keyValue?.memberCode) {
    return new AppError(`Member code "${err.keyValue.memberCode}" is already in use.`, 400);
    }

    return new AppError('Duplicate field value. Please use another value!', 400);

}


const validationErrorHandler = (err) => {// يعني باختصار: أي حقل عليه شرط في الـ Schema (required، min/max، enum، validate...) هيدخل ضمن err.errors لو اتكسر الشرط، واللي معليهوش شروط مفيش حاجة هتمنعه.
    const errors = Object.values(err.errors).map((val) => { return val.message }); // بنحوّل أوبجكت err.errors (اللي فيه خطأ كل حقل في ValidationError) إلى Array بقيم الحقول بـ Object.values، وبعدين بـ .map بنسحب رسالة كل حقل (.message) في مصفوفة واحدة
    // Note:- .map((val) => val.message )  return لو مش هتحط اقواس يبقى مش لازم{} 
    const errorMessages = errors.join(' , ')
    const message = `Invalid input data: ${errorMessages}`;
    return new AppError(message , 400);
}


const handleExpiredJWT = (err) => {  //لو التوكن منتهي الصلاحية 
    return new AppError('JWT has expired. Please login again!', 401);
}

const handleJWTError = (err) => {   //( JWT.io لو التوكن معدّل/متلاعب فيه (مثلاً غيرت حرف في الـ payload في
    return new AppError('Invalid token. Please login again!', 401);
}


// global error middleware
const globalErrorHandler = (err,req,res,next) => {
    
    err.statusCode= err.statusCode || 500;
    err.status = err.status || 'error';

    
    if(err.name === 'TokenExpiredError'){
        err = handleExpiredJWT(err);
    }
    if(err.name === 'JsonWebTokenError'){
        err = handleJWTError(err);
    }
    if(process.env.NODE_ENV === 'production'){  // مرجله الانتاج يعني ال مكتوب هنا بيظهر للمستخدم
        if(err.name ==='CastError'){  //CastError الايرور اول حرف فيه كابيتال لاززممم
            err = castErrorHandler(err);
        }
        if(err.code === 11000){
            err = duplicateKeyErrorHandler(err);
        }
        if(err.name === 'ValidationError'){
            err = validationErrorHandler(err);
        }
        proError(res,err)
    }
    else if(process.env.NODE_ENV === 'development'){ // التطوير يعني ال مكتوب هنا بيظهر للمطورين زمايلي فلازم اوضحلهم كل حاجه بالتفاصيل
        devError(res,err)
    }
    else{
        devError(res,err)  //  عشان لو NODE_ENV مش متظبط (مثلاً فاضي أو غلط)
    }
};




module.exports=globalErrorHandler;