const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');

// 1. GET /api/customers - The List with Pagination
router.get('/', async (req, res, next) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const customers = await Customer.find()
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });
        res.json({ customers, total: await Customer.countDocuments() });
    } catch (err) { next(err); }
});

// 2. GET /api/customers/:id
router.get('/:id', async (req, res, next) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) return res.status(404).json({ error: 'Customer not found' });
        res.json(customer);
    } catch (err) { next(err); }
});

// 3. DELETE /api/customers/:id
router.delete('/:id', async (req, res, next) => {
    try {
        const result = await Customer.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ error: 'Customer not found' });
        res.status(204).send();
    } catch (err) { next(err); }
});

// PATCH /api/customers/:id - Partial Update
router.patch('/:id', async (req, res, next) => {
    try {
        const updateData = req.body;

        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!customer) return res.status(404).json({ error: 'Customer not found' });

        res.json(customer);
    } catch (err) {
        next(err);
    }
});

module.exports = router;