const express = require('express');
const router = express.Router();
const authService = require('../services/authService');
const recordService = require('../services/recordService');
const statisticsService = require('../services/statisticsService');

// POST /api/login - User login/registration
router.post('/login', async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const result = await authService.login(username, password);
        res.status(200).json({
            code: 200,
            message: 'success',
            data: result
        });
    } catch (error) {
        next(error);
    }
});

// POST /api/register - User registration
router.post('/register', async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const result = await authService.register(username, password);
        res.status(200).json({
            code: 200,
            message: 'success',
            data: result
        });
    } catch (error) {
        next(error);
    }
});

// POST /api/records - Create a new record
router.post('/records', async (req, res, next) => {
    try {
        const result = await recordService.createRecord(req.body);
        res.status(200).json({
            code: 200,
            message: 'success',
            data: result
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/records - Get records by userId
router.get('/records', async (req, res, next) => {
    try {
        const { userId } = req.query;
        const records = await recordService.getRecords(userId);
        res.status(200).json({
            code: 200,
            message: 'success',
            data: records
        });
    } catch (error) {
        next(error);
    }
});

// DELETE /api/records/:id - Delete a record
router.delete('/records/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const result = await recordService.deleteRecord(id);
        res.status(200).json({
            code: 200,
            message: result.message,
            data: null
        });
    } catch (error) {
        next(error);
    }
});

// GET /api/statistics - Get monthly statistics
router.get('/statistics', async (req, res, next) => {
    try {
        const { userId, month } = req.query;
        const statistics = await statisticsService.getMonthlyStatistics(userId, month);
        res.status(200).json({
            code: 200,
            message: 'success',
            data: statistics
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
