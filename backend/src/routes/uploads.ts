import { Router, Request, Response } from 'express'
import { upload, uploadToCloudinary } from '../middleware/upload'
import { authenticate } from '../middleware/auth'

const router = Router()

router.post('/single', authenticate, (req: Request, res: Response) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'File is too large. Maximum size is 2MB.' })
      }
      return res.status(400).json({ message: err.message })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    // Check if it's an image and if it's over 2MB
    if (req.file.mimetype.startsWith('image/') && req.file.size > 2 * 1024 * 1024) {
      return res.status(400).json({ message: 'Image is too large. Maximum size for images is 2MB.' })
    }
    
    try {
      const filename = `${Date.now()}-${req.file.originalname}`
      const result = await uploadToCloudinary(req.file.buffer, filename, req.file.mimetype)
      
      return res.json({
        message: 'File uploaded successfully',
        ...result,
        filename: req.file.originalname
      })
    } catch (uploadErr) {
      console.error('Cloudinary upload error:', uploadErr)
      return res.status(500).json({ message: 'Failed to upload file to cloud storage' })
    }
  })
})

router.post('/multiple', authenticate, (req: Request, res: Response) => {
  upload.array('files', 4)(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ message: 'One or more files are too large. Maximum size is 2MB.' })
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

    // Check if any file is an image and if it's over 2MB
    for (const file of files) {
      if (file.mimetype.startsWith('image/') && file.size > 2 * 1024 * 1024) {
        return res.status(400).json({ 
          message: `Image "${file.originalname}" is too large. Maximum size for images is 2MB.` 
        })
      }
    }
    
    try {
      const uploadPromises = files.map(file =>
        uploadToCloudinary(file.buffer, `${Date.now()}-${file.originalname}`, file.mimetype)
      )
      const results = await Promise.all(uploadPromises)

      return res.json({
        message: 'Files uploaded successfully',
        files: results
      })
    } catch (uploadErr) {
      console.error('Cloudinary upload error:', uploadErr)
      return res.status(500).json({ message: 'Failed to upload files to cloud storage' })
    }
  })
})

export default router
