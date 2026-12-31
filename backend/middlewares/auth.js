const jwt = require("jsonwebtoken");
const secretKey = process.env.secretKey;

exports.protect = async (req, res, next) => {
    try {
        const header = req.headers.authorization;
        const token = header && header.startsWith("Bearer ") ? header.slice(7).trim() : header;
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "please do login or signup for this action"
            });
        }
        req.user = jwt.verify(token, secretKey);
        next();
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError" || error.name === "NotBeforeError") {
            return res.status(401).json({
                success: false,
                message: "token expired or invalid"
            });
        }
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.createToken = async (payload) => {
    return jwt.sign(payload, secretKey, { expiresIn: "24h" });
};