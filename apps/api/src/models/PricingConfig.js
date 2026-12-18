import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const pricingConfigSchema = new Schema(
  {
    version: { type: String, required: true, unique: true },
    baseRates: { type: Map, of: Number, required: true },
    defaultRate: { type: Number, default: 150 },
    urgencyMultipliers: { type: Map, of: Number, default: { High: 0.25, Normal: 0.0, Low: -0.05 } },
    shortJobThresholdHours: { type: Number, default: 2.5 },
    shortJobPremiumPercent: { type: Number, default: 10 },
    longJobThresholdHours: { type: Number, default: 5.0 },
    longJobDiscountPercent: { type: Number, default: 5 },
    weekendPremiumPercent: { type: Number, default: 10 },
    roundingUnit: { type: Number, default: 10 },
    minimumWage: { type: Number, default: 10 },
    validFrom: { type: Date, required: true },
    validTo: { type: Date, default: null },
  },
  { timestamps: true }
);

export const PricingConfig = mongoose.models.PricingConfig || model('PricingConfig', pricingConfigSchema);
export default PricingConfig;
