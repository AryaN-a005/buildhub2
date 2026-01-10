import { Router, Request, Response } from 'express'
import { upload, uploadToCloudinary } from '../middleware/upload'
import { authenticate } from '../middleware/auth'

const router = Router()

router.post('/single', authenticate, (req: Request, res: Response) => {
  upload.single('file')(req, res, async () => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }
    
    try {
      const filename = `${Date.now()}-${req.file.originalname}`
      const url = await uploadToCloudinary(req.file.buffer, filename)
      
      return res.json({
        message: 'File uploaded successfully',
        url,
        filename: req.file.originalname
      })
    } catch (uploadErr) {
      console.error('Cloudinary upload error:', uploadErr)
      return res.status(500).json({ message: 'Failed to upload file to cloud storage' })
    }
  })
})

router.post('/multiple', authenticate, (req: Request, res: Response) => {
  upload.array('files', 10)(req, res, async () => {
    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({ message: 'No files uploaded' })
    }

    const files = req.files as Express.Multer.File[]
    
    try {
      const uploadPromises = files.map(file =>
        uploadToCloudinary(file.buffer, `${Date.now()}-${file.originalname}`)
      )
      const urls = await Promise.all(uploadPromises)

      return res.json({
        message: 'Files uploaded successfully',
        urls
      })
    } catch (uploadErr) {
      console.error('Cloudinary upload error:', uploadErr)
      return res.status(500).json({ message: 'Failed to upload files to cloud storage' })
    }
  })
})

export default router
