const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect("mongodb+srv://officialzedro:NJ98bIQ69Dj3URNO@cluster0.sokcyfq.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0");
        console.log("Database connected");
    } catch (error) {
        console.log(error);
    }
};

module.exports = connectDB;