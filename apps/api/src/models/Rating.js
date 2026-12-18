import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const ratingSchema = new Schema(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    raterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rateeId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    score: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

ratingSchema.index({ bookingId: 1, raterId: 1 }, { unique: true });
ratingSchema.index({ rateeId: 1 });

export const Rating = mongoose.models.Rating || model('Rating', ratingSchema);
export default Rating;
