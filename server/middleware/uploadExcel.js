const multer = require('multer')
const path = require('path')

const storage = multer.memoryStorage() // keep in memory — parse directly, no disk file

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase()
  const allowed = ['.xlsx', '.xls', '.csv']
  if (allowed.includes(ext)) {
    cb(null, true)
  } else {
    cb(new Error('Only Excel (.xlsx, .xls) and CSV (.csv) files are allowed'))
  }
}

const uploadExcel = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5 MB
})

module.exports = uploadExcel
