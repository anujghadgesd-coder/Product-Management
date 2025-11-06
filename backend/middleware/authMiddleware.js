const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    try {
        const token = req.cookies?.jwt;

        if (!token) {
            return res.status(401).json({ success: false, message: 'Unauthorized: No token provided.' });
        }

        // Verify token
        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                console.error('JWT verification failed:', err);
                return res.status(403).json({ success: false, message: 'Forbidden: Invalid token.' });
            }

            req.user = decoded;
            next();
        });
    } catch (err) {
        console.error('Error verifying token:', err);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

module.exports = verifyToken;
