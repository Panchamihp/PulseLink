const jwt = require('jsonwebtoken');
const { User, Donor, Hospital, sequelize } = require('../models');
const { Op } = require('sequelize');
const { validateDonorForm, validateHospitalForm, validateEmail, validatePassword } = require('../utils/validators');

const safeRollback = async (t) => { if (t && !t.finished) await t.rollback(); };
const firstError = (errs) => Object.values(errs)[0];

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET || 'pulselink_super_secret_jwt_key_change_this_in_production_2024',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

exports.registerDonor = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    let {
      email, password, full_name, phone, blood_group,
      age, gender, address, city, state
    } = req.body;

    const errors = validateDonorForm(req.body);
    if (Object.keys(errors).length) {
      await t.rollback();
      return res.status(400).json({ success: false, message: firstError(errors), errors });
    }

    email = email.trim().toLowerCase();
    const ageNum = parseInt(age, 10);

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'This email is already registered. Please login or use a different email.',
        errors: { email: 'This email is already registered. Please login or use a different email.' }
      });
    }

    const user = await User.create({
      email,
      password,
      role: 'donor'
    }, { transaction: t });

    const donor = await Donor.create({
      user_id: user.id,
      full_name,
      phone,
      blood_group,
      age: ageNum,
      gender: gender || null,
      address: address || null,
      city,
      state,
      is_available: true,
      is_verified: false
    }, { transaction: t });

    await t.commit();

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Donor registered successfully.',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        },
        donor: {
          id: donor.id,
          full_name: donor.full_name,
          blood_group: donor.blood_group
        }
      }
    });
  } catch (error) {
    await safeRollback(t);
    console.error('Register donor error:', error);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
};

exports.registerHospital = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    let {
      email, password, hospital_name, contact_number,
      license_number, address, city, state, contact_person
    } = req.body;

    const errors = validateHospitalForm(req.body);
    if (Object.keys(errors).length) {
      await t.rollback();
      return res.status(400).json({ success: false, message: firstError(errors), errors });
    }

    email = email.trim().toLowerCase();

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'This email is already registered. Please login or use a different email.',
        errors: { email: 'This email is already registered. Please login or use a different email.' }
      });
    }

    const user = await User.create({
      email,
      password,
      role: 'hospital'
    }, { transaction: t });

    const hospital = await Hospital.create({
      user_id: user.id,
      hospital_name,
      contact_number,
      license_number: license_number || null,
      address: address || null,
      city,
      state,
      contact_person: contact_person || null,
      verification_status: 'pending'
    }, { transaction: t });

    await t.commit();

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Hospital registered successfully. Awaiting admin verification.',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        },
        hospital: {
          id: hospital.id,
          hospital_name: hospital.hospital_name,
          verification_status: hospital.verification_status
        }
      }
    });
  } catch (error) {
    await safeRollback(t);
    console.error('Register hospital error:', error);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const emailError = validateEmail(email);
    if (emailError) {
      return res.status(400).json({ success: false, message: emailError });
    }

    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'No account found with this email. Please register first.' });
    }

    if (!user.is_active) {
      return res.status(401).json({ success: false, message: 'Account is deactivated. Contact admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Incorrect password. Please try again.' });
    }

    await user.update({ last_login: new Date() });

    const token = generateToken(user);

    let profile = null;
    if (user.role === 'donor') {
      profile = await Donor.findOne({ where: { user_id: user.id } });
    } else if (user.role === 'hospital') {
      profile = await Hospital.findOne({ where: { user_id: user.id } });
    }

    res.json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        },
        profile
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = req.user;
    let profile = null;

    if (user.role === 'donor') {
      profile = await Donor.findOne({ where: { user_id: user.id } });
    } else if (user.role === 'hospital') {
      profile = await Hospital.findOne({ where: { user_id: user.id } });
    }

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          is_active: user.is_active,
          last_login: user.last_login
        },
        profile
      }
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile.' });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current and new password are required.' });
    }

    const pwError = validatePassword(newPassword);
    if (pwError) {
      return res.status(400).json({ success: false, message: pwError });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({ success: false, message: 'New password must be different from the current password.' });
    }

    const user = await User.findByPk(req.user.id);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (error) {
    console.error('Update password error:', error);
    res.status(500).json({ success: false, message: 'Failed to update password.' });
  }
};
