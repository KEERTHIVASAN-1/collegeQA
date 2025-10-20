const mongoose = require('mongoose');
const { Schema } = mongoose;

const questionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true },
    tags: [{ type: String, trim: true }],
    askedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    answered: { type: Boolean, default: false },
    answerText: { type: String },
    answeredBy: { type: Schema.Types.ObjectId, ref: 'User' },
    answeredAt: { type: Date },
  },
  { timestamps: true }
);

// Text index for search on title and body
questionSchema.index({ title: 'text', body: 'text' });
questionSchema.index({ createdAt: -1 });
questionSchema.index({ answered: 1 });

module.exports = mongoose.model('Question', questionSchema);
