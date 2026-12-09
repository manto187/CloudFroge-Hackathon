const Report = require('./report.model');

class ReportService {
  async createReport(data) {
    try {
      const report = new Report(data);
      await report.save();
      return report;
    } catch (error) {
      throw {
        status: 400,
        message: 'Error creating report: ' + error.message,
      };
    }
  }

  async getReports() {
    try {
      const reports = await Report.find();
      return reports;
    } catch (error) {
      throw {
        status: 500,
        message: 'Error fetching reports: ' + error.message,
      };
    }
  }

  async getReportById(id) {
    try {
      const report = await Report.findById(id);
      if (!report) {
        throw {
          status: 404,
          message: 'Report not found',
        };
      }
      return report;
    } catch (error) {
      throw {
        status: error.status || 500,
        message: error.message,
      };
    }
  }
}

module.exports = new ReportService();
