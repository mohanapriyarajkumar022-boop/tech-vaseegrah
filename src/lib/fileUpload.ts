import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { config } from './config';

export interface FileUploadResult {
  success: boolean;
  filePath?: string;
  fileName?: string;
  error?: string;
  size?: number;
}

/**
 * Uploads a file with validation
 * @param file The file to upload
 * @param uploadPath Custom upload path (optional)
 * @returns File upload result
 */
export async function uploadFile(
  file: File,
  uploadPath?: string
): Promise<FileUploadResult> {
  try {
    // Validate file type
    if (!config.uploads.allowedFileTypes.includes(file.type)) {
      return {
        success: false,
        error: `File type ${file.type} not allowed. Allowed types: ${config.uploads.allowedFileTypes.join(', ')}`
      };
    }

    // Validate file size
    if (file.size > config.uploads.maxFileSize) {
      return {
        success: false,
        error: `File size ${file.size} bytes exceeds maximum allowed size of ${config.uploads.maxFileSize} bytes`
      };
    }

    // Create upload directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), uploadPath || config.uploads.uploadDir);
    await mkdir(uploadDir, { recursive: true });

    // Generate unique filename
    const fileExtension = path.extname(file.name) || '';
    const uniqueFilename = `${randomUUID()}${fileExtension}`;
    const filePath = path.join(uploadDir, uniqueFilename);

    // Convert file to buffer and write to disk
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filePath, buffer);

    // Return relative path for the database
    const relativePath = `/${uploadPath || config.uploads.uploadDir.replace('public/', '')}/${uniqueFilename}`;

    return {
      success: true,
      filePath: relativePath,
      fileName: uniqueFilename,
      size: file.size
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
 * Deletes a file from the filesystem
 * @param filePath The path of the file to delete
 * @returns Deletion result
 */
export async function deleteFile(filePath: string): Promise<boolean> {
  try {
    const absolutePath = path.join(process.cwd(), 'public', filePath);
    await unlink(absolutePath);
    return true;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
}