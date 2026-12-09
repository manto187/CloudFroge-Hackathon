const validateReport = (data) => {
  const errors = [];

  if (!data.title || typeof data.title !== 'string' || data.title.trim() === '') {
    errors.push('Title is required and must be a non-empty string');
  }

  if (data.category && typeof data.category !== 'string') {
    errors.push('Category must be a string');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = { validateReport };
