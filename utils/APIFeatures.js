
class APIFeatures {
    constructor(query , queryString){
    this.query = query
    this.queryString = queryString
    }


filter(){

    const excludeFields = ['sort', 'page', 'limit', 'fields']; // دي الحقول ال مش عايزها تيجي فالكويري عشان بتلخبط الدنيا بفلترها
    const queryObjects = {...this.queryString};//  مباشره عشان نحافظ عليه لباقي الدوال احنا بنعدل فنسخه منه هناreq.query مش بنعدّل في
    //  هنا عشان نعمل كائن جديد مستقل في الذاكرة spreadOerator(...)  

    excludeFields.forEach((el) => {
        delete queryObjects[el]; // queryObjects[el]  مش انديكس عادي  el ده اوبجيكت عشان كده حطينا جوها array ده مش 
    })

    let queryToString = JSON.stringify(queryObjects); //  $ فمش هنعرف نزودلهاjson ع شكل query ده عشان بتيجي من ال

    queryToString = queryToString.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`)
    //  شرح السطر ال فوق ده بيحط علامة $ قبل الاربع كلمات دول عشان مونجو يفهم ان دي اوامر مقارنه

    this.query = this.query.find(JSON.parse(queryToString));
    return this;
}

sort(){

     if(this.queryString.sort){
    // 1. لو Express حوّل sort لـ Array (عشان اتكرر في الرابط)، خد آخر عنصر بس؛ وإلا خليه زي ما هو
        const rawSort = Array.isArray(this.queryString.sort)
        ? this.queryString.sort[this.queryString.sort.length-1]
        : this.queryString.sort
// index.js ال ف whiteList فدول اكسبريس هيحولهم لاراي فنقوله ابقى خد اخر واحده او بقى نحط الداله ال بممكن تيجي باكتر من قيمه جوه  GET /api/movies? sort=duration & sort=price نفس اسم البارامتر أكتر من مرة مثلاQuery String وبيحصل لما بيجي فال HTTP parameter pollution السطرين ال فوق دول تبع 

// 2. اضمن إنه نص، افصله عند الفواصل (,)، وبعدين اجمعهم بمسافة عشان Mongoose.sort()
        const sortBy= String(rawSort).split(',').join(' ');
        this.query= this.query.sort(sortBy);
        //  & يبقا بينهم query بيفهم فصل بين العنصرين بمسافه وفmongoose عملنا السطرين ال فوق دول عشان ال 
        // join(' ')وبعدين رجعنا ضمناهم وسيبنا بينهم ام المسافه عن طريق split(',')عن طريق array فخمليناهم عنصرين ف
      }else{
      this.query= this.query.sort('-createdAt'); 
    }
    return this;
}

limitFields(){

    if(this.queryString.fields){
      const fields = String(this.queryString.fields).split(',').join(' '); // يحوّل حقول الـ query المفصولة بفاصلة لنص مفصول بمسافة لـ Mongoose.select() بأمان
      this.query= this.query.select(fields).select('-__v'); // fields --> ? لو مش عاوزه fields= -age لوعاوزه  fields=age  الحقول الهيحددها هنا ال هي بتاعت الموديل اصلا  مثلا
    }else{
      this.query= this.query.select('-__v'); // mongoose الافتراضي داخل __v اي اخفي حقل
    }
    return this;
}

paginate(){
        
        const page = Math.min(Math.max(this.queryString.page *1 ||1 , 1) ,100); //يعني اقل رقم 1 واكبر رقم 100
        const limit = Math.min(Math.max( this.queryString.limit *1 ||10 , 1) ,100);  
        const skip = (page-1)*limit;
        this.query = this.query.limit(limit).skip(skip);
        return this;
        }
    
}


module.exports = APIFeatures;

