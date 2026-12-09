const express = require('express');
const matchingController = require('./matching.controller');

const router = express.Router();

router.get('/:reportId', matchingController.findMatches.bind(matchingController));
router.post('/:reportId/matches/:foundReportId/decision', matchingController.recordDecision.bind(matchingController));
router.get('/:reportId/matches/:foundReportId/decision', matchingController.getDecisionStatus.bind(matchingController));

module.exports = router;
