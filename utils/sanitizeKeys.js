/*
Data Sanitization (تنظيف بيانات الطلبات قبل وصولها للكنترولر/الداتابيز) لحماية Express من نوعين خطيرين من الحقن: NoSQL Query Injection وXSS.
*/


const sanitizeKeys  = (obj) => {
    if(!obj || typeof obj !== 'object') return ;

    for(const key of Object.keys(obj)){
        if(key.startsWith('$') || key.includes('.')){
            delete obj[key];
        }else{
            sanitizeKeys(obj[key]); 
        }
    }
}

module.exports = sanitizeKeys;