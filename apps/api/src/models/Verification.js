import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const verificationSchema = new Schema(
  {
    workerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    documentType: {
      type: String,
      enum: ['Aadhaar', 'PAN', 'VoterID', 'DrivingLicense'],
      required: true,
    },
    documentUrl: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewedAt: { type: Date, default: null },
    rejectionReason: { type: String, default: null },
  },
  { timestamps: true }
);

verificationSchema.index({ status: 1 });

export const Verification = mongoose.models.Verification || model('Verification', verificationSchema);
export default Verification;
