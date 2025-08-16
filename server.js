const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv").config();
const PORT = process.env.PORT || 3000

const UserRoute = require("./routes/user.route")
const connectDB = require("./config/connection")

const app = express()
connectDB();




app.use(cors());
app.use(express.json());

app.use("/api" ,UserRoute);

app.get("/", (req, res) => {
    res.send("Hello World")
})  


app.listen(PORT, () => console.log(`Server is running on PORT`));


