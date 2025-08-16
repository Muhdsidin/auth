const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const UserModel = require("../models/User-Schema");
const createUser = async( email , hashedPassword , name)=>{
    try {
        const user = await UserModel.create({
            email,
            password: hashedPassword,
            name,
        });
        return user
    } catch (error) {
        console.log(error.message);
    }
}

module.exports = {
    createUser
}