import { Router, Request, Response } from 'express'
import { upload, uploadToCloudinary, UPLOAD_LIMITS, UploadType } from '../middleware/upload'
import { authenticate } from '../middleware/auth'

const router = Router()

router.post('/single', authenticate, (req: Request, res: Response) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File is too large. Maximum size is 5MB.' })
      }
      return res.status(400).json({ message: err.message })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    const type = (req.query.type as UploadType) || 'avatar'
    const limit = UPLOAD_LIMITS[type] || UPLOAD_LIMITS.avatar

    if (req.file.size > limit) {
      const sizeStr = limit >= 1024 * 1024 ? `${limit / (1024 * 1024)}MB` : `${limit / 1024}KB`
      return res.status(400).json({ 
        message: `File is too large for type "${type}". Maximum size is ${sizeStr}.` 
      })
    }
    
    try {
      const filename = `${Date.now()}-${req.file.originalname}`
      const result = await uploadToCloudinary(req.file.buffer, filename, req.file.mimetype, type)
      
      return res.json({
        message: 'File uploaded successfully',
        ...result,
        filename: req.file.originalname
      })
    } catch (uploadErr: any) {
      console.error('Cloudinary upload error:', uploadErr)
      const message = uploadErr?.message || 'Failed to upload file to cloud storage'
      return res.status(500).json({ message })
    }
  })
})

router.post('/multiple', authenticate, (req: Request, res: Response) => {
  upload.array('files', 4)(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'One or more files are too large. Maximum size is 5MB.' })
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({ message: 'Too many files. Maximum is 4.' })
      }
      return res.status(400).json({ message: err.message })
    }

    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({ message: 'No files uploaded' })
    }

    const files = req.files as Express.Multer.File[]
    const type = (req.query.type as UploadType) || 'attachment'
    const limit = UPLOAD_LIMITS[type] || UPLOAD_LIMITS.attachment

    // Check if any file is over the limit
    for (const file of files) {
      if (file.size > limit) {
        const sizeStr = limit >= 1024 * 1024 ? `${limit / (1024 * 1024)}MB` : `${limit / 1024}KB`
        return res.status(400).json({ 
          message: `File "${file.originalname}" is too large for type "${type}". Maximum size is ${sizeStr}.` 
        })
      }
    }
    
    try {
      const uploadPromises = files.map(file =>
        uploadToCloudinary(file.buffer, `${Date.now()}-${file.originalname}`, file.mimetype, type)
      )
      const results = await Promise.all(uploadPromises)

      return res.json({
        message: 'Files uploaded successfully',
        files: results
      })
    } catch (uploadErr: any) {
      console.error('Cloudinary upload error:', uploadErr)
      const message = uploadErr?.message || 'Failed to upload files to cloud storage'
      return res.status(500).json({ message })
    }
  })
})

export default router
