const ExcelJS = require('exceljs')
const Customer = require('../models/Customer')

// Validate Indian mobile number
const isValidPhone = (phone) => /^[6-9]\d{9}$/.test(String(phone).trim())

// Normalise a raw cell value to string
const cellToString = (val) => {
  if (val === null || val === undefined) return ''
  if (typeof val === 'object' && val.text) return String(val.text).trim()   // rich-text
  return String(val).trim()
}

/**
 * POST /api/customers/import
 * Accepts multipart/form-data with field "file" (.xlsx / .xls / .csv)
 *
 * Expected columns (case-insensitive, any order):
 *   name | phone | status  (status optional, defaults to "active")
 */
const importCustomers = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' })
  }

  try {
    const workbook = new ExcelJS.Workbook()
    const ext = req.file.originalname.split('.').pop().toLowerCase()

    if (ext === 'csv') {
      // ExcelJS can read CSV via a readable stream
      const { Readable } = require('stream')
      const stream = Readable.from(req.file.buffer)
      await workbook.csv.read(stream)
    } else {
      await workbook.xlsx.load(req.file.buffer)
    }

    const worksheet = workbook.worksheets[0]
    if (!worksheet) {
      return res.status(400).json({ success: false, message: 'No worksheet found in the file' })
    }

    // --- Detect header row ---
    const headerRow = worksheet.getRow(1)
    const headers = {}
    headerRow.eachCell((cell, colNumber) => {
      const h = cellToString(cell.value).toLowerCase().replace(/\s+/g, '')
      headers[h] = colNumber
    })

    const nameCol   = headers['name']   || headers['customername'] || headers['customer']
    const phoneCol  = headers['phone']  || headers['mobile']       || headers['phonenumber'] || headers['mobilenumber'] || headers['contact']
    const statusCol = headers['status'] || null

    if (!nameCol || !phoneCol) {
      return res.status(400).json({
        success: false,
        message: 'Required columns not found. File must have "name" and "phone" columns.'
      })
    }

    const results = { inserted: 0, skipped: 0, errors: [] }
    const rowsToProcess = []

    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return // skip header
      const name   = cellToString(row.getCell(nameCol).value)
      const phone  = cellToString(row.getCell(phoneCol).value).replace(/[\s\-().+]/g, '')
      const status = statusCol ? cellToString(row.getCell(statusCol).value).toLowerCase() : 'active'

      if (!name && !phone) return // blank row

      rowsToProcess.push({ rowNumber, name, phone, status })
    })

    if (rowsToProcess.length === 0) {
      return res.status(400).json({ success: false, message: 'No data rows found in the file' })
    }

    // Fetch existing phones in one query
    const allPhones = rowsToProcess.map(r => r.phone)
    const existing  = await Customer.find({ phone: { $in: allPhones } }).select('phone')
    const existingSet = new Set(existing.map(c => c.phone))

    const toInsert = []

    for (const row of rowsToProcess) {
      const { rowNumber, name, phone, status } = row

      if (!name) {
        results.errors.push({ row: rowNumber, phone, reason: 'Name is empty' })
        results.skipped++
        continue
      }
      if (!isValidPhone(phone)) {
        results.errors.push({ row: rowNumber, name, phone, reason: 'Invalid phone number' })
        results.skipped++
        continue
      }
      if (existingSet.has(phone)) {
        results.errors.push({ row: rowNumber, name, phone, reason: 'Phone already exists' })
        results.skipped++
        continue
      }

      const validStatus = ['active', 'inactive'].includes(status) ? status : 'active'
      toInsert.push({ name, phone, status: validStatus })
      existingSet.add(phone) // prevent duplicate within the same file
    }

    if (toInsert.length > 0) {
      await Customer.insertMany(toInsert, { ordered: false })
      results.inserted = toInsert.length
    }

    return res.json({
      success: true,
      message: `Import complete: ${results.inserted} added, ${results.skipped} skipped`,
      data: results
    })
  } catch (err) {
    console.error('Import error:', err)
    return res.status(500).json({ success: false, message: err.message || 'Import failed' })
  }
}

/**
 * GET /api/customers/import/template
 * Returns a downloadable .xlsx template
 */
const downloadTemplate = async (req, res) => {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Jewellery Campaign Manager'

  const ws = workbook.addWorksheet('Customers')

  // Column definitions
  ws.columns = [
    { header: 'name',   key: 'name',   width: 25 },
    { header: 'phone',  key: 'phone',  width: 18 },
    { header: 'status', key: 'status', width: 12 },
  ]

  // Style header row
  const headerRow = ws.getRow(1)
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } }
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF59E0B' } }
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' }
  headerRow.height = 20

  // Add sample rows
  ws.addRow({ name: 'Priya Sharma',  phone: '9876543210', status: 'active' })
  ws.addRow({ name: 'Ravi Kumar',    phone: '8765432109', status: 'active' })
  ws.addRow({ name: 'Meena Patel',   phone: '7654321098', status: 'inactive' })

  // Notes row
  ws.addRow({})
  const noteRow = ws.addRow({ name: '← Fill customer data from row 2 onwards. Status: active or inactive' })
  noteRow.font = { italic: true, color: { argb: 'FF6B7280' } }

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
  res.setHeader('Content-Disposition', 'attachment; filename="customers_template.xlsx"')
  await workbook.xlsx.write(res)
  res.end()
}

module.exports = { importCustomers, downloadTemplate }
