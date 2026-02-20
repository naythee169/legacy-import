const mongoose = require('mongoose');

const importJobSchema = new mongoose.Schema({
    status: { type: String, enum: ['pending', 'processing', 'completed', 'failed'], default: 'pending' },
    total_records: { type: Number, default: 0 },
    success_count: { type: Number, default: 0 },
    failed_count: { type: Number, default: 0 },
    rejected_records: [{ record: Object, error: String }] // [cite: 37]
}, { timestamps: true });

module.exports = mongoose.model('ImportJob', importJobSchema);