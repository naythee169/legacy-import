const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');


jest.setTimeout(30000);

describe('Customer API Integration Tests', () => {

    beforeAll(async () => {
        const url =
          process.env.MONGODB_URI ||
          'mongodb://127.0.0.1:27017/customer_import_test';

        await mongoose.connect(url, {
            serverSelectionTimeoutMS: 5000
        });

        console.log('✅ Test DB connected');
    });

    afterAll(async () => {
        // Clean up: close the database connection and the BullMQ connections
        await mongoose.connection.close();
    });

    it('should return 200 and a list of customers', async () => {
        const res = await request(app).get('/api/customers');
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('customers');
        expect(Array.isArray(res.body.customers)).toBe(true);
    });

    it('should return 404 for a job ID that does not exist', async () => {
        const fakeId = new mongoose.Types.ObjectId();
        const res = await request(app).get(`/api/imports/${fakeId}`);
        expect(res.statusCode).toEqual(404);
    });
});