const express = require("express");
const GroupMessage = require("../models/GroupMessage");
const PrivateMessage = require("../models/PrivateMessage");

const router = express.Router();

/**
 * Route for group messages based on room
 * GET /api/messages/group/:room 
 */
router.get("/group/:room", async (req, res) => {
    try {
        const room = req.params.room;
        const messages = await GroupMessage.find({ room }).sort({ date_sent: 1});
        res.json(messages);
    } catch (err) {
        res.status(500).json({ message: err.message});
    }
});

/**
 * Route for private messages between 2 users
 * GET /api/messages/private?u1=a&u2=b 
 */
router.get("/private", async (req, res) => {
    try {
        const { u1, u2 } = req.query;
        if (!u1 || !u2 ) {
            return res.status(400).json({ message: "User1 & User2 are required!"});
        }
        const messages = await PrivateMessage.find({
            $or: [
                { from_user: u1, to_user: u2 },
                { from_user: u2, to_user: u1}
            ]
        }).sort({ date_sent: 1}).limit(100);
        res.json(messages);

    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

module.exports = router;