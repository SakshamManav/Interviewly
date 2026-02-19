const express = require('express');
const router = express.Router();
const { login, signup } = require('../controller/auth');
const authenticate = require('../middleware/authentication');
const { rateLimiter } = require('../middleware/rateLimiter');
const User = require('../model/User');

// Signup route

router.post('/signup',signup, rateLimiter );


// Login Route

router.post('/login', login, rateLimiter );

// if the user is authenticated by checking the cookie.

router.get('/check', authenticate, async (req,res)=>{
    try {
        const user = await User.findById(req.user.userId).select('-password');
        if (!user) {
            return res.status(404).json({ msg: 'User not found', authenticated: false });
        }
        res.status(200).json({
            user: { _id: user._id, name: user.name, email: user.email, role: user.role }, 
            authenticated: true
        });
    } catch (err) {
        res.status(500).json({ msg: 'Server error', error: err.message });
    }
})

router.post("/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    path: "/"
  });

  res.status(200).json({ message: "Logged out successfully" });
});

module.exports = router;