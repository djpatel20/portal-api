import multer from 'multer'

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './public')
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '_' + file.originalname)
  },
})

export const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
}).single('document')

export const validateFileSize = (req, res, next) => {
  if (req.file && req.file.size > 5 * 1024 * 1024) {
    return res
      .status(400)
      .send({ message: 'File size exceeds 5MB limit', status: 400 })
  }
  next()
}
