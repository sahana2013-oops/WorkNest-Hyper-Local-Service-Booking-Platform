import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const matchRegisterSchema = new Schema(
  {
    matchId: { type: String, required: true },
    gigId: { type: Schema.Types.ObjectId, ref: 'Gig', required: true },
    workerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    ruleId: { type: String, default: null },
    outcome: { type: String, enum: ['PASS', 'WARN', 'FAIL', 'ELIGIBLE', 'RANKED'], required: true },
    paramId: { type: String, default: null },
    score: { type: Number, default: null },
    rank: { type: Number, default: null },
    message: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

matchRegisterSchema.index({ gigId: 1, at: -1 });
matchRegisterSchema.index({ workerId: 1, at: -1 });
matchRegisterSchema.index({ matchId: 1 });

export const MatchRegister = mongoose.models.MatchRegister || model('MatchRegister', matchRegisterSchema);
export default MatchRegister;
