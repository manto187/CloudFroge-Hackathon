const apiResponse = (success, status, message, data = null) => {
  return {
    success,
    status,
    message,
    ...(data && { data }),
  };
};

module.exports = apiResponse;
