const { userModel, checkPassword } = require("../models/userModel");
const { createToken } = require("../middlewares/auth");
const { authSchema } = require("../middlewares/validationSchema");

exports.createUser = async (req, res) => {
    try {
        const { name, password } = req.body;
        await authSchema.validateAsync({ name, password });
        const role = "user";
        const newUser = new userModel({
            username: name,
            password,
            role
        });
        await newUser.save();
        const token = await createToken({ name, role });

        res.status(201).json({
            success: true,
            message: "created successfully",
            token: token
        });
    } catch (error) {
        if (error.isJoi) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "user already exists, try logging in"
            });
        }
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

exports.loginUser = async (req, res) => {
    try {
        const { name, password } = req.body;
        if (typeof name !== "string" || typeof password !== "string" || !name.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "username and password are required"
            });
        }
        if (await checkPassword(name, password)) {
            const user = await userModel.findOne({ username: name });
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: "username or password is incorrect"
                });
            }
            const token = await createToken({ name: user.username, role: user.role });
            res.status(200).json({
                success: true,
                message: "login successfull",
                token: token
            });
        } else {
            res.status(401).json({
                success: false,
                message: "username or password is incorrect"
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};