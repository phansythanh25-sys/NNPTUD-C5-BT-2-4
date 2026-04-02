let messageModel = require('../schemas/messages');
let mongoose = require('mongoose');

module.exports = {
  // Get all messages between two users
  getMessagesBetweenUsers: async function (currentUserId, otherUserId) {
    try {
      const messages = await messageModel
        .find({
          $or: [
            { from: currentUserId, to: otherUserId },
            { from: otherUserId, to: currentUserId }
          ],
          isDeleted: false
        })
        .populate('from', 'username email fullName avatarUrl')
        .populate('to', 'username email fullName avatarUrl')
        .sort({ createdAt: 1 });
      
      return messages;
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Create a new message
  createMessage: async function (fromId, toId, type, text) {
    try {
      const newMessage = new messageModel({
        from: fromId,
        to: toId,
        messageContent: {
          type: type,
          text: text
        }
      });
      
      await newMessage.save();
      await newMessage.populate('from', 'username email fullName avatarUrl');
      await newMessage.populate('to', 'username email fullName avatarUrl');
      
      return newMessage;
    } catch (error) {
      throw new Error(error.message);
    }
  },

  // Get last message from each conversation
  getLastMessages: async function (currentUserId) {
    try {
      const userIdObject = new mongoose.Types.ObjectId(currentUserId);
      const messages = await messageModel.aggregate([
        {
          $match: {
            $or: [
              { from: userIdObject },
              { to: userIdObject }
            ],
            isDeleted: false
          }
        },
        {
          $sort: { createdAt: -1 }
        },
        {
          $group: {
            _id: {
              $cond: [
                { $eq: ["$from", userIdObject] },
                "$to",
                "$from"
              ]
            },
            lastMessage: { $first: "$$ROOT" }
          }
        },
        {
          $sort: { "lastMessage.createdAt": -1 }
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'userInfo'
          }
        }
      ]);

      return messages;
    } catch (error) {
      throw new Error(error.message);
    }
  }
};
