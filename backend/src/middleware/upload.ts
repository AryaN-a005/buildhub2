import multer from 'multer'
import path from 'path'
import { v2 as cloudinary } from 'cloudinary'

import dotenv from 'dotenv'
dotenv.config()

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const storage = multer.memoryStorage()

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max for any file (enforced more strictly in routes)
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx|txt/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)

    if (extname && mimetype) {
      return cb(null, true)
    }
    cb(new Error('Only images (JPEG, JPG, PNG), PDFs, Word docs, and text files are allowed'))
  },
})

export type UploadType = 'avatar' | 'banner' | 'screenshot' | 'attachment'

export const UPLOAD_LIMITS = {
  avatar: 1 * 1024 * 1024, // 1MB for profile images
  banner: 2 * 1024 * 1024, // 2MB for project banners
  screenshot: 2 * 1024 * 1024, // 2MB for project screenshots
  attachment: 5 * 1024 * 1024, // 5MB for documents
}

export const uploadToCloudinary = (
  buffer: Buffer, 
  filename: string, 
  mimetype: string,
  type: UploadType = 'attachment'
): Promise<{ url: string, publicId: string }> => {
  let folder = 'buildhub/others'
  
  switch (type) {
    case 'avatar':
      folder = 'buildhub/users/avatars'
      break
    case 'banner':
      folder = 'buildhub/projects/banners'
      break
    case 'screenshot':
      folder = 'buildhub/projects/screenshots'
      break
    case 'attachment':
      folder = mimetype.startsWith('image/') ? 'buildhub/projects/media' : 'buildhub/projects/attachments'
      break
  }
  
  // Strip extension from filename and sanitize for public_id
  const nameWithoutExt = filename.includes('.') 
    ? filename.split('.').slice(0, -1).join('.') 
    : filename
  
  const sanitizedName = nameWithoutExt
    .replace(/[^a-z0-9]/gi, '_') // Replace non-alphanumeric with underscore
    .replace(/_+/g, '_')         // Replace multiple underscores with one
    .toLowerCase()

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'auto',
        public_id: `${folder}/${sanitizedName}`,
        overwrite: true,
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', {
            error,
            folder,
            sanitizedName,
            mimetype,
            type
          })
          reject(error)
        } else {
          resolve({
            url: result?.secure_url || '',
            publicId: result?.public_id || ''
          })
        }
      }
    )
    stream.end(buffer)
  })
}

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  if (!publicId) return
  
  try {
    await cloudinary.uploader.destroy(publicId)
  } catch (error) {
    console.error('Cloudinary delete error:', error)
    throw error
  }
}
