const reportService = require('./report.service');
const { validateReport } = require('./report.validator');
const apiResponse = require('../../utils/apiResponse');

class ReportController {
  async createReport(req, res, next) {
    try {
      const validation = validateReport(req.body);
      if (!validation.isValid) {
        return res.status(400).json(
          apiResponse(false, 400, 'Validation failed', { errors: validation.errors })
        );
      }

      const report = await reportService.createReport(req.body);
      res.status(201).json(
        apiResponse(true, 201, 'Report created successfully', report)
      );
    } catch (error) {
      next(error);
    }
  }

  async getReports(req, res, next) {
    try {
      const reports = await reportService.getReports();
      res.status(200).json(
        apiResponse(true, 200, 'Reports fetched successfully', reports)
      );
    } catch (error) {
      next(error);
    }
  }

  async getReportById(req, res, next) {
    try {
      const report = await reportService.getReportById(req.params.id);
      res.status(200).json(
        apiResponse(true, 200, 'Report fetched successfully', report)
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReportController();
