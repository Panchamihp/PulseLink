const { BloodRequest, Hospital, Donation, Donor } = require('../models');
const { Op } = require('sequelize');

exports.createRequest = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital profile not found.' });
    }

    if (hospital.verification_status !== 'verified') {
      return res.status(403).json({ success: false, message: 'Hospital must be verified to create requests.' });
    }

    const { blood_group, units_required, required_date, priority, reason, notes } = req.body;

    if (!blood_group || !units_required || !required_date) {
      return res.status(400).json({ success: false, message: 'Blood group, units required, and required date are mandatory.' });
    }

    const request = await BloodRequest.create({
      hospital_id: hospital.id,
      blood_group,
      units_required,
      required_date,
      priority: priority || 'medium',
      reason: reason || null,
      notes: notes || null,
      status: 'pending',
      request_date: new Date()
    });

    res.status(201).json({ success: true, message: 'Blood request created successfully.', data: request });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ success: false, message: 'Failed to create blood request.' });
  }
};

exports.getAllRequests = async (req, res) => {
  try {
    const { blood_group, status, hospital_id, priority, page = 1, limit = 20 } = req.query;
    const where = {};

    if (blood_group) where.blood_group = blood_group;
    if (status) where.status = status;
    if (priority) where.priority = priority;

    // Hospital users may only see their own requests
    if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
      if (!hospital) {
        return res.status(404).json({ success: false, message: 'Hospital profile not found.' });
      }
      where.hospital_id = hospital.id;
    } else if (hospital_id && req.user.role === 'admin') {
      // Admin can optionally filter by hospital_id
      where.hospital_id = hospital_id;
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await BloodRequest.findAndCountAll({
      where,
      include: [
        {
          model: Hospital,
          as: 'hospital',
          attributes: ['id', 'hospital_name', 'city', 'contact_number']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch blood requests.' });
  }
};

exports.getRequestById = async (req, res) => {
  try {
    const request = await BloodRequest.findByPk(req.params.id, {
      include: [
        {
          model: Hospital,
          as: 'hospital',
          attributes: ['id', 'hospital_name', 'city', 'contact_number', 'contact_person']
        },
        {
          model: Donation,
          as: 'donations',
          include: [{ model: Donor, as: 'donor', attributes: ['id', 'full_name', 'blood_group', 'phone'] }]
        }
      ]
    });

    if (!request) {
      return res.status(404).json({ success: false, message: 'Blood request not found.' });
    }

    // Hospital can only view own requests
    if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
      if (!hospital || request.hospital_id !== hospital.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
    }

    res.json({ success: true, data: request });
  } catch (error) {
    console.error('Get request error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch blood request.' });
  }
};

exports.updateRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findByPk(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Blood request not found.' });
    }

    // Hospital can only edit own pending requests
    if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
      if (!hospital || request.hospital_id !== hospital.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
      if (request.status !== 'pending') {
        return res.status(400).json({ success: false, message: 'Only pending requests can be edited.' });
      }
    }

    const { blood_group, units_required, required_date, priority, reason, notes, status } = req.body;

    const updateData = {};
    if (blood_group) updateData.blood_group = blood_group;
    if (units_required) updateData.units_required = units_required;
    if (required_date) updateData.required_date = required_date;
    if (priority) updateData.priority = priority;
    if (reason !== undefined) updateData.reason = reason;
    if (notes !== undefined) updateData.notes = notes;

    // Only admin can change status freely
    if (status && req.user.role === 'admin') {
      updateData.status = status;
    }

    await request.update(updateData);
    res.json({ success: true, message: 'Request updated successfully.', data: request });
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({ success: false, message: 'Failed to update request.' });
  }
};

exports.updateRequestStatus = async (req, res) => {
  try {
    const request = await BloodRequest.findByPk(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Blood request not found.' });
    }

    const { status } = req.body;
    const allowed = ['pending', 'approved', 'in_progress', 'fulfilled', 'cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    await request.update({ status });
    res.json({ success: true, message: `Request marked as ${status}.`, data: request });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update status.' });
  }
};

exports.cancelRequest = async (req, res) => {
  try {
    const request = await BloodRequest.findByPk(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Blood request not found.' });
    }

    if (req.user.role === 'hospital') {
      const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
      if (!hospital || request.hospital_id !== hospital.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
      if (!['pending', 'approved'].includes(request.status)) {
        return res.status(400).json({ success: false, message: 'Only pending or approved requests can be cancelled.' });
      }
    }

    await request.update({ status: 'cancelled' });
    res.json({ success: true, message: 'Request cancelled.', data: request });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({ success: false, message: 'Failed to cancel request.' });
  }
};
