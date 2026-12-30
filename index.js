

const express = require('express');
const app = express();
require('dotenv').config();

app.use(express.json());

const authRouter = require('./Routes/authRoutes');
app.use('/api/users',authRouter);

const planRouter = require('./Routes/planRoutes');
app.use('/api/plans',planRouter);

const subscriptionRouter = require('./Routes/subscriptionRoutes');
app.use('/api/subscriptions',subscriptionRouter);

const checkInRoutes = require('./Routes/checkInRoutes');
app.use('/api/checkIns',checkInRoutes);

const statsRoutes = require('./Routes/statsRoute');
app.use('/api/stats',statsRoutes);


const qs = require('qs');
// بنستدعي مكتبة qs لأنها بتعرف تفك نصوص الـ Query String اللي بعد علامة (?) في الرابط
app.set('query parser', (str) => qs.parse(str));
// فدول بيحلوها  ?age[gte]=20 من الاخر عشان بيحصل ايرور لما بنبعت كويري زي


const AppError= require('./utils/AppError');
app.all('/{*splat}' , (req,res,next) => {    // Unknown routes
    next(new AppError(`Can't find ${req.originalUrl} on this server`, 404))
})

const globalErrorHandler = require('./middleWares/globalErrorHandler');
app.use(globalErrorHandler); // Global Error Handler (always last)


const mongoose =require('mongoose')
mongoose.connect(process.env.MONGO_URL).then(() => {
    console.log('DB connected');
    app.listen(process.env.PORT , () => {
    console.log('Done');
    })
}).catch((err) => {
    console.log('DB connection failed:', err.message)
    });
