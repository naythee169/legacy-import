const express = require('express');
const multer = require('multer');
//const { Queue } = require('bullmq');
const Customer = require('./models/Customer');
const ImportJob = require('./models/ImportJob');
const errorHandler = require('./middleware/errorHandler'); // Fixed import

const app = express();
const upload = multer({ dest: 'uploads/' });

/*
const importQueue = new Queue('importQueue', {
  connection: { host: process.env.REDIS_HOST || 'redis', port: 6379 }
});
*/
let importQueue;

if (process.env.NODE_ENV === 'test') {
  // mock queue for tests — does nothing
  importQueue = {
    add: async () => {}
  };
} else {
  const { Queue } = require('bullmq');
  importQueue = new Queue('importQueue', {
    connection: {
      host: process.env.REDIS_HOST || 'localhost',
      port: 6379
    }
  });
}


app.use(express.json());

// 1. CSV Upload API
app.post('/api/imports', upload.single('file'), async (req, res, next) => {
  try {
    const jobRecord = await ImportJob.create({ status: 'pending' });
    await importQueue.add('csv-import', {
      filePath: req.file.path,
      jobId: jobRecord._id
    });
    res.status(202).json({ jobId: jobRecord._id, status: 'pending' });
  } catch (err) { next(err); }
});

// 2. Import Results API
app.get('/api/imports/:id', async (req, res, next) => {
  try {
    const job = await ImportJob.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (err) { next(err); }
});

const customerRoutes = require('./routes/customerRoutes');
app.use('/api/customers', customerRoutes);

/*
// 3. Customer List API (with pagination) [cite: 40, 44]
app.get('/api/customers', async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const customers = await Customer.find()
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    res.json({
      customers,
      total: await Customer.countDocuments(),
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (err) { next(err); }
});

// 4. Customer Delete API [cite: 43]
app.delete('/api/customers/:id', async (req, res, next) => {
  try {
    const result = await Customer.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ error: 'Customer not found' });
    res.status(204).send();
  } catch (err) { next(err); }
});
*/

app.use(errorHandler); // This will now work correctly

module.exports = app;