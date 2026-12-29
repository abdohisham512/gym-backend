// أداة تغليف (wrapper) بتستخدمها جوه الراوتس أو الكونترولرز


const asyncErrorHandler = (asyncFunc) => {
    return (req,res,next) => {
        asyncFunc(req,res,next).catch((err) => {  //او .catch (next) علطول
            next(err);
        });
    }
}

module.exports= asyncErrorHandler;