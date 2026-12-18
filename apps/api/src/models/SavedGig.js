import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const savedGigSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    gigId: { type: Schema.Types.ObjectId, ref: 'Gig', required: true },
  },
  { timestamps: true }
);

savedGigSchema.index({ userId: 1, gigId: 1 }, { unique: true });

export const SavedGig = mongoose.models.SavedGig || model('SavedGig', savedGigSchema);
export default SavedGig;
