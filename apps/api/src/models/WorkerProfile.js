import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
  { _id: false }
);

const workerProfileSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
    skills: { type: [String], default: [] },
    hourlyRate: { type: Number, validate: (v) => v === undefined || v > 0 },
    available: { type: Boolean, default: true },
    bio: { type: String, default: '', trim: true, maxlength: 500 },
    serviceRadiusKm: { type: Number, default: 15 },
    verified: { type: Boolean, default: false },
    earningsTotal: { type: Number, default: 0 },
    completedJobs: { type: Number, default: 0 },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    location: pointSchema,
    locationUpdatedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

workerProfileSchema.index({ location: '2dsphere' });
workerProfileSchema.index({ skills: 1 });
workerProfileSchema.index({ available: 1, ratingAvg: -1 });

export const WorkerProfile = mongoose.models.WorkerProfile || model('WorkerProfile', workerProfileSchema);
export default WorkerProfile;
