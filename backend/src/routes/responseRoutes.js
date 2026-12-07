
const express = require('express');
const router = express.Router();

const {
  Donor,
  Hospital,
  BloodRequest,
  DonorResponse
} = require('../models');

const { authenticate, authorize } = require('../middleware/auth');

// Donor clicks "I can donate"
router.post(
  '/requests/:id/respond',
  authenticate,
  authorize('donor'),
  async (req, res) => {
    try {
      const request = await BloodRequest.findByPk(req.params.id);

      if (!request) {
        return res.status(404).json({
          success: false,
          message: 'Blood request not found.'
        });
      }

      if (!['pending', 'approved', 'in_progress'].includes(request.status)) {
        return res.status(400).json({
          success: false,
          message: 'This blood request is no longer active.'
        });
      }

      const donor = await Donor.findOne({
        where: { user_id: req.user.id }
      });

      if (!donor) {
        return res.status(404).json({
          success: false,
          message: 'Donor profile not found.'
        });
      }

      if (!donor.is_available || !donor.is_verified) {
        return res.status(403).json({
          success: false,
          message: 'You must be verified and available to respond.'
        });
      }

      if (donor.blood_group !== request.blood_group) {
        return res.status(400).json({
          success: false,
          message: 'Your blood group does not match this request.'
        });
      }

      const existingResponse = await DonorResponse.findOne({
        where: {
          request_id: request.id,
          donor_id: donor.id
        }
      });

      if (existingResponse) {
        return res.status(409).json({
          success: false,
          message: 'You have already responded to this request.'
        });
      }

      const response = await DonorResponse.create({
        request_id: request.id,
        donor_id: donor.id,
        status: 'pending'
      });

      // Share hospital contact details only after the donor responds.
      const hospital = await Hospital.findByPk(request.hospital_id, {
        attributes: [
          'id',
          'hospital_name',
          'contact_number',
          'address',
          'city',
          'state'
        ]
      });

      res.status(201).json({
        success: true,
        message: 'Your response was sent successfully.',
        data: {
          response,
          hospital
        }
      });
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
          success: false,
          message: 'You have already responded to this request.'
        });
      }

      console.error('Donor response error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to send your response.'
      });
    }
  }
);

// Hospital views donors who responded to its request
router.get(
  '/requests/:id/responses',
  authenticate,
  authorize('hospital'),
  async (req, res) => {
    try {
      const hospital = await Hospital.findOne({
        where: { user_id: req.user.id }
      });

      if (!hospital) {
        return res.status(404).json({
          success: false,
          message: 'Hospital profile not found.'
        });
      }

      const request = await BloodRequest.findOne({
        where: {
          id: req.params.id,
          hospital_id: hospital.id
        }
      });

      if (!request) {
        return res.status(404).json({
          success: false,
          message: 'Blood request not found for this hospital.'
        });
      }

      const responses = await DonorResponse.findAll({
        where: { request_id: request.id },
        include: [
          {
            model: Donor,
            as: 'donor',
            attributes: [
              'id',
              'full_name',
              'phone',
              'blood_group',
              'city',
              'state'
            ]
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      res.json({
        success: true,
        data: responses
      });
    } catch (error) {
      console.error('Get donor responses error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to fetch donor responses.'
      });
    }
  }
);

// Hospital updates a donor response status
router.patch(
  '/responses/:id',
  authenticate,
  authorize('hospital'),
  async (req, res) => {
    try {
      const { status } = req.body;

      const allowedStatuses = [
        'contacted',
        'confirmed',
        'donated',
        'declined'
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid response status.'
        });
      }

      const hospital = await Hospital.findOne({
        where: { user_id: req.user.id }
      });

      if (!hospital) {
        return res.status(404).json({
          success: false,
          message: 'Hospital profile not found.'
        });
      }

      const response = await DonorResponse.findByPk(req.params.id, {
        include: [
          {
            model: BloodRequest,
            as: 'bloodRequest'
          }
        ]
      });

      if (!response) {
        return res.status(404).json({
          success: false,
          message: 'Donor response not found.'
        });
      }

      if (!response.bloodRequest ||
          response.bloodRequest.hospital_id !== hospital.id) {
        return res.status(403).json({
          success: false,
          message: 'You cannot update this response.'
        });
      }

      await response.update({ status });

      res.json({
        success: true,
        message: 'Donor response status updated.',
        data: response
      });
    } catch (error) {
      console.error('Update donor response error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to update donor response.'
      });
    }
  }
);

module.exports = router;
