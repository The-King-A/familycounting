const statisticsService = require('./statisticsService');
const db = require('../db');

jest.mock('../db');

describe('StatisticsService', () => {
    describe('getMonthlyStatistics', () => {
        beforeEach(() => {
            jest.clearAllMocks();
        });

        it('should calculate monthly statistics with income and expense', async () => {
            const mockRecords = [
                { id: 'r1', userId: 'u1', type: 'income', category: '工资', amount: 5000, date: '2025-01-10', remark: '' },
                { id: 'r2', userId: 'u1', type: 'expense', category: '餐饮', amount: 100, date: '2025-01-15', remark: '' },
                { id: 'r3', userId: 'u1', type: 'expense', category: '交通', amount: 50, date: '2025-01-16', remark: '' },
                { id: 'r4', userId: 'u1', type: 'expense', category: '餐饮', amount: 150, date: '2025-01-20', remark: '' }
            ];
            db.getRecordsByUserId.mockResolvedValue(mockRecords);

            const result = await statisticsService.getMonthlyStatistics('u1', '2025-01');

            expect(result.totalIncome).toBe(5000);
            expect(result.totalExpense).toBe(300);
            expect(result.categoryBreakdown['餐饮']).toBeCloseTo(83.33, 2);
            expect(result.categoryBreakdown['交通']).toBeCloseTo(16.67, 2);
        });

        it('should filter records by month correctly', async () => {
            const mockRecords = [
                { id: 'r1', userId: 'u1', type: 'income', category: '工资', amount: 5000, date: '2025-01-10', remark: '' },
                { id: 'r2', userId: 'u1', type: 'expense', category: '餐饮', amount: 100, date: '2025-02-15', remark: '' },
                { id: 'r3', userId: 'u1', type: 'expense', category: '交通', amount: 50, date: '2025-01-16', remark: '' }
            ];
            db.getRecordsByUserId.mockResolvedValue(mockRecords);

            const result = await statisticsService.getMonthlyStatistics('u1', '2025-01');

            expect(result.totalIncome).toBe(5000);
            expect(result.totalExpense).toBe(50);
        });

        it('should return zero values when no records exist for the month', async () => {
            db.getRecordsByUserId.mockResolvedValue([]);

            const result = await statisticsService.getMonthlyStatistics('u1', '2025-01');

            expect(result.totalIncome).toBe(0);
            expect(result.totalExpense).toBe(0);
            expect(result.categoryBreakdown).toEqual({});
        });

        it('should calculate category breakdown correctly', async () => {
            const mockRecords = [
                { id: 'r1', userId: 'u1', type: 'expense', category: '餐饮', amount: 200, date: '2025-01-10', remark: '' },
                { id: 'r2', userId: 'u1', type: 'expense', category: '交通', amount: 100, date: '2025-01-15', remark: '' },
                { id: 'r3', userId: 'u1', type: 'expense', category: '购物', amount: 300, date: '2025-01-20', remark: '' },
                { id: 'r4', userId: 'u1', type: 'expense', category: '娱乐', amount: 400, date: '2025-01-25', remark: '' }
            ];
            db.getRecordsByUserId.mockResolvedValue(mockRecords);

            const result = await statisticsService.getMonthlyStatistics('u1', '2025-01');

            expect(result.totalExpense).toBe(1000);
            expect(result.categoryBreakdown['餐饮']).toBe(20);
            expect(result.categoryBreakdown['交通']).toBe(10);
            expect(result.categoryBreakdown['购物']).toBe(30);
            expect(result.categoryBreakdown['娱乐']).toBe(40);
        });

        it('should handle only income records', async () => {
            const mockRecords = [
                { id: 'r1', userId: 'u1', type: 'income', category: '工资', amount: 5000, date: '2025-01-10', remark: '' },
                { id: 'r2', userId: 'u1', type: 'income', category: '奖金', amount: 1000, date: '2025-01-15', remark: '' }
            ];
            db.getRecordsByUserId.mockResolvedValue(mockRecords);

            const result = await statisticsService.getMonthlyStatistics('u1', '2025-01');

            expect(result.totalIncome).toBe(6000);
            expect(result.totalExpense).toBe(0);
            expect(result.categoryBreakdown).toEqual({});
        });

        it('should throw error when userId is missing', async () => {
            await expect(statisticsService.getMonthlyStatistics(null, '2025-01'))
                .rejects.toThrow('userId and month are required');
        });

        it('should throw error when month is missing', async () => {
            await expect(statisticsService.getMonthlyStatistics('u1', null))
                .rejects.toThrow('userId and month are required');
        });
    });
});
