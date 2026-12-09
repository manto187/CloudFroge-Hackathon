const Report = require('../reports/report.model');
const MatchDecision = require('./matching.model');

class MatchingService {
  // Scoring weights - configurable
  getWeights() {
    return {
      category: 25,
      title: 20,
      description: 15,
      color: 15,
      brand: 15,
      keywords: 10,
    };
  }

  normalizeText(text) {
    if (!text || typeof text !== 'string') return '';
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, '')
      .replace(/\s+/g, ' ');
  }

  calculateSimilarity(str1, str2) {
    const s1 = this.normalizeText(str1);
    const s2 = this.normalizeText(str2);

    if (!s1 || !s2) return 0;
    if (s1 === s2) return 100;

    const words1 = s1.split(' ');
    const words2 = s2.split(' ');

    let matches = 0;
    for (const word of words1) {
      if (words2.includes(word)) {
        matches++;
      }
    }

    const totalWords = Math.max(words1.length, words2.length);
    return (matches / totalWords) * 100;
  }

  scoreCategory(lost, found) {
    const similarity = this.calculateSimilarity(lost.category, found.category);
    return similarity === 100 ? 100 : similarity * 0.8;
  }

  scoreTitle(lost, found) {
    return this.calculateSimilarity(lost.title, found.title);
  }

  scoreDescription(lost, found) {
    return this.calculateSimilarity(lost.description, found.description);
  }

  scoreColor(lost, found) {
    if (!lost.color || !found.color) return 0;
    return this.calculateSimilarity(lost.color, found.color);
  }

  scoreBrand(lost, found) {
    if (!lost.brand || !found.brand) return 0;
    return this.calculateSimilarity(lost.brand, found.brand);
  }

  scoreKeywords(lost, found) {
    const lostKeywords = (lost.keywords || []).map(k => this.normalizeText(k));
    const foundKeywords = (found.keywords || []).map(k => this.normalizeText(k));

    if (lostKeywords.length === 0 || foundKeywords.length === 0) return 0;

    let matches = 0;
    for (const keyword of lostKeywords) {
      if (foundKeywords.includes(keyword)) {
        matches++;
      }
    }

    const totalKeywords = Math.max(lostKeywords.length, foundKeywords.length);
    return (matches / totalKeywords) * 100;
  }

  calculateMatchScore(lostReport, foundReport) {
    const weights = this.getWeights();
    const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

    const scores = {
      category: this.scoreCategory(lostReport, foundReport),
      title: this.scoreTitle(lostReport, foundReport),
      description: this.scoreDescription(lostReport, foundReport),
      color: this.scoreColor(lostReport, foundReport),
      brand: this.scoreBrand(lostReport, foundReport),
      keywords: this.scoreKeywords(lostReport, foundReport),
    };

    const weightedScore =
      (scores.category * weights.category +
        scores.title * weights.title +
        scores.description * weights.description +
        scores.color * weights.color +
        scores.brand * weights.brand +
        scores.keywords * weights.keywords) /
      totalWeight;

    return {
      score: Math.round(weightedScore),
      breakdown: scores,
    };
  }

  classifyScore(score) {
    if (score >= 70) return 'HIGH';
    if (score >= 40) return 'POSSIBLE';
    return 'LOW';
  }

  async findMatches(reportId, minScore = 0) {
    try {
      // Validate report ID format
      if (!reportId || reportId.length !== 24) {
        throw {
          status: 400,
          message: 'Invalid report ID format',
        };
      }

      // Fetch the report
      const report = await Report.findById(reportId);
      if (!report) {
        throw {
          status: 404,
          message: 'Report not found',
        };
      }

      // Determine which type to search for
      const oppositeType = report.type === 'LOST' ? 'FOUND' : 'LOST';

      // Fetch candidate reports (opposite type)
      const candidates = await Report.find({
        type: oppositeType,
        _id: { $ne: reportId }, // Exclude self
      });

      // Calculate scores for all candidates
      const matches = candidates
        .map(candidate => {
          const result = this.calculateMatchScore(report, candidate);
          return {
            reportId: candidate._id,
            score: result.score,
            classification: this.classifyScore(result.score),
            breakdown: result.breakdown,
            report: {
              type: candidate.type,
              title: candidate.title,
              description: candidate.description,
              category: candidate.category,
              color: candidate.color,
              brand: candidate.brand,
              keywords: candidate.keywords,
              occurredAt: candidate.occurredAt,
              createdAt: candidate.createdAt,
            },
          };
        })
        .filter(match => match.score >= minScore)
        .sort((a, b) => b.score - a.score);

      return {
        searchReport: {
          id: report._id,
          type: report.type,
          title: report.title,
          category: report.category,
        },
        matches: matches,
        totalMatches: matches.length,
      };
    } catch (error) {
      if (error.status) {
        throw error;
      }
      throw {
        status: 500,
        message: `Error finding matches: ${error.message}`,
      };
    }
  }

  async recordDecision(lostReportId, foundReportId, decision) {
    try {
      // Validate decision value
      if (!['accepted', 'rejected'].includes(decision)) {
        throw {
          status: 400,
          message: 'Decision must be either accepted or rejected',
        };
      }

      // Validate report IDs
      if (lostReportId === foundReportId) {
        throw {
          status: 400,
          message: 'Cannot match a report with itself',
        };
      }

      // Verify both reports exist
      const [lostReport, foundReport] = await Promise.all([
        Report.findById(lostReportId),
        Report.findById(foundReportId),
      ]);

      if (!lostReport || !foundReport) {
        throw {
          status: 404,
          message: 'One or both reports not found',
        };
      }

      // Verify types are different
      if (lostReport.type === foundReport.type) {
        throw {
          status: 400,
          message: 'Cannot match reports of the same type',
        };
      }

      // Normalize IDs so LOST is always first
      const [id1, id2] =
        lostReport.type === 'LOST'
          ? [lostReportId, foundReportId]
          : [foundReportId, lostReportId];

      // Check if decision already exists
      let matchDecision = await MatchDecision.findOne({
        lostReportId: id1,
        foundReportId: id2,
      });

      if (matchDecision && matchDecision.decision !== 'pending') {
        throw {
          status: 409,
          message: `Decision already ${matchDecision.decision} for this match`,
        };
      }

      if (!matchDecision) {
        // Calculate score if creating new decision
        // Determine which report is LOST and which is FOUND
        const lostReportForScore = lostReport.type === 'LOST' ? lostReport : foundReport;
        const foundReportForScore = lostReport.type === 'LOST' ? foundReport : lostReport;
        const result = this.calculateMatchScore(lostReportForScore, foundReportForScore);

        matchDecision = new MatchDecision({
          lostReportId: id1,
          foundReportId: id2,
          score: result.score,
          decision: decision,
          decisionMadeAt: new Date(),
        });
      } else {
        matchDecision.decision = decision;
        matchDecision.decisionMadeAt = new Date();
      }

      await matchDecision.save();

      return {
        decision: matchDecision.decision,
        score: matchDecision.score,
        decisionMadeAt: matchDecision.decisionMadeAt,
      };
    } catch (error) {
      if (error.status) {
        throw error;
      }
      throw {
        status: 500,
        message: `Error recording decision: ${error.message}`,
      };
    }
  }

  async getDecisionStatus(lostReportId, foundReportId) {
    try {
      // Normalize IDs so LOST is always first
      const lostReport = await Report.findById(lostReportId);
      const foundReport = await Report.findById(foundReportId);

      if (!lostReport || !foundReport) {
        throw {
          status: 404,
          message: 'One or both reports not found',
        };
      }

      const [id1, id2] =
        lostReport.type === 'LOST'
          ? [lostReportId, foundReportId]
          : [foundReportId, lostReportId];

      const decision = await MatchDecision.findOne({
        lostReportId: id1,
        foundReportId: id2,
      });

      if (!decision) {
        return {
          status: 'no_decision',
          message: 'No decision recorded for this match',
        };
      }

      return {
        status: decision.decision,
        score: decision.score,
        decisionMadeAt: decision.decisionMadeAt,
        createdAt: decision.createdAt,
      };
    } catch (error) {
      if (error.status) {
        throw error;
      }
      throw {
        status: 500,
        message: `Error fetching decision status: ${error.message}`,
      };
    }
  }
}

module.exports = new MatchingService();
