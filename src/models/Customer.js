const mongoose = require('mongoose');
const validator = require('validator');

const customerSchema = new mongoose.Schema({
  full_name: { type: String, required: true }, // Required, non-empty
  email: {
    type: String,
    required: true,
    unique: true, // Must be unique
    validate: [validator.isEmail, 'Invalid email format']
  },
  date_of_birth: {
    type: Date,
    required: true,
    validate: {
      validator: (v) => v < new Date(), // Must be in the past
      message: 'Date of birth must be in the past'
    }
  },
  timezone: { type: String, required: true } // Valid IANA identifier
}, { timestamps: true });

// Indexing for performance and uniquenes
customerSchema.index({ email: 1 });

module.exports = mongoose.model('Customer', customerSchema);