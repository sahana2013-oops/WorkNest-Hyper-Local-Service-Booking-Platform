import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const slotSchema = new Schema(
  {
    dayOfWeek: { type: Number, min: 0, max: 6, required: true }, // 0 = Sunday
    startHour: { type: Number, min: 0, max: 23, required: true },
    endHour: { type: Number, min: 0, max: 24, required: true },
  },
  { _id: false }
);

const exceptionSchema = new Schema(
  {
    date: { type: Date, required: true },
    available: { type: Boolean, default: false },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const availabilitySchema = new Schema(
  {
    workerId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    weeklySlots: { type: [slotSchema], default: [] },
    exceptions: { type: [exceptionSchema], default: [] },
  },
  { timestamps: true }
);

export const Availability = mongoose.models.Availability || model('Availability', availabilitySchema);
export default Availability;
