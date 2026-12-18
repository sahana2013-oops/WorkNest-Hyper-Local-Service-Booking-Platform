import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const applicationSchema = new Schema(
  {
    gigId: { type: Schema.Types.ObjectId, ref: 'Gig', required: true },
    workerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['Applied', 'Selected', 'Not selected'],
      default: 'Applied',
    },
  },
  { timestamps: true }
);

applicationSchema.index({ gigId: 1, workerId: 1 }, { unique: true });
applicationSchema.index({ workerId: 1, status: 1 });

export const Application = mongoose.models.Application || model('Application', applicationSchema);
export default Application;
