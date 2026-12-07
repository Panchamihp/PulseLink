/**
 * PulseLink Database Seed Script
 * Creates demo data for demonstration purposes.
 * Run: npm run seed
 * Safe to run multiple times (checks for existing admin).
 */

require('dotenv').config();
const { sequelize, User, Donor, Hospital, BloodRequest, Inventory, Donation } = require('../models');

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database...');

    await sequelize.sync();
    console.log('Models synchronized...');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ where: { email: 'admin@pulselink.com' } });
    if (existingAdmin) {
      console.log('⚠️  Seed data already exists (admin found). Skipping to avoid duplicates.');
      console.log('If you want to reseed, drop the database tables first.');
      process.exit(0);
    }

    console.log('Creating seed data...');

    // 1. Admin
    const admin = await User.create({
      email: 'admin@pulselink.com',
      password: 'Admin@123',
      role: 'admin',
      is_active: true
    });
    console.log('✓ Admin created');

    // 2. Donors
    const donorData = [
      {
        email: 'rahul.donor@example.com',
        password: 'Donor@123',
        full_name: 'Rahul Sharma',
        phone: '9876543210',
        blood_group: 'O+',
        age: 28,
        gender: 'Male',
        address: '12 MG Road',
        city: 'Bangalore',
        state: 'Karnataka',
        is_available: true,
        is_verified: true
      },
      {
        email: 'priya.donor@example.com',
        password: 'Donor@123',
        full_name: 'Priya Patel',
        phone: '9876543211',
        blood_group: 'A+',
        age: 25,
        gender: 'Female',
        address: '45 Linking Road',
        city: 'Mumbai',
        state: 'Maharashtra',
        is_available: true,
        is_verified: true
      },
      {
        email: 'amit.donor@example.com',
        password: 'Donor@123',
        full_name: 'Amit Kumar',
        phone: '9876543212',
        blood_group: 'B+',
        age: 32,
        gender: 'Male',
        address: '78 Civil Lines',
        city: 'Delhi',
        state: 'Delhi',
        is_available: false,
        is_verified: true
      },
      {
        email: 'sneha.donor@example.com',
        password: 'Donor@123',
        full_name: 'Sneha Reddy',
        phone: '9876543213',
        blood_group: 'AB+',
        age: 24,
        gender: 'Female',
        address: '23 Jubilee Hills',
        city: 'Hyderabad',
        state: 'Telangana',
        is_available: true,
        is_verified: false
      }
    ];

    const donors = [];
    for (const d of donorData) {
      const user = await User.create({
        email: d.email,
        password: d.password,
        role: 'donor',
        is_active: true
      });
      const donor = await Donor.create({
        user_id: user.id,
        full_name: d.full_name,
        phone: d.phone,
        blood_group: d.blood_group,
        age: d.age,
        gender: d.gender,
        address: d.address,
        city: d.city,
        state: d.state,
        is_available: d.is_available,
        is_verified: d.is_verified
      });
      donors.push(donor);
    }
    console.log('✓ Donors created');

    // 3. Hospitals
    const hospitalData = [
      {
        email: 'apollo.hospital@example.com',
        password: 'Hospital@123',
        hospital_name: 'Apollo Hospital',
        contact_number: '08012345678',
        license_number: 'KA-HOSP-001',
        address: '154 Bannerghatta Road',
        city: 'Bangalore',
        state: 'Karnataka',
        contact_person: 'Dr. Mehta',
        verification_status: 'verified'
      },
      {
        email: 'fortis.hospital@example.com',
        password: 'Hospital@123',
        hospital_name: 'Fortis Healthcare',
        contact_number: '02212345678',
        license_number: 'MH-HOSP-002',
        address: 'Mulund West',
        city: 'Mumbai',
        state: 'Maharashtra',
        contact_person: 'Dr. Shah',
        verification_status: 'verified'
      },
      {
        email: 'aiims.hospital@example.com',
        password: 'Hospital@123',
        hospital_name: 'AIIMS Delhi',
        contact_number: '01112345678',
        license_number: 'DL-HOSP-003',
        address: 'Ansari Nagar',
        city: 'Delhi',
        state: 'Delhi',
        contact_person: 'Dr. Gupta',
        verification_status: 'pending'
      }
    ];

    const hospitals = [];
    for (const h of hospitalData) {
      const user = await User.create({
        email: h.email,
        password: h.password,
        role: 'hospital',
        is_active: true
      });
      const hospital = await Hospital.create({
        user_id: user.id,
        hospital_name: h.hospital_name,
        contact_number: h.contact_number,
        license_number: h.license_number,
        address: h.address,
        city: h.city,
        state: h.state,
        contact_person: h.contact_person,
        verification_status: h.verification_status
      });
      hospitals.push(hospital);
    }
    console.log('✓ Hospitals created');

    // 4. Inventory
    const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    for (const hospital of hospitals.filter(h => h.verification_status === 'verified')) {
      for (const bg of bloodGroups) {
        await Inventory.create({
          hospital_id: hospital.id,
          blood_group: bg,
          available_units: Math.floor(Math.random() * 20) + 2,
          last_updated: new Date()
        });
      }
    }
    console.log('✓ Inventory created');

    // 5. Blood Requests
    const requests = await BloodRequest.bulkCreate([
      {
        hospital_id: hospitals[0].id,
        blood_group: 'O+',
        units_required: 3,
        request_date: new Date(),
        required_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        priority: 'high',
        reason: 'Emergency surgery',
        status: 'pending'
      },
      {
        hospital_id: hospitals[0].id,
        blood_group: 'A+',
        units_required: 2,
        request_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        required_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        priority: 'medium',
        reason: 'Accident case',
        status: 'approved'
      },
      {
        hospital_id: hospitals[1].id,
        blood_group: 'B+',
        units_required: 4,
        request_date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        required_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        priority: 'critical',
        reason: 'Trauma patient',
        status: 'fulfilled'
      },
      {
        hospital_id: hospitals[1].id,
        blood_group: 'AB+',
        units_required: 1,
        request_date: new Date(),
        required_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        priority: 'low',
        reason: 'Scheduled transfusion',
        status: 'pending'
      }
    ]);
    console.log('✓ Blood requests created');

    // 6. Donations
    await Donation.bulkCreate([
      {
        donor_id: donors[0].id,
        blood_request_id: requests[2].id,
        hospital_id: hospitals[1].id,
        blood_group: 'O+',
        units_donated: 1,
        donation_date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        status: 'completed',
        notes: 'Successful donation'
      },
      {
        donor_id: donors[1].id,
        blood_request_id: requests[1].id,
        hospital_id: hospitals[0].id,
        blood_group: 'A+',
        units_donated: 1,
        donation_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: 'completed',
        notes: null
      },
      {
        donor_id: donors[2].id,
        blood_request_id: null,
        hospital_id: hospitals[0].id,
        blood_group: 'B+',
        units_donated: 1,
        donation_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        status: 'scheduled',
        notes: 'Upcoming scheduled donation'
      }
    ]);
    console.log('✓ Donations created');

    console.log('\n========================================');
    console.log('✅ SEED COMPLETED SUCCESSFULLY');
    console.log('========================================');
    console.log('\nDemo Accounts:');
    console.log('----------------------------------------');
    console.log('ADMIN');
    console.log('  Email:    admin@pulselink.com');
    console.log('  Password: Admin@123');
    console.log('\nDONOR');
    console.log('  Email:    rahul.donor@example.com');
    console.log('  Password: Donor@123');
    console.log('\nHOSPITAL (Verified)');
    console.log('  Email:    apollo.hospital@example.com');
    console.log('  Password: Hospital@123');
    console.log('----------------------------------------\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
