const { Donor, User, Donation, Hospital, BloodRequest } = require('../models');
const { Op } = require('sequelize');
const { validateName, validatePhone, onlyErrors } = require('../utils/validators');

exports.getAllDonors = async (req, res) => {
  try {
    const { blood_group, city, search, is_available, page = 1, limit = 20 } = req.query;
    const where = {};

    if (blood_group) where.blood_group = blood_group;
    if (city) where.city = { [Op.like]: `%${city}%` };
    if (is_available !== undefined) where.is_available = is_available === 'true';
    if (search) {
      where[Op.or] = [
        { full_name: { [Op.like]: `%${search}%` } },
        { phone: { [Op.like]: `%${search}%` } },
        { city: { [Op.like]: `%${search}%` } }
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await Donor.findAndCountAll({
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
    console.error('Get donors error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch donors.' });
  }
};

exports.getDonorById = async (req, res) => {
  try {
    const donor = await Donor.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'email', 'is_active', 'created_at'] },
        {
          model: Donation,
          as: 'donations',
          include: [
            { model: Hospital, as: 'hospital', attributes: ['id', 'hospital_name'] },
            { model: BloodRequest, as: 'bloodRequest', attributes: ['id', 'blood_group', 'status'] }
          ]
        }
      ]
    });

    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor not found.' });
    }

    res.json({ success: true, data: donor });
  } catch (error) {
    console.error('Get donor error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch donor.' });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const donor = await Donor.findOne({
      where: { user_id: req.user.id },
      include: [{ model: User, as: 'user', attributes: ['id', 'email', 'is_active', 'created_at'] }]
    });

    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor profile not found.' });
    }

    res.json({ success: true, data: donor });
  } catch (error) {
    console.error('Get my profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const donor = await Donor.findOne({ where: { user_id: req.user.id } });
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor profile not found.' });
    }

    const { full_name, phone, address, city, state, gender, is_available } = req.body;

    const errors = onlyErrors({
      full_name: full_name !== undefined ? validateName(full_name, 'Full name') : '',
      phone: phone !== undefined ? validatePhone(String(phone)) : '',
      city: city !== undefined ? validateName(city, 'City') : '',
      state: state !== undefined ? validateName(state, 'State') : ''
    });
    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, message: Object.values(errors)[0], errors });
    }

    await donor.update({
      full_name: full_name || donor.full_name,
      phone: phone || donor.phone,
      address: address !== undefined ? address : donor.address,
      city: city || donor.city,
      state: state || donor.state,
      gender: gender !== undefined ? gender : donor.gender,
      is_available: is_available !== undefined ? is_available : donor.is_available
    });

    res.json({ success: true, message: 'Profile updated successfully.', data: donor });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

exports.updateAvailability = async (req, res) => {
  try {
    const donor = await Donor.findOne({ where: { user_id: req.user.id } });
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor profile not found.' });
    }

    const { is_available } = req.body;
    await donor.update({ is_available: !!is_available });

    res.json({ success: true, message: 'Availability updated.', data: { is_available: donor.is_available } });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({ success: false, message: 'Failed to update availability.' });
  }
};

exports.updateDonorStatus = async (req, res) => {
  try {
    const donor = await Donor.findByPk(req.params.id);
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor not found.' });
    }

    const { is_verified, is_available } = req.body;
    if (is_verified !== undefined) donor.is_verified = is_verified;
    if (is_available !== undefined) donor.is_available = is_available;
    await donor.save();

    res.json({ success: true, message: 'Donor status updated.', data: donor });
  } catch (error) {
    console.error('Update donor status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update donor status.' });
  }
};

exports.getMyDonations = async (req, res) => {
  try {
    const donor = await Donor.findOne({ where: { user_id: req.user.id } });
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor profile not found.' });
    }

    const donations = await Donation.findAll({
      where: { donor_id: donor.id },
      include: [
        { model: Hospital, as: 'hospital', attributes: ['id', 'hospital_name', 'city'] },
        { model: BloodRequest, as: 'bloodRequest', attributes: ['id', 'blood_group', 'status', 'priority'] }
      ],
      order: [['donation_date', 'DESC']]
    });

    res.json({ success: true, data: donations });
  } catch (error) {
    console.error('Get my donations error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch donations.' });
  }
};

// Open blood requests that donors can see (pending / approved / in progress)
exports.getMyRequests = async (req, res) => {
  try {
    const donor = await Donor.findOne({ where: { user_id: req.user.id } });
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor profile not found.' });
    }

    const requests = await BloodRequest.findAll({
      where: { status: { [Op.in]: ['pending', 'approved', 'in_progress'] } },
      include: [
        {
          model: Hospital,
          as: 'hospital',
          attributes: ['id', 'hospital_name', 'city', 'state', 'contact_number']
        }
      ],
      order: [['required_date', 'ASC']]
    });

    const rank = { critical: 0, high: 1, medium: 2, low: 3 };
    const data = requests
      .map((r) => ({ ...r.toJSON(), matches_my_group: r.blood_group === donor.blood_group }))
      .sort((a, b) => (rank[a.priority] ?? 9) - (rank[b.priority] ?? 9));

    res.json({
      success: true,
      data,
      meta: {
        my_blood_group: donor.blood_group,
        matching: data.filter((r) => r.matches_my_group).length,
        total: data.length
      }
    });
  } catch (error) {
    console.error('Get donor requests error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch blood requests.' });
  }
};
