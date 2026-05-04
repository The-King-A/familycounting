// Error handling middleware
function errorHandler(err, req, res, next) {
    // Log error for debugging
    console.error(`[Error] ${err.message}`);
    console.error(err.stack);

    // Map error types to HTTP status codes
    let statusCode = 500;
    let message = err.message || 'Internal Server Error';

    // Determine status code based on error properties
    if (err.status) {
        statusCode = err.status;
    } else if (err.name === 'ValidationError') {
        statusCode = 400;
    } else if (err.name === 'UnauthorizedError') {
        statusCode = 401;
    } else if (err.name === 'NotFoundError') {
        statusCode = 404;
    } else if (err.name === 'ConflictError') {
        statusCode = 409;
    }

    // Return unified error response format
    res.status(statusCode).json({
        code: statusCode,
        message: message
    });
}

module.exports = errorHandler;
