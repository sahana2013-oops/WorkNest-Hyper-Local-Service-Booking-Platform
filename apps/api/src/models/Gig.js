import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const pointSchema = new Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: true }, // [lng, lat]
  },
  { _id: false }
);

const gigSchema = new Schema(
  {
    posterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    requiredSkill: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, default: '', trim: true },
    location: pointSchema,
    durationHours: { type: Number, required: true, min: 2, max: 6 },
    startTime: { type: Date, required: true },
    urgency: { type: String, enum: ['Low', 'Normal', 'High'], default: 'Normal' },
    budget: { type: Number, validate: (v) => v === undefined || v > 0 },
    suggestedWage: { type: Number, default: null },
    status: {
      type: String,
      enum: ['Open', 'Booked', 'In-Progress', 'Completed', 'Cancelled'],
      default: 'Open',
    },
    photos: { type: [String], default: [] },
    cancelledReason: { type: String, default: null },
    expiresAt: { type: Date, default: null },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

gigSchema.index({ location: '2dsphere' });
gigSchema.index({ status: 1, city: 1, createdAt: -1 });
gigSchema.index({ posterId: 1, status: 1 });
gigSchema.index({ title: 'text', description: 'text', requiredSkill: 'text' });

export const Gig = mongoose.models.Gig || model('Gig', gigSchema);
export default Gig;
