const express = require('express');
const router = express.Router();
const multer = require('multer');
const { Queue } = require('bullmq');
const ImportJob = require('../models/ImportJob');

const upload = multer({ dest: 'uploads/' });
const importQueue = new Queue('importQueue', {
    connection: { host: process.env.REDIS_HOST || 'localhost', port: 6379 }
});

// POST /api/imports - Upload CSV
router.post('/', upload.single('file'), async (req, res, next) => {
    try {
        const jobRecord = await ImportJob.create({ status: 'pending' }); // [cite: 31]
        const job = await importQueue.add('csv-import', {
            filePath: req.file.path,
            jobId: jobRecord._id
        });
        res.status(202).json({ jobId: jobRecord._id, message: 'Import started' });
    } catch (err) { next(err); }
});

// GET /api/imports/:id - Get Results
router.get('/:id', async (req, res, next) => {
    try {
        const job = await ImportJob.findById(req.params.id);
        if (!job) return res.status(404).json({ error: 'Job not found' });
        res.json(job); // [cite: 38]
    } catch (err) { next(err); }
});

module.exports = router;