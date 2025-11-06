const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../index");
const User = db.User;

const signUp = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.json({ success : false, message: "Email and password are required." });
        }

        // Check if user exists
        const existing = await User.findOne({ where: { email } });
        if (existing) {
            return res.json({ success: false, message: "Email already registered." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({ email, password: hashedPassword });

        return res.json({
            success: true,
            message: "User registered successfully.",
            token,
            user: {
                id: user.id,
                email: user.email,
            },
        });
    }
    catch (err) {
        return res.json({ success: false, message: "Internal Server Error" });
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.json({ success: false, message: "Email and password are required." });

        const user = await User.findOne({ where: { email } });
        if (!user)
            return res.json({ success : false, message: "Invalid email or password." });

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid)
            return res.json({ success : false, message: "Invalid email or password." });

        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "12h" }
        );

        res.cookie("jwt", token, {
            maxAge: 12 * 60 * 60 * 1000, // 12 hours in ms
            httpOnly: true,
            secure: false,
            sameSite: "lax",
        });

        return res.status(200).json({
            success : true,
            message: "Login successful.",
        });
    } catch (err) {
        console.error("Error in login:", err);
        return res.json({ success: false, message: "Internal Server Error" });
    }
}

const logout = async (req, res) => {
    res.clearCookie("jwt", {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
    });
    return res.json({ success: true, message: "Logout successful" });
}

module.exports = {
    signUp,
    login,
    logout
}