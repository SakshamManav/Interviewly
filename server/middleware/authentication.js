const jwt = require('jsonwebtoken');
const jwt_secret = process.env.jwt_secret
function authenticate(req, res, next) {
    // console.log('Auth Check - Cookies:', req.cookies);
    // console.log('Auth Check - Headers:', req.headers.cookie);
   console.log('I am working')
    const token = req.cookies?.token;
    if (!token) {
        console.log('No token found in cookies');
        return res.status(401).json({ msg: 'Authentication required.' });
    }

    try {
        const decoded = jwt.verify(token, jwt_secret); 
        req.user = decoded;
        console.log('Token verified for user:', decoded.userId);
        next();
    } catch (err) {
        console.log('Token verification failed:', err.message);
        return res.status(401).json({ msg: 'Invalid or expired token.' });
    }
}

module.exports = authenticate;