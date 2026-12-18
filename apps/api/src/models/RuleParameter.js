import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const ruleParameterSchema = new Schema(
  {
    paramId: { type: String, required: true },
    ruleId: { type: String, required: true },
    paramKey: { type: String, required: true },
    value: { type: Number, required: true },
    unit: { type: String, required: true },
    validFrom: { type: Date, required: true },
    validTo: { type: Date, default: null },
    note: { type: String, default: '' },
    extra: { type: Schema.Types.Mixed, default: undefined },
  },
  { timestamps: true }
);

ruleParameterSchema.index({ ruleId: 1, paramKey: 1, validFrom: 1 }, { unique: true });
ruleParameterSchema.index({ paramKey: 1, validFrom: 1, validTo: 1 });

export const RuleParameter = mongoose.models.RuleParameter || model('RuleParameter', ruleParameterSchema);
export default RuleParameter;
