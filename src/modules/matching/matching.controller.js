const matchingService = require('./matching.service');
const { isValidObjectId } = require('../reports/report.validator');
const apiResponse = require('../../utils/apiResponse');

class MatchingController {
  async findMatches(req, res, next) {
    try {
      const { reportId } = req.params;
      const { minScore = 0 } = req.query;

      if (!isValidObjectId(reportId)) {
        return res.status(400).json(
          apiResponse(false, 400, 'Invalid report ID format')
        );
      }

      const minScoreNum = Math.min(100, Math.max(0, parseInt(minScore) || 0));

      const result = await matchingService.findMatches(reportId, minScoreNum);
      res.status(200).json(
        apiResponse(true, 200, 'Matches found successfully', result)
      );
    } catch (error) {
      next(error);
    }
  }

  async recordDecision(req, res, next) {
    try {
      const { reportId: lostReportId, foundReportId } = req.params;
      const { decision } = req.body;

      if (!isValidObjectId(lostReportId)) {
        return res.status(400).json(
          apiResponse(false, 400, 'Invalid LOST report ID format')
        );
      }

      if (!isValidObjectId(foundReportId)) {
        return res.status(400).json(
          apiResponse(false, 400, 'Invalid FOUND report ID format')
        );
      }

      if (!decision) {
        return res.status(400).json(
          apiResponse(false, 400, 'Decision is required')
        );
      }

      const result = await matchingService.recordDecision(
        lostReportId,
        foundReportId,
        decision
      );

      res.status(200).json(
        apiResponse(true, 200, 'Decision recorded successfully', result)
      );
    } catch (error) {
      next(error);
    }
  }

  async getDecisionStatus(req, res, next) {
    try {
      const { reportId: lostReportId, foundReportId } = req.params;

      if (!isValidObjectId(lostReportId)) {
        return res.status(400).json(
          apiResponse(false, 400, 'Invalid LOST report ID format')
        );
      }

      if (!isValidObjectId(foundReportId)) {
        return res.status(400).json(
          apiResponse(false, 400, 'Invalid FOUND report ID format')
        );
      }

      const result = await matchingService.getDecisionStatus(
        lostReportId,
        foundReportId
      );

      res.status(200).json(
        apiResponse(true, 200, 'Decision status retrieved', result)
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MatchingController();
