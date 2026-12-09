const matchingService = require('./matching.service');
const apiResponse = require('../../utils/apiResponse');

class MatchingController {
  async findMatches(req, res, next) {
    try {
      const { reportId } = req.params;
      const matches = await matchingService.findMatches(reportId);
      res.status(200).json(
        apiResponse(true, 200, 'Matches found successfully', matches)
      );
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MatchingController();
