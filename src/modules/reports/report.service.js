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
        message: `Error creating report: ${error.message}`,
      };
    }
  }

  async getReports(filters = {}, pagination = {}) {
    try {
      const { page = 1, limit = 10 } = pagination;
      const skip = (page - 1) * limit;

      // Build query object from filters
      const query = {};

      if (filters.type) {
        query.type = filters.type;
      }

      if (filters.category) {
        query.category = filters.category;
      }

      if (filters.color) {
        query.color = filters.color;
      }

      if (filters.brand) {
        query.brand = filters.brand;
      }

      // Execute query with pagination
      const reports = await Report.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit));

      // Get total count for pagination metadata
      const total = await Report.countDocuments(query);

      return {
        data: reports,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw {
        status: 500,
        message: `Error fetching reports: ${error.message}`,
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
      if (error.status) {
        throw error;
      }
      throw {
        status: 500,
        message: `Error fetching report: ${error.message}`,
      };
    }
  }

  async updateReport(id, data) {
    try {
      const report = await Report.findById(id);
      if (!report) {
        throw {
          status: 404,
          message: 'Report not found',
        };
      }

      // Update only allowed fields
      const allowedFields = ['type', 'title', 'description', 'category', 'color', 'brand', 'keywords', 'occurredAt', 'imageUrl'];
      for (const field of allowedFields) {
        if (field in data) {
          report[field] = data[field];
        }
      }

      await report.save();
      return report;
    } catch (error) {
      if (error.status) {
        throw error;
      }
      throw {
        status: 400,
        message: `Error updating report: ${error.message}`,
      };
    }
  }

  async deleteReport(id) {
    try {
      const report = await Report.findByIdAndDelete(id);
      if (!report) {
        throw {
          status: 404,
          message: 'Report not found',
        };
      }
      return report;
    } catch (error) {
      if (error.status) {
        throw error;
      }
      throw {
        status: 500,
        message: `Error deleting report: ${error.message}`,
      };
    }
  }
}

module.exports = new ReportService();
