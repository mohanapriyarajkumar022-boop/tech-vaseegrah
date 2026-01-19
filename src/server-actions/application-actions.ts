'use server';

import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { config } from '@/lib/config';

export interface FileUploadResult {
  success: boolean;
  filePath?: string;
  fileName?: string;
  error?: string;
  size?: number;
}

/**
 * Server action to upload a file with validation
 * @param file The file to upload (as ArrayBuffer or similar)
 * @param fileName The original file name
 * @param uploadPath Custom upload path (optional)
 * @returns File upload result
 */
export async function uploadFileServer(
  file: ArrayBuffer,
  fileName: string,
  fileType: string,
  uploadPath?: string
): Promise<FileUploadResult> {
  try {
    // Validate file type
    if (!config.uploads.allowedFileTypes.includes(fileType)) {
      return {
        success: false,
        error: `File type ${fileType} not allowed. Allowed types: ${config.uploads.allowedFileTypes.join(', ')}`
      };
    }

    // Validate file size
    const fileSize = file.byteLength;
    if (fileSize > config.uploads.maxFileSize) {
      return {
        success: false,
        error: `File size ${fileSize} bytes exceeds maximum allowed size of ${config.uploads.maxFileSize} bytes`
      };
    }

    // Create upload directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), uploadPath || config.uploads.uploadDir);
    await mkdir(uploadDir, { recursive: true });

    // Generate unique filename
    const fileExtension = path.extname(fileName) || '';
    const uniqueFilename = `${randomUUID()}${fileExtension}`;
    const filePath = path.join(uploadDir, uniqueFilename);

    // Write buffer to disk
    await writeFile(filePath, Buffer.from(file));

    // Return relative path for the database
    const relativePath = `/${uploadPath || config.uploads.uploadDir.replace('public/', '')}/${uniqueFilename}`;

    return {
      success: true,
      filePath: relativePath,
      fileName: uniqueFilename,
      size: fileSize
    };
  } catch (error) {
    console.error('Error uploading file:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred during file upload'
    };
  }
}

/**
 * Server action to save internship application to database
 */
export async function saveInternshipApplication(applicationData: any) {
  // This would connect to a real database in production
  // For now, we'll use the in-memory database
  const { db } = await import('@/lib/database');
  
  try {
    // Ensure payment status is set correctly based on paymentCompleted flag
    const applicationWithStatus = {
      ...applicationData,
      whatsappNumber: applicationData.whatsappNumber || '',
      paymentStatus: applicationData.paymentCompleted ? 'Paid' : 'Pending'
    };
    
    const result = await db.createApplication(applicationWithStatus);
    return {
      success: true,
      applicationId: result.id
    };
  } catch (error) {
    console.error('Error saving application:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save application'
    };
  }
}