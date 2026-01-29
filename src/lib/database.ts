// This is a MongoDB database utility for the internship application

import { randomUUID } from 'crypto';
import dbConnect from './mongodb';
import ApplicationModel from '@/models/Application';

// Define the internship application type
export interface InternshipApplication {
  id: string;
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

// MongoDB database functions
export const db = {
  // Create a new application
  createApplication: async (applicationData: Omit<InternshipApplication, 'id' | 'submittedAt'>): Promise<InternshipApplication> => {
    await dbConnect();
    
    // Create a new application document
    const newApplication: InternshipApplication = {
      id: randomUUID(),
      ...applicationData,
      whatsappNumber: applicationData.whatsappNumber || '',
      paymentStatus: applicationData.paymentCompleted ? 'Paid' : 'Pending',
      submittedAt: new Date()
    };
    
    const newApplicationData = {
      name: applicationData.name,
      email: applicationData.email,
      phone: applicationData.phone,
      college: applicationData.college,
      course: applicationData.course,
      year: applicationData.year,
      skills: applicationData.skills,
      experience: applicationData.experience,
      portfolio: applicationData.portfolio,
      linkedin: applicationData.linkedin,
      whatsappNumber: applicationData.whatsappNumber || '',
      internshipDuration: applicationData.internshipDuration,
      fromDate: applicationData.fromDate,
      toDate: applicationData.toDate,
      internshipType: applicationData.internshipType,
      resume: applicationData.resume,
      paymentCompleted: applicationData.paymentCompleted,
      paymentStatus: applicationData.paymentStatus || (applicationData.paymentCompleted ? 'Paid' : 'Pending'),
    };
    
    const createdApplication = await ApplicationModel.create(newApplicationData);
    
    // Return with the expected interface
    return {
      id: createdApplication._id.toString(),
      name: createdApplication.name,
      email: createdApplication.email,
      phone: createdApplication.phone,
      college: createdApplication.college,
      course: createdApplication.course,
      year: createdApplication.year,
      skills: createdApplication.skills,
      experience: createdApplication.experience,
      portfolio: createdApplication.portfolio,
      linkedin: createdApplication.linkedin,
      whatsappNumber: createdApplication.whatsappNumber || '',
      internshipDuration: createdApplication.internshipDuration,
      fromDate: createdApplication.fromDate,
      toDate: createdApplication.toDate,
      internshipType: createdApplication.internshipType,
      resume: createdApplication.resume,
      paymentCompleted: createdApplication.paymentCompleted,
      paymentStatus: createdApplication.paymentStatus,
      submittedAt: createdApplication.submittedAt || createdApplication.createdAt
    };
  },

  // Get all applications
  getAllApplications: async (): Promise<InternshipApplication[]> => {
    try {
      await dbConnect();
      
      const applications = await ApplicationModel.find({}).sort({ createdAt: -1 });
      
      return applications.map(app => ({
        id: app._id.toString(),
        name: app.name,
        email: app.email,
        phone: app.phone,
        college: app.college,
        course: app.course,
        year: app.year,
        skills: app.skills,
        experience: app.experience,
        portfolio: app.portfolio,
        linkedin: app.linkedin,
        whatsappNumber: app.whatsappNumber || '',
        internshipDuration: app.internshipDuration,
        fromDate: app.fromDate,
        toDate: app.toDate,
        internshipType: app.internshipType,
        resume: app.resume,
        paymentCompleted: app.paymentCompleted,
        paymentStatus: app.paymentStatus,
        submittedAt: app.submittedAt ? new Date(app.submittedAt) : new Date(app.createdAt)
      }));
    } catch (error) {
      console.error('Database getAllApplications error:', error);
      throw error;
    }
  },

  // Get application by ID
  getApplicationById: async (id: string): Promise<InternshipApplication | undefined> => {
    try {
      await dbConnect();
      
      const application = await ApplicationModel.findById(id);
      if (!application) return undefined;
      
      return {
        id: application._id.toString(),
        name: application.name,
        email: application.email,
        phone: application.phone,
        college: application.college,
        course: application.course,
        year: application.year,
        skills: application.skills,
        experience: application.experience,
        portfolio: application.portfolio,
        linkedin: application.linkedin,
        whatsappNumber: application.whatsappNumber || '',
        internshipDuration: application.internshipDuration,
        fromDate: application.fromDate,
        toDate: application.toDate,
        internshipType: application.internshipType,
        resume: application.resume,
        paymentCompleted: application.paymentCompleted,
        paymentStatus: application.paymentStatus,
        submittedAt: application.submittedAt ? new Date(application.submittedAt) : new Date(application.createdAt)
      };
    } catch (error) {
      console.error('Database getApplicationById error:', error);
      throw error;
    }
  },

  // Update application
  updateApplication: async (id: string, updateData: Partial<InternshipApplication>): Promise<InternshipApplication | null> => {
    try {
      await dbConnect();
      
      const updatedApplication = await ApplicationModel.findByIdAndUpdate(id, updateData, { new: true });
      if (!updatedApplication) return null;
      
      return {
        id: updatedApplication._id.toString(),
        name: updatedApplication.name,
        email: updatedApplication.email,
        phone: updatedApplication.phone,
        college: updatedApplication.college,
        course: updatedApplication.course,
        year: updatedApplication.year,
        skills: updatedApplication.skills,
        experience: updatedApplication.experience,
        portfolio: updatedApplication.portfolio,
        linkedin: updatedApplication.linkedin,
        whatsappNumber: updatedApplication.whatsappNumber || '',
        internshipDuration: updatedApplication.internshipDuration,
        fromDate: updatedApplication.fromDate,
        toDate: updatedApplication.toDate,
        internshipType: updatedApplication.internshipType,
        resume: updatedApplication.resume,
        paymentCompleted: updatedApplication.paymentCompleted,
        paymentStatus: updatedApplication.paymentStatus,
        submittedAt: updatedApplication.submittedAt ? new Date(updatedApplication.submittedAt) : new Date(updatedApplication.createdAt)
      };
    } catch (error) {
      console.error('Database updateApplication error:', error);
      throw error;
    }
  },

  // Delete application
  deleteApplication: async (id: string): Promise<boolean> => {
    try {
      await dbConnect();
      
      const result = await ApplicationModel.findByIdAndDelete(id);
      return !!result;
    } catch (error) {
      console.error('Database deleteApplication error:', error);
      throw error;
    }
  }
};