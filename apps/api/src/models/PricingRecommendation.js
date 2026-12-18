import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const pricingRecommendationSchema = new Schema(
  {
    gigId: { type: Schema.Types.ObjectId, ref: 'Gig', required: true },
    suggestedWage: { type: Number, required: true },
    factors: { type: [Schema.Types.Mixed], default: [] },
    paramId: { type: String, default: 'PRICE-v1' },
  },
  { timestamps: true }
);

pricingRecommendationSchema.index({ gigId: 1 });

export const PricingRecommendation =
  mongoose.models.PricingRecommendation || model('PricingRecommendation', pricingRecommendationSchema);
export default PricingRecommendation;
