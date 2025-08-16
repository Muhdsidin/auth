const jwt = require("jsonwebtoken");

const generateAccessToken = (id) => {
    return jwt.sign({ id }, "HELLO", { expiresIn: "2m" });
};

const generateRefreshToken = (id) => {
    return jwt.sign({ id }, "HELLO", { expiresIn: "1d" });
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,};