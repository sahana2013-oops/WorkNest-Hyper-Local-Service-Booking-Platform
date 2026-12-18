import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const historySchema = new Schema(
  {
    status: { type: String, required: true },
    by: { type: Schema.Types.ObjectId, ref: 'User' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const bookingSchema = new Schema(
  {
    gigId: { type: Schema.Types.ObjectId, ref: 'Gig', required: true },
    posterId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    workerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['Assigned', 'In-Progress', 'Completed', 'Cancelled'],
      default: 'Assigned',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid', 'Refunded', 'Failed'],
      default: 'Pending',
    },
    amount: { type: Number, default: 0 },
    platformFee: { type: Number, default: 0 },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment', default: null },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    history: { type: [historySchema], default: [] },
  },
  { timestamps: true }
);

bookingSchema.index({ workerId: 1, status: 1 });
bookingSchema.index({ posterId: 1, status: 1 });
bookingSchema.index({ gigId: 1 });

export const Booking = mongoose.models.Booking || model('Booking', bookingSchema);
export default Booking;
