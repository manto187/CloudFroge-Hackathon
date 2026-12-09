const reportService = require('./report.service');
const { validateReport, validateReportUpdate, isValidObjectId } = require('./report.validator');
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
      const { type, category, color, brand, page = 1, limit = 10 } = req.query;

      // Validate pagination parameters
      const pageNum = Math.max(1, parseInt(page) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10)); // Max 100 to prevent abuse

      const filters = {};
      if (type) filters.type = type;
      if (category) filters.category = category;
      if (color) filters.color = color;
      if (brand) filters.brand = brand;

      const result = await reportService.getReports(filters, { page: pageNum, limit: limitNum });

      res.status(200).json(
        apiResponse(true, 200, 'Reports fetched successfully', result)
      );
    } catch (error) {
      next(error);
    }
  }

  async getReportById(req, res, next) {
    try {
      const { id } = req.params;

      if (!isValidObjectId(id)) {
        return res.status(400).json(
          apiResponse(false, 400, 'Invalid report ID format')
        );
      }

      const report = await reportService.getReportById(id);
      res.status(200).json(
        apiResponse(true, 200, 'Report fetched successfully', report)
      );
    } catch (error) {
      next(error);
    }
  }

  async updateReport(req, res, next) {
    try {
      const { id } = req.params;

      if (!isValidObjectId(id)) {
        return res.status(400).json(
          apiResponse(false, 400, 'Invalid report ID format')
        );
      }

      if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json(
          apiResponse(false, 400, 'No fields to update')
        );
      }

      const validation = validateReportUpdate(req.body);
      if (!validation.isValid) {
        return res.status(400).json(
          apiResponse(false, 400, 'Validation failed', { errors: validation.errors })
        );
      }

      const report = await reportService.updateReport(id, req.body);
      res.status(200).json(
        apiResponse(true, 200, 'Report updated successfully', report)
      );
    } catch (error) {
      next(error);
    }
  }

  async deleteReport(req, res, next) {
    try {
      const { id } = req.params;

      if (!isValidObjectId(id)) {
        return res.status(400).json(
          apiResponse(false, 400, 'Invalid report ID format')
        );
      }

      await reportService.deleteReport(id);
      res.status(200).json(
        apiResponse(true, 200, 'Report deleted successfully')
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReportController();
