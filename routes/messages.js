var express = require("express");
var router = express.Router();
let messageController = require("../controllers/messages");
const { checkLogin } = require("../utils/authHandler");
const fs = require('fs');
const path = require('path');

// GET / - Get last message from each conversation
router.get("/", checkLogin, async function (req, res, next) {
  try {
    const currentUserId = req.user._id;
    const lastMessages = await messageController.getLastMessages(currentUserId);
    res.json({
      success: true,
      data: lastMessages,
      message: "Get last messages successfully"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// GET /:userId - Get all messages between current user and specific user
router.get("/:userId", checkLogin, async function (req, res, next) {
  try {
    const currentUserId = req.user._id;
    const otherUserId = req.params.userId;
    
    const messages = await messageController.getMessagesBetweenUsers(currentUserId, otherUserId);
    
    res.json({
      success: true,
      data: messages,
      message: "Get messages successfully"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// POST / - Create a new message
router.post("/", checkLogin, async function (req, res, next) {
  try {
    const currentUserId = req.user._id;
    const { toId, type, text } = req.body;

    // Validation
    if (!toId) {
      return res.status(400).json({
        success: false,
        message: "ToId is required"
      });
    }

    if (!type || !['text', 'file'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Type must be 'text' or 'file'"
      });
    }

    if (!text) {
      return res.status(400).json({
        success: false,
        message: "Text is required"
      });
    }

    // If type is file, validate that the file exists
    if (type === 'file') {
      const uploadsDir = path.join(__dirname, '../uploads');
      const filePath = path.join(uploadsDir, text);
      
      if (!fs.existsSync(filePath)) {
        return res.status(400).json({
          success: false,
          message: "File not found"
        });
      }
    }

    const newMessage = await messageController.createMessage(
      currentUserId,
      toId,
      type,
      text
    );

    res.json({
      success: true,
      data: newMessage,
      message: "Message sent successfully"
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
