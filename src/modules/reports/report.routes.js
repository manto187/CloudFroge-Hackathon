const express = require('express');
const reportController = require('./report.controller');

const router = express.Router();

router.post('/', reportController.createReport.bind(reportController));
router.get('/', reportController.getReports.bind(reportController));
router.get('/:id', reportController.getReportById.bind(reportController));
router.patch('/:id', reportController.updateReport.bind(reportController));
router.delete('/:id', reportController.deleteReport.bind(reportController));

module.exports = router;
