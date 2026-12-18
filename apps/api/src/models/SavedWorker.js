import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const savedWorkerSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

savedWorkerSchema.index({ userId: 1, workerId: 1 }, { unique: true });

export const SavedWorker = mongoose.models.SavedWorker || model('SavedWorker', savedWorkerSchema);
export default SavedWorker;
