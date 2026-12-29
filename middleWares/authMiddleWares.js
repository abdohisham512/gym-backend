
const JWT = require ('jsonwebtoken');
const User = require ('../Models/userModel');



const protect = async (req,res,next) => {
    try{
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')){
    return res.status(401).json({ status: 'failed', message: 'Not authorized, token missing' });
    }    
    const headerToken = authHeader.split(' ')[1];

    const decodeToken =  JWT.verify(headerToken , process.env.JWT_SECRET);

    const user = await User.findById(decodeToken._id);
    if(!user){
       return res.status(401).json({ status: 'failed', message: 'Invalid Token' });
    }

    req.user = user ;
    next();
    }catch (err) {
    return res.status(401).json({ status: 'failed', message: 'Invalid or expired token' });
    }
}


const restrictTo =  (...roles) => {
    return (req,res,next) => {
        if(!req.user || !roles.includes(req.user.role)){
           return res.status(403).json({ status: 'failed', message: 'Not Allowed' });
         }   
        next()
    }
    
}

module.exports ={
    restrictTo ,
    protect
}