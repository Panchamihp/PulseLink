const express = require('express');
const router = express.Router();

// ---- ADJUST THESE 5 IMPORTS TO MATCH YOUR PROJECT ----
const auth = require('../middleware/auth');            // verifies login, sets req.user
const requireRole = require('../middleware/requireRole'); // e.g. requireRole('donor')
const BloodRequest = require('../models/BloodRequest');
const Donor = require('../models/Donor');
const DonorResponse = require('../models/DonorResponse');
// -------------------------------------------------------

// Donor clicks "I can donate"
router.post('/requests/:id/respond', auth, requireRole('donor'), async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id).populate('hospital');
    if (!request) return res.status(404).json({ message: 'Request not found' });

    const donor = await Donor.findOne({ user: req.user.id });
    if (!donor) return res.status(404).json({ message: 'Donor profile not found' });
    if (!donor.isAvailable || !donor.isVerified)
      return res.status(403).json({ message: 'You must be verified and available to donate' });
    if (donor.bloodGroup !== request.bloodGroup)
      return res.status(400).json({ message: 'Blood group does not match this request' });

    await DonorResponse.create({ request: request._id, donor: donor._id });

    // Hospital contact is shared only AFTER the donor accepts
    const h = request.hospital || {};
    res.status(201).json({
      message: 'Response sent',
      hospital: { name: h.name, phone: h.phone, address: h.address },
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'You already responded to this request' });
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Hospital: see donors who responded to a request
router.get('/requests/:id/responses', auth, requireRole('hospital'), async (req, res) => {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    // Make sure this hospital owns the request (adjust the field name if needed)
    if (String(request.hospital) !== String(req.user.hospitalId || req.user.id))
      return res.status(403).json({ message: 'Not your request' });

    const responses = await DonorResponse.find({ request: req.params.id })
      .populate('donor', 'name phone bloodGroup')
      .sort('-createdAt');
    res.json(responses);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Hospital: update status (contacted / confirmed / donated / declined)
router.patch('/responses/:id', auth, requireRole('hospital'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['contacted', 'confirmed', 'donated', 'declined'].includes(status))
      return res.status(400).json({ message: 'Invalid status' });

    const updated = await DonorResponse.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!updated) return res.status(404).json({ message: 'Response not found' });

    // OPTIONAL: when status === 'donated', increase the donor's donation count here, e.g.
    // if (status === 'donated') await Donor.findByIdAndUpdate(updated.donor, { $inc: { donations: 1 } });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
