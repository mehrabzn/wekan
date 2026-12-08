// Administrative Letters / Correspondence Module for WeKan
import { Meteor } from 'meteor/meteor';
import { Mongo } from 'meteor/mongo';
import { SimpleSchema } from 'meteor/aldeed:simple-schema';

export const Letters = new Mongo.Collection('letters');

Letters.attachSchema(new SimpleSchema({
  senderId: { type: String },
  recipients: { type: Array },
  'recipients.$': { type: String },
  subject: { type: String },
  body: { type: String },
  status: { type: String, allowedValues: ['draft', 'sent', 'received', 'replied', 'archived'], defaultValue: 'draft' },
  priority: { type: String, allowedValues: ['low', 'normal', 'high', 'urgent'], defaultValue: 'normal' },
  attachments: { type: Array, optional: true },
  'attachments.$': { type: Object },
  relatedCardId: { type: String, optional: true },
  createdAt: { type: Date },
  updatedAt: { type: Date },
  history: { type: Array, optional: true }
}));

if (Meteor.isServer) {
  Meteor.publish('userLetters', function() {
    if (!this.userId) return this.ready();
    return Letters.find({
      $or: [
        { senderId: this.userId },
        { recipients: this.userId }
      ]
    }, { sort: { updatedAt: -1 } });
  });

  Meteor.methods({
    'letters.create'(data) {
      if (!this.userId) throw new Meteor.Error('not-authorized');
      return Letters.insert({
        ...data,
        senderId: this.userId,
        status: 'draft',
        createdAt: new Date(),
        updatedAt: new Date(),
        history: [{ action: 'created', by: this.userId, at: new Date() }]
      });
    },

    'letters.send'(letterId) {
      const letter = Letters.findOne(letterId);
      if (!letter || letter.senderId !== this.userId) throw new Meteor.Error('not-authorized');
      Letters.update(letterId, {
        $set: { status: 'sent', updatedAt: new Date() },
        $push: { history: { action: 'sent', by: this.userId, at: new Date() } }
      });
    },

    'letters.updateStatus'(letterId, newStatus) {
      const letter = Letters.findOne(letterId);
      if (!letter) throw new Meteor.Error('not-found');
      if (letter.senderId !== this.userId && !letter.recipients.includes(this.userId)) {
        throw new Meteor.Error('not-authorized');
      }
      Letters.update(letterId, {
        $set: { status: newStatus, updatedAt: new Date() },
        $push: { history: { action: `status-${newStatus}`, by: this.userId, at: new Date() } }
      });
    }
  });
}
