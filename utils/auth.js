const jwt = require("jsonwebtoken");
const UserAuth = (req , res , next)=>{
    const token = req.headers.authorization
    console.log(token)
    if(!token) return res.sendStatus(401)

    jwt.verify(token, "HELLO", (err, user) => {
        if(err) return res.sendStatus(403)
        req.userId = user
        next()
    });

}

module.exports = {UserAuth}