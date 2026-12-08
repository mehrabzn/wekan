// Organizational Chat Module for WeKan
import { Meteor } from 'meteor/meteor';
import { Mongo } from 'meteor/mongo';
import { SimpleSchema } from 'meteor/aldeed:simple-schema';

export const Messages = new Mongo.Collection('messages');
export const Conversations = new Mongo.Collection('conversations');

Messages.attachSchema(new SimpleSchema({
  text: { type: String, optional: true },
  senderId: { type: String },
  conversationId: { type: String },
  createdAt: { type: Date },
  attachments: { type: Array, optional: true },
  'attachments.$': { type: Object },
  'attachments.$.name': { type: String },
  'attachments.$.url': { type: String },
  'attachments.$.size': { type: Number, optional: true },
  readBy: { type: Array, optional: true },
  'readBy.$': { type: String }
}));

Conversations.attachSchema(new SimpleSchema({
  title: { type: String, optional: true },
  participants: { type: Array },
  'participants.$': { type: String },
  createdAt: { type: Date },
  updatedAt: { type: Date },
  isGroup: { type: Boolean, defaultValue: false }
}));

if (Meteor.isServer) {
  Meteor.publish('conversationMessages', function(conversationId) {
    if (!this.userId) return this.ready();
    const conv = Conversations.findOne({ _id: conversationId, participants: this.userId });
    if (!conv) return this.ready();
    return Messages.find({ conversationId }, { sort: { createdAt: 1 }, limit: 100 });
  });

  Meteor.publish('userConversations', function() {
    if (!this.userId) return this.ready();
    return Conversations.find({ participants: this.userId });
  });

  Meteor.methods({
    'messages.send'(conversationId, text, attachments = []) {
      check(conversationId, String);
      check(text, String);
      if (!this.userId) throw new Meteor.Error('not-authorized');

      const conv = Conversations.findOne({ _id: conversationId, participants: this.userId });
      if (!conv) throw new Meteor.Error('not-authorized');

      const messageId = Messages.insert({
        text,
        senderId: this.userId,
        conversationId,
        createdAt: new Date(),
        attachments,
        readBy: [this.userId]
      });

      Conversations.update(conversationId, { $set: { updatedAt: new Date() } });
      return messageId;
    },

    'conversations.create'(participantIds, title) {
      if (!this.userId) throw new Meteor.Error('not-authorized');
      const participants = [...new Set([this.userId, ...participantIds])];
      return Conversations.insert({
        title: title || 'New Conversation',
        participants,
        createdAt: new Date(),
        updatedAt: new Date(),
        isGroup: participants.length > 2
      });
    }
  });
}
