import multer from 'multer';
import path from 'path';

interface UploadOptions {
  maxSizeInMB?: number;
  allowedExtensions?: string[];
}


export const createSingleUpload = (fieldName: string, options: UploadOptions = {}) => {
  const { 
    maxSizeInMB = 5, 
    allowedExtensions = ['.pdf', '.docx', '.doc', '.png', '.jpg', '.jpeg'] 
  } = options;


  const storage = multer.memoryStorage();

  const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed formats: ${allowedExtensions.join(', ')}`));
    }
  };

  
  const uploadInstance = multer({
    storage,
    fileFilter,
    limits: { fileSize: maxSizeInMB * 1024 * 1024 }
  });


  return uploadInstance.single(fieldName);
};