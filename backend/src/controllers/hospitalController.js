const { Hospital, User, BloodRequest, Inventory, Donation, Donor } = require('../models');
const { Op } = require('sequelize');
const { validateName, validateContactNumber, validateRequired, onlyErrors } = require('../utils/validators');

exports.getAllHospitals = async (req, res) => {
  try {
    const { search, verification_status, city, page = 1, limit = 20 } = req.query;
    const where = {};

    if (verification_status) where.verification_status = verification_status;
    if (city) where.city = { [Op.like]: `%${city}%` };
    if (search) {
      where[Op.or] = [
        { hospital_name: { [Op.like]: `%${search}%` } },
        { contact_number: { [Op.like]: `%${search}%` } },
        { city: { [Op.like]: `%${search}%` } }
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await Hospital.findAndCountAll({
      where,
      include: [{ model: User, as: 'user', attributes: ['id', 'email', 'is_active', 'created_at'] }],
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
    console.error('Get hospitals error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch hospitals.' });
  }
};

exports.getHospitalById = async (req, res) => {
  try {
    const hospital = await Hospital.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'email', 'is_active', 'created_at'] },
        { model: BloodRequest, as: 'bloodRequests' },
        { model: Inventory, as: 'inventory' }
      ]
    });

    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital not found.' });
    }

    res.json({ success: true, data: hospital });
  } catch (error) {
    console.error('Get hospital error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch hospital.' });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({
      where: { user_id: req.user.id },
      include: [{ model: User, as: 'user', attributes: ['id', 'email', 'is_active', 'created_at'] }]
    });

    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital profile not found.' });
    }

    res.json({ success: true, data: hospital });
  } catch (error) {
    console.error('Get my hospital profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital profile not found.' });
    }

    const { hospital_name, contact_number, address, city, state, contact_person, license_number } = req.body;

    const errors = onlyErrors({
      hospital_name: hospital_name !== undefined
        ? (validateRequired(hospital_name, 'Hospital name') ||
           (hospital_name.trim().length < 3 ? 'Hospital name must be at least 3 characters.' : ''))
        : '',
      contact_number: contact_number !== undefined ? validateContactNumber(String(contact_number)) : '',
      contact_person: contact_person && contact_person.trim() ? validateName(contact_person, 'Contact person') : '',
      city: city !== undefined ? validateName(city, 'City') : '',
      state: state !== undefined ? validateName(state, 'State') : ''
    });
    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, message: Object.values(errors)[0], errors });
    }

    await hospital.update({
      hospital_name: hospital_name || hospital.hospital_name,
      contact_number: contact_number || hospital.contact_number,
      address: address !== undefined ? address : hospital.address,
      city: city || hospital.city,
      state: state || hospital.state,
      contact_person: contact_person !== undefined ? contact_person : hospital.contact_person,
      license_number: license_number !== undefined ? license_number : hospital.license_number
    });

    res.json({ success: true, message: 'Profile updated successfully.', data: hospital });
  } catch (error) {
    console.error('Update hospital profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

exports.verifyHospital = async (req, res) => {
  try {
    const hospital = await Hospital.findByPk(req.params.id);
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital not found.' });
    }

    const { verification_status } = req.body;
    if (!['pending', 'verified', 'rejected'].includes(verification_status)) {
      return res.status(400).json({ success: false, message: 'Invalid verification status.' });
    }

    await hospital.update({ verification_status });
    res.json({ success: true, message: `Hospital ${verification_status}.`, data: hospital });
  } catch (error) {
    console.error('Verify hospital error:', error);
    res.status(500).json({ success: false, message: 'Failed to update verification status.' });
  }
};

exports.getMyRequests = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital profile not found.' });
    }

    const requests = await BloodRequest.findAll({
      where: { hospital_id: hospital.id },
      order: [['created_at', 'DESC']]
    });

    res.json({ success: true, data: requests });
  } catch (error) {
    console.error('Get my requests error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch requests.' });
  }
};

exports.getMyInventory = async (req, res) => {
  try {
    const hospital = await Hospital.findOne({ where: { user_id: req.user.id } });
    if (!hospital) {
      return res.status(404).json({ success: false, message: 'Hospital profile not found.' });
    }

    const inventory = await Inventory.findAll({
      where: { hospital_id: hospital.id },
      order: [['blood_group', 'ASC']]
    });

    res.json({ success: true, data: inventory });
  } catch (error) {
    console.error('Get my inventory error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch inventory.' });
  }
};
