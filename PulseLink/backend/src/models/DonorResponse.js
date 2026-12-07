const mongoose = require('mongoose');

// NOTE: change the ref names ('BloodRequest', 'Donor') if your models are named differently.
const donorResponseSchema = new mongoose.Schema(
  {
    request: { type: mongoose.Schema.Types.ObjectId, ref: 'BloodRequest', required: true },
    donor: { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', required: true },
    status: {
      type: String,
      enum: ['pending', 'contacted', 'confirmed', 'donated', 'declined'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// A donor can respond only once to the same request
donorResponseSchema.index({ request: 1, donor: 1 }, { unique: true });

module.exports = mongoose.model('DonorResponse', donorResponseSchema);
