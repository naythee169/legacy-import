// src/workers/importWorker.js
const { Worker } = require('bullmq');
const fs = require('fs');
const { parse } = require('csv-parse');
const Customer = require('../models/Customer');
const ImportJob = require('../models/ImportJob');

// Ensure host is 'redis' for Docker
const connection = { host: 'redis', port: 6379 };

const worker = new Worker('importQueue', async (job) => {
  console.log(`Starting job ${job.id}...`);
  const { filePath, jobId } = job.data;
  const jobRecord = await ImportJob.findById(jobId);

  jobRecord.status = 'processing';
  await jobRecord.save();

  const parser = fs.createReadStream(filePath).pipe(parse({ columns: true, skip_empty_lines: true }));

  for await (const record of parser) {
    jobRecord.total_records++;
    try {
      await Customer.create({
        full_name: record.full_name,
        email: record.email,
        date_of_birth: new Date(record.date_of_birth),
        timezone: record.timezone
      });
      jobRecord.success_count++;
    } catch (err) {
      jobRecord.failed_count++;
      jobRecord.rejected_records.push({ record, error: err.message });
    }
    await jobRecord.save();
  }

  jobRecord.status = 'completed';
  await jobRecord.save();
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}, { connection });

module.exports = worker;