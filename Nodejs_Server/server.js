const express = require('express');
const DataStore = require('./db');
const apiRoutes = require('./routes/api');
const errorHandler = require('./utils/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware - Parse JSON request bodies
app.use(express.json());

// Register routes - Mount /api path
app.use('/api', apiRoutes);

// Global error handling middleware
app.use(errorHandler);

// Server startup logic
async function startServer() {
    try {
        // Initialize data file on startup
        await DataStore.initializeDataFile();
        console.log('Data file initialized');

        // Listen on port 3000
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();
