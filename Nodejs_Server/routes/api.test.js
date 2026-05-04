const express = require('express');
const request = require('supertest');
const apiRouter = require('./api');
const authService = require('../services/authService');
const recordService = require('../services/recordService');
const statisticsService = require('../services/statisticsService');

jest.mock('../services/authService');
jest.mock('../services/recordService');
jest.mock('../services/statisticsService');

const app = express();
app.use(express.json());
app.use('/api', apiRouter);

app.use((err, req, res, next) => {
    res.status(err.status || 500).json({
        code: err.status || 500,
        message: err.message || 'Internal Server Error'
    });
});

describe('API Routes', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('POST /api/login', () => {
        it('should return success response with userId on successful login', async () => {
            authService.login.mockResolvedValue({ userId: 'user_123' });

            const response = await request(app)
                .post('/api/login')
                .send({ username: 'testuser', password: 'password123' });

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                code: 200,
                message: 'success',
                data: { userId: 'user_123' }
            });
            expect(authService.login).toHaveBeenCalledWith('testuser', 'password123');
        });

        it('should return error response on login failure', async () => {
            const error = new Error('Invalid username or password');
            error.status = 401;
            authService.login.mockRejectedValue(error);

            const response = await request(app)
                .post('/api/login')
                .send({ username: 'testuser', password: 'wrongpassword' });

            expect(response.status).toBe(401);
            expect(response.body.code).toBe(401);
            expect(response.body.message).toBe('Invalid username or password');
        });
    });

    describe('POST /api/register', () => {
        it('should return success response with userId on successful registration', async () => {
            authService.register.mockResolvedValue({ userId: 'user_456' });

            const response = await request(app)
                .post('/api/register')
                .send({ username: 'newuser', password: 'password123' });

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                code: 200,
                message: 'success',
                data: { userId: 'user_456' }
            });
            expect(authService.register).toHaveBeenCalledWith('newuser', 'password123');
        });

        it('should return error response when username already exists', async () => {
            const error = new Error('Username already exists');
            error.status = 409;
            authService.register.mockRejectedValue(error);

            const response = await request(app)
                .post('/api/register')
                .send({ username: 'existinguser', password: 'password123' });

            expect(response.status).toBe(409);
            expect(response.body.code).toBe(409);
            expect(response.body.message).toBe('Username already exists');
        });

        it('should return error response when username or password is missing', async () => {
            const error = new Error('Username and password are required');
            error.status = 400;
            authService.register.mockRejectedValue(error);

            const response = await request(app)
                .post('/api/register')
                .send({ username: 'newuser' });

            expect(response.status).toBe(400);
            expect(response.body.code).toBe(400);
            expect(response.body.message).toBe('Username and password are required');
        });
    });

    describe('POST /api/records', () => {
        it('should create a record and return success response', async () => {
            recordService.createRecord.mockResolvedValue({ id: 'record_123' });

            const recordData = {
                userId: 'user_123',
                type: 'expense',
                category: '餐饮',
                amount: 50,
                date: '2025-01-15',
                remark: '午餐'
            };

            const response = await request(app)
                .post('/api/records')
                .send(recordData);

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                code: 200,
                message: 'success',
                data: { id: 'record_123' }
            });
            expect(recordService.createRecord).toHaveBeenCalledWith(recordData);
        });

        it('should return error response on validation failure', async () => {
            const error = new Error('userId, type, category, amount, and date are required');
            error.status = 400;
            recordService.createRecord.mockRejectedValue(error);

            const response = await request(app)
                .post('/api/records')
                .send({ userId: 'user_123' });

            expect(response.status).toBe(400);
            expect(response.body.code).toBe(400);
        });
    });

    describe('GET /api/records', () => {
        it('should return records for a given userId', async () => {
            const mockRecords = [
                { id: 'r1', userId: 'user_123', type: 'expense', category: '餐饮', amount: 50, date: '2025-01-15' },
                { id: 'r2', userId: 'user_123', type: 'income', category: '工资', amount: 5000, date: '2025-01-10' }
            ];
            recordService.getRecords.mockResolvedValue(mockRecords);

            const response = await request(app)
                .get('/api/records')
                .query({ userId: 'user_123' });

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                code: 200,
                message: 'success',
                data: mockRecords
            });
            expect(recordService.getRecords).toHaveBeenCalledWith('user_123');
        });

        it('should return empty array when no records exist', async () => {
            recordService.getRecords.mockResolvedValue([]);

            const response = await request(app)
                .get('/api/records')
                .query({ userId: 'user_123' });

            expect(response.status).toBe(200);
            expect(response.body.data).toEqual([]);
        });
    });

    describe('DELETE /api/records/:id', () => {
        it('should delete a record and return success response', async () => {
            recordService.deleteRecord.mockResolvedValue({ message: 'Record deleted successfully' });

            const response = await request(app)
                .delete('/api/records/record_123');

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                code: 200,
                message: 'Record deleted successfully',
                data: null
            });
            expect(recordService.deleteRecord).toHaveBeenCalledWith('record_123');
        });

        it('should return error response when record not found', async () => {
            const error = new Error('Record not found');
            error.status = 404;
            recordService.deleteRecord.mockRejectedValue(error);

            const response = await request(app)
                .delete('/api/records/nonexistent');

            expect(response.status).toBe(404);
            expect(response.body.code).toBe(404);
            expect(response.body.message).toBe('Record not found');
        });
    });

    describe('GET /api/statistics', () => {
        it('should return monthly statistics', async () => {
            const mockStats = {
                totalIncome: 5000,
                totalExpense: 300,
                categoryBreakdown: { '餐饮': 66.67, '交通': 33.33 }
            };
            statisticsService.getMonthlyStatistics.mockResolvedValue(mockStats);

            const response = await request(app)
                .get('/api/statistics')
                .query({ userId: 'user_123', month: '2025-01' });

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                code: 200,
                message: 'success',
                data: mockStats
            });
            expect(statisticsService.getMonthlyStatistics).toHaveBeenCalledWith('user_123', '2025-01');
        });

        it('should return error response when parameters are missing', async () => {
            const error = new Error('userId and month are required');
            error.status = 400;
            statisticsService.getMonthlyStatistics.mockRejectedValue(error);

            const response = await request(app)
                .get('/api/statistics')
                .query({ userId: 'user_123' });

            expect(response.status).toBe(400);
            expect(response.body.code).toBe(400);
        });
    });
});
