const express = require('express');
const matchingController = require('./matching.controller');

const router = express.Router();

router.get('/:reportId', matchingController.findMatches.bind(matchingController));

module.exports = router;
