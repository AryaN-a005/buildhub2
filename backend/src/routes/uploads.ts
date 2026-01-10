import { Router } from 'express'
import { upload } from '../middleware/upload'
import { authenticate } from '../middleware/auth'

const router = Router()

router.post('/single', authenticate, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message })
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }
    
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
    return res.json({
      message: 'File uploaded successfully',
      url: fileUrl,
      filename: req.file.filename
    })
  })
})

router.post('/multiple', authenticate, (req, res) => {
  upload.array('files', 10)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message })
    }

    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({ message: 'No files uploaded' })
    }

    const files = req.files as Express.Multer.File[]
    const urls = files.map(file => `${req.protocol}://${req.get('host')}/uploads/${file.filename}`)

    return res.json({
      message: 'Files uploaded successfully',
      urls
    })
  })
})

export default router
