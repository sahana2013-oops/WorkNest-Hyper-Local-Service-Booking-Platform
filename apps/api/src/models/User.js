import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['Worker', 'Customer', 'Admin'], required: true },
    suspended: { type: Boolean, default: false },
    emailVerified: { type: Boolean, default: false },
    avatarUrl: { type: String, default: null },
    googleId: { type: String, default: null },
    lastLoginAt: { type: Date, default: null },
    notificationPrefs: {
      email: { type: Boolean, default: true },
      inApp: { type: Boolean, default: true },
      push: { type: Boolean, default: false },
    },
    resetPasswordToken: { type: String, default: null },
    resetPasswordExpires: { type: Date, default: null },
    emailVerificationToken: { type: String, default: null },
  },
  { timestamps: true }
);

userSchema.index({ role: 1 });
userSchema.index({ googleId: 1 }, { sparse: true });

export const User = mongoose.models.User || model('User', userSchema);
export default User;
