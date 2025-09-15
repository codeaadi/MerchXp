import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from "./routes/authRoutes.js"
import protectedRoutes from "./routes/protectedRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import distributionRoutes from "./routes/distributionRoutes.js";
import { scheduleOrderReminders } from "./utils/scheduler.js";
import userRoutes from "./routes/userRoutes.js";
import groupOrderRoutes from "./routes/groupOrderRoutes.js";




//Loading Env variables
dotenv.config();




// Initialie app
const app = express();



// Start cron job after server starts
scheduleOrderReminders();

//Middleware
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));
app.use("/api/auth",authRoutes);
app.use("/api/protected", protectedRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/distribution", distributionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/group-orders", groupOrderRoutes);


app.get ("/",(req,res)=>{
    res.send("API is running...");
})



// DB COnnection 
const PORT = process.env.PORT|| 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/merchportal"

mongoose
.connect(MONGO_URI)
.then(()=>{
    console.log("Mongo Connected");
   app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
    
})
.catch((err)=>{
    console.error("Connection failed",err.message)
    process.exit(1);
})