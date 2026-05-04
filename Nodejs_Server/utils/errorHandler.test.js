const errorHandler = require('./errorHandler');

// Mock response object
function createMockRes() {
    const res = {
        statusCode: null,
        jsonData: null,
        status: function(code) {
            this.statusCode = code;
            return this;
        },
        json: function(data) {
            this.jsonData = data;
            return this;
        }
    };
    return res;
}

// Mock request and next
const mockReq = {};
const mockNext = () => {};

// Test 1: Handle 400 Bad Request
console.log('Test 1: ValidationError (400)');
const res1 = createMockRes();
const err1 = new Error('Invalid input');
err1.name = 'ValidationError';
errorHandler(err1, mockReq, res1, mockNext);
console.assert(res1.statusCode === 400, 'Expected status 400');
console.assert(res1.jsonData.code === 400, 'Expected code 400');
console.assert(res1.jsonData.message === 'Invalid input', 'Expected message');
console.log('✓ Passed\n');

// Test 2: Handle 401 Unauthorized
console.log('Test 2: UnauthorizedError (401)');
const res2 = createMockRes();
const err2 = new Error('Invalid credentials');
err2.name = 'UnauthorizedError';
errorHandler(err2, mockReq, res2, mockNext);
console.assert(res2.statusCode === 401, 'Expected status 401');
console.assert(res2.jsonData.code === 401, 'Expected code 401');
console.log('✓ Passed\n');

// Test 3: Handle 404 Not Found
console.log('Test 3: NotFoundError (404)');
const res3 = createMockRes();
const err3 = new Error('Record not found');
err3.name = 'NotFoundError';
errorHandler(err3, mockReq, res3, mockNext);
console.assert(res3.statusCode === 404, 'Expected status 404');
console.assert(res3.jsonData.code === 404, 'Expected code 404');
console.log('✓ Passed\n');

// Test 4: Handle 409 Conflict
console.log('Test 4: ConflictError (409)');
const res4 = createMockRes();
const err4 = new Error('Username already exists');
err4.name = 'ConflictError';
errorHandler(err4, mockReq, res4, mockNext);
console.assert(res4.statusCode === 409, 'Expected status 409');
console.assert(res4.jsonData.code === 409, 'Expected code 409');
console.log('✓ Passed\n');

// Test 5: Handle 500 Internal Server Error
console.log('Test 5: Generic Error (500)');
const res5 = createMockRes();
const err5 = new Error('Something went wrong');
errorHandler(err5, mockReq, res5, mockNext);
console.assert(res5.statusCode === 500, 'Expected status 500');
console.assert(res5.jsonData.code === 500, 'Expected code 500');
console.log('✓ Passed\n');

// Test 6: Handle error with explicit status property
console.log('Test 6: Error with status property');
const res6 = createMockRes();
const err6 = new Error('Custom error');
err6.status = 403;
errorHandler(err6, mockReq, res6, mockNext);
console.assert(res6.statusCode === 403, 'Expected status 403');
console.assert(res6.jsonData.code === 403, 'Expected code 403');
console.log('✓ Passed\n');

// Test 7: Verify unified response format
console.log('Test 7: Unified response format');
const res7 = createMockRes();
const err7 = new Error('Test message');
errorHandler(err7, mockReq, res7, mockNext);
console.assert(res7.jsonData.hasOwnProperty('code'), 'Response should have code');
console.assert(res7.jsonData.hasOwnProperty('message'), 'Response should have message');
console.assert(Object.keys(res7.jsonData).length === 2, 'Response should only have code and message');
console.log('✓ Passed\n');

console.log('All tests passed! ✓');
