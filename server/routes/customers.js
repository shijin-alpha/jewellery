const express = require('express')
const router = express.Router()
const { getCustomers, createCustomer, updateCustomer, deleteCustomer } = require('../controllers/customerController')
const { importCustomers, downloadTemplate } = require('../controllers/importController')
const { protect } = require('../middleware/auth')
const uploadExcel = require('../middleware/uploadExcel')

router.use(protect)

router.get('/',                       getCustomers)
router.post('/',                      createCustomer)
router.get('/import/template',        downloadTemplate)
router.post('/import', uploadExcel.single('file'), importCustomers)
router.put('/:id',                    updateCustomer)
router.delete('/:id',                 deleteCustomer)

module.exports = router
