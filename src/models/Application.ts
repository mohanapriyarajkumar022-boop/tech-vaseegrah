import mongoose, { Schema, Document } from "mongoose";

export interface IApplication extends Document {
  name: string;
  email: string;
  phone: string;
  college: string;
  course: string;
  year: string;
  skills: string;
  experience: string;
  portfolio: string;
  linkedin: string;
  whatsappNumber: string;
  internshipDuration: string;
  fromDate: string;
  toDate: string;
  internshipType: string;
  resume?: string; // File path or URL
  paymentCompleted: boolean;
  paymentStatus: 'Pending' | 'Processing' | 'Paid' | 'Failed';
  submittedAt: Date;
}

const ApplicationSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    college: { type: String, required: true },
    course: { type: String, required: true },
    year: { type: String, required: true },
    skills: { type: String, required: true },
    experience: { type: String, default: "" },
    portfolio: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    whatsappNumber: { type: String, default: "" },
    internshipDuration: { type: String, required: true },
    fromDate: { type: String, required: true },
    toDate: { type: String, required: true },
    internshipType: { type: String, required: true },
    resume: { type: String },
    paymentCompleted: { type: Boolean, default: false },
    paymentStatus: { 
      type: String, 
      enum: ['Pending', 'Processing', 'Paid', 'Failed'], 
      default: 'Pending' 
    },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Add indexes for better query performance
ApplicationSchema.index({ email: 1, internshipType: 1 });
ApplicationSchema.index({ paymentStatus: 1 });
ApplicationSchema.index({ submittedAt: -1 });

export default mongoose.models.Application ||
  mongoose.model<IApplication>("Application", ApplicationSchema);