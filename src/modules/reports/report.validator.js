const mongoose = require('mongoose');

const validateReport = (data) => {
  const errors = [];

  // Type validation
  if (!data.type || typeof data.type !== 'string') {
    errors.push('Type is required and must be a string');
  } else if (!['LOST', 'FOUND'].includes(data.type)) {
    errors.push('Type must be either LOST or FOUND');
  }

  // Title validation
  if (!data.title || typeof data.title !== 'string' || data.title.trim() === '') {
    errors.push('Title is required and must be a non-empty string');
  }

  // Description validation
  if (!data.description || typeof data.description !== 'string' || data.description.trim() === '') {
    errors.push('Description is required and must be a non-empty string');
  }

  // Category validation
  if (!data.category || typeof data.category !== 'string' || data.category.trim() === '') {
    errors.push('Category is required and must be a non-empty string');
  }

  // occurredAt validation
  if (!data.occurredAt) {
    errors.push('occurredAt is required');
  } else {
    const date = new Date(data.occurredAt);
    if (isNaN(date.getTime())) {
      errors.push('occurredAt must be a valid date');
    }
  }

  // Color validation (optional)
  if (data.color !== undefined && (typeof data.color !== 'string' || data.color.trim() === '')) {
    errors.push('Color must be a non-empty string if provided');
  }

  // Brand validation (optional)
  if (data.brand !== undefined && (typeof data.brand !== 'string' || data.brand.trim() === '')) {
    errors.push('Brand must be a non-empty string if provided');
  }

  // Keywords validation (optional)
  if (data.keywords !== undefined) {
    if (!Array.isArray(data.keywords)) {
      errors.push('Keywords must be an array');
    } else {
      const invalidKeywords = data.keywords.filter(k => typeof k !== 'string' || k.trim() === '');
      if (invalidKeywords.length > 0) {
        errors.push('All keywords must be non-empty strings');
      }
    }
  }

  // ImageUrl validation (optional)
  if (data.imageUrl !== undefined && (typeof data.imageUrl !== 'string' || data.imageUrl.trim() === '')) {
    errors.push('ImageUrl must be a non-empty string if provided');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

const validateReportUpdate = (data) => {
  const errors = [];
  const immutableFields = ['_id', 'createdAt', 'updatedAt'];
  const allowedFields = ['type', 'title', 'description', 'category', 'color', 'brand', 'keywords', 'occurredAt', 'imageUrl'];

  // Check for immutable fields
  for (const field of immutableFields) {
    if (field in data) {
      errors.push(`Field ${field} cannot be updated`);
    }
  }

  // Validate each provided field
  if (data.type !== undefined) {
    if (typeof data.type !== 'string' || !['LOST', 'FOUND'].includes(data.type)) {
      errors.push('Type must be either LOST or FOUND');
    }
  }

  if (data.title !== undefined) {
    if (typeof data.title !== 'string' || data.title.trim() === '') {
      errors.push('Title must be a non-empty string');
    }
  }

  if (data.description !== undefined) {
    if (typeof data.description !== 'string' || data.description.trim() === '') {
      errors.push('Description must be a non-empty string');
    }
  }

  if (data.category !== undefined) {
    if (typeof data.category !== 'string' || data.category.trim() === '') {
      errors.push('Category must be a non-empty string');
    }
  }

  if (data.color !== undefined && data.color !== null) {
    if (typeof data.color !== 'string' || data.color.trim() === '') {
      errors.push('Color must be a non-empty string or null');
    }
  }

  if (data.brand !== undefined && data.brand !== null) {
    if (typeof data.brand !== 'string' || data.brand.trim() === '') {
      errors.push('Brand must be a non-empty string or null');
    }
  }

  if (data.keywords !== undefined) {
    if (!Array.isArray(data.keywords)) {
      errors.push('Keywords must be an array');
    } else {
      const invalidKeywords = data.keywords.filter(k => typeof k !== 'string' || k.trim() === '');
      if (invalidKeywords.length > 0) {
        errors.push('All keywords must be non-empty strings');
      }
    }
  }

  if (data.occurredAt !== undefined) {
    const date = new Date(data.occurredAt);
    if (isNaN(date.getTime())) {
      errors.push('occurredAt must be a valid date');
    }
  }

  if (data.imageUrl !== undefined && data.imageUrl !== null) {
    if (typeof data.imageUrl !== 'string' || data.imageUrl.trim() === '') {
      errors.push('ImageUrl must be a non-empty string or null');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

module.exports = { validateReport, validateReportUpdate, isValidObjectId };
