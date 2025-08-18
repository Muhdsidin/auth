const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const router = express.Router();
const UserModel = require("../models/User-Schema");
const { generateAccessToken, generateRefreshToken } = require("../utils/jwt");
const { UserAuth } = require("../utils/auth");
const { Generate } = require("../utils/Generate-otp");
const { createUser } = require("../interactors/user-interactor");

router.post("/register", async (req, res) => {
  try {
    const { name, password, email } = req.body;
    if(!name || !email || !password) return res.status(400).json({ message: "Please fill all the fields" });
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await createUser(email , hashedPassword ,name );

    res.status(201).send({
      success: true,
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({
      success: false,
      message: error.message,
    });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ message: "Please fill all the fields" });
    const user = await UserModel.findOne({ email });

    if (!user)
      return res.status(404).send({
        success: false,
        message: "User not found",
      });

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch)
      return res.status(400).send({
        success: false,
        message: "Invalid credentials",
      });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    await UserModel.findOneAndUpdate({ email }, { refreshtoken: refreshToken });
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    });
    res.status(200).send({
      success: true,
      message: "User logged in successfully",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({
      success: false,
      message: error.message,
    });
  }
});

//checking is auth is working just basic api
router.post("/post", UserAuth, async (req, res) => {
  try {
    console.log(req.userId);
    res.status(200).send({
      success: true,
      message: "user is eligable for posting",
    });
  } catch (error) {
    console.log(error.message);
  }
});

router.post("/token", async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    console.log(token);
    const refreshToken = await UserModel.findOne({ refreshtoken: token });
    console.log(refreshToken);

    if (refreshToken == null) return res.sendStatus(401);

    jwt.verify(refreshToken.refreshtoken, "HELLO", (err, user) => {
      if (err) return res.sendStatus(403);
      const accessToken = generateAccessToken(user._id);
      res.status(200).send({
        success: true,
        message: "Token refreshed successfully",
        accessToken,
      });
    });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({
      success: false,
      message: error.message,
    });
  }
});

// reset -password function
router.post("/send-otp", async (req, res) => {
  try {
    const { email } = req.body;
    if(!email) return res.status(400).json({ message: "Please fill all the fields" });
    const user = await UserModel.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const otp = Generate();
    const otpExpiry = Date.now() + 5 * 60 * 1000;

    await UserModel.findOneAndUpdate(
      { email },
      { otp, otpExpiry },
      { new: true }
    );

    let transporter = nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 465,
      secure: false,
      auth: {
        user: "ajmalshahan23@gmail.com", // Your email app password
        pass: "omrd xkgi yhed oglo",
      },
    });

    let mailOptions = {
      from: "rockstargames.com",
      to: email,
      subject: `Mail from rockstar games`,
      text: `Your OTP is ${otp}`,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ message: "OTP sent successfully" });
  } catch (error) {
    console.log(error.message);
  }
});

router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    if(!email || !otp) return res.status(400).json({ message: "Please fill all the fields" });
    const user = await UserModel.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.otp !== otp)
      return res.status(400).json({ message: "Invalid OTP" });
    if (user.otpExpiry < Date.now())
      return res.status(400).json({ message: "OTP has expired" });

    res.status(200).json({ message: "OTP verified successfully" });
  } catch (error) {
    console.log(error.message);
    res.status(500).send({
      success: false,
      message: error.message,
    });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ message: "Please fill all the fields" });
    const user = await UserModel.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    const hashedPassword = await bcrypt.hash(password, 10);
    await UserModel.findOneAndUpdate({ password: hashedPassword });
    res.status(200).json({ message: "Password reset successfully" });
  } catch (error) {
    console.log(error.message);
  }
});
module.exports = router;
