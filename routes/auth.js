const express = require("express");
const User = require("../models/User");

const router = express.Router();

/* Route for signup
* POST /api/auth/signup
**/
router.post("/signup", async (req, res) => {
    try {
        const { username, firstname, lastname, password } = req.body;

        if( !username || !firstname || !lastname || !password ) {
            return res.status(400).json({ message: "All fields are required!"});
        }

        const existing = await User.findOne({ username});
        if (existing) {
            return res.status(409).json({ message: "Username already exists!"});
        }

        const user = await User.create({ username, firstname, lastname, password});
        res.status(201).json({
            message: "Signup successful!",
            user: { username: user.username, firstname: user.firstname, lastname: user.lastname }
        });

    } catch (err) {
        res.status(500).json({ message: err.message});
    }
});

/**
 * Route for login
 * POST /api/auth/login
 */
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if(!username || !password) {
            res.status(400).json({ message: "Missing fields!"});
        }

        const user = await User.findOne({username});

        if(!user || user.password != password) {
            res.status(401).json({ message: "Invalid username or password"});
        }

        res.json({
            message: "Login successful!",
            user: {
                username: user.username,
                firstname: user.firstname,
                lastname: user.lastname
            }
        })
    } catch (err) {
        res.status(500).json({ message: err.message});
    }
});

module.exports = router;