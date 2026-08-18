/**
 * Seed Script — populates sample users, incidents, permits, and safety events for demo
 * Run with: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Incident = require('./models/Incident');
const Permit = require('./models/Permit');
const SafetyEvent = require('./models/SafetyEvent');

const SAMPLE_USERS = [
  {
    name: 'Rajesh Kumar (Admin)',
    email: 'admin@tatasteel.com',
    password: 'admin123',
    role: 'admin',
    department: 'Safety & Health',
    employeeId: 'TS-ADM-001',
  },
  {
    name: 'Amit Singh',
    email: 'amit.singh@tatasteel.com',
    password: 'employee123',
    role: 'employee',
    department: 'Blast Furnace',
    employeeId: 'TS-EMP-101',
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma@tatasteel.com',
    password: 'employee123',
    role: 'employee',
    department: 'Hot Strip Mill',
    employeeId: 'TS-EMP-102',
  },
];

const getSampleIncidents = (userMap) => [
  {
    reportedBy: userMap['amit.singh@tatasteel.com'],
    title: 'Gas leak detected near BF-3 tuyere',
    description:
      'A minor gas leak was observed near the tuyere section of Blast Furnace 3 during routine inspection. The area has been cordoned off. Immediate attention required to prevent further risk.',
    department: 'Blast Furnace',
    location: 'BF-3 Tuyere Section, Zone A',
    severity: 'Critical',
    status: 'Open',
    incidentType: 'Incident',
    ppeCompliance: { helmet: true, shoes: true, gloves: true, goggles: true, jacket: true },
    adminRemarks: '',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
  },
  {
    reportedBy: userMap['priya.sharma@tatasteel.com'],
    title: 'Conveyor belt misalignment causing material spillage',
    description:
      'The conveyor belt at HSM entry table has been misaligned causing slab material to spill onto the walkway. This creates tripping hazard for personnel.',
    department: 'Hot Strip Mill',
    location: 'HSM Entry Table, Bay 2',
    severity: 'High',
    status: 'In Progress',
    incidentType: 'Unsafe Condition',
    ppeCompliance: { helmet: true, shoes: true, gloves: false, goggles: true, jacket: true },
    adminRemarks: 'Maintenance team dispatched. Expected completion by 6 PM today.',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
  },
  {
    reportedBy: userMap['amit.singh@tatasteel.com'],
    title: 'Missing safety guardrails on elevated platform',
    description:
      'Safety guardrails on the elevated platform adjacent to BF-2 skip car are broken. Platform is 8 meters high and used by maintenance workers daily.',
    department: 'Blast Furnace',
    location: 'BF-2 Skip Car Platform',
    severity: 'High',
    status: 'Resolved',
    incidentType: 'Near Miss',
    ppeCompliance: { helmet: true, shoes: true, gloves: true, goggles: false, jacket: true },
    adminRemarks: 'New guardrails installed and inspected. Cleared for use.',
    resolvedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
  },
];

const getSamplePermits = (userMap) => [
  {
    permitType: 'Hot Work',
    department: 'Blast Furnace',
    requestedBy: userMap['amit.singh@tatasteel.com'],
    approvedBy: userMap['admin@tatasteel.com'],
    status: 'Approved',
    validFrom: new Date(),
    validTo: new Date(Date.now() + 24 * 60 * 60 * 1000),
    precautions: ['Fire extinguisher nearby', 'Clear combustible materials', 'Supervisor present'],
    workDescription: 'Welding and cutting work on BF-3 tuyere pipe support structure.',
  },
  {
    permitType: 'Confined Space',
    department: 'Hot Strip Mill',
    requestedBy: userMap['priya.sharma@tatasteel.com'],
    status: 'Pending',
    validFrom: new Date(Date.now() + 2 * 60 * 60 * 1000),
    validTo: new Date(Date.now() + 14 * 60 * 60 * 1000),
    precautions: ['Test atmosphere before entry', 'Rescue team on standby', 'Continuous ventilation'],
    workDescription: 'Internal cleaning and sensor maintenance inside HSM hydraulic pit.',
  },
];

const getSampleEvents = (userMap) => [
  {
    title: 'Plant-wide Q3 Emergency Fire Drill',
    type: 'Fire Drill',
    department: 'All Departments',
    date: new Date(),
    description: 'Annual mandatory fire evacuation drill for all plant shifts.',
    createdBy: userMap['admin@tatasteel.com'],
  },
  {
    title: 'ISO 45001 EHS Internal Safety Audit',
    type: 'Audit',
    department: 'Blast Furnace',
    date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    description: 'EHS team compliance audit for Blast Furnace area B.',
    createdBy: userMap['admin@tatasteel.com'],
  },
];

async function seed() {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Incident.deleteMany({});
    await Permit.deleteMany({});
    await SafetyEvent.deleteMany({});
    console.log('🗑️  Cleared existing database collections');

    // Create users
    const createdUsers = await User.create(SAMPLE_USERS);
    console.log(`👥 Created ${createdUsers.length} users`);

    const userMap = {};
    createdUsers.forEach((u) => (userMap[u.email] = u._id));

    // Create incidents
    const createdIncidents = await Incident.insertMany(getSampleIncidents(userMap));
    console.log(`📋 Created ${createdIncidents.length} sample incidents`);

    // Create permits
    const createdPermits = await Permit.insertMany(getSamplePermits(userMap));
    console.log(`📄 Created ${createdPermits.length} sample work permits`);

    // Create safety events
    const createdEvents = await SafetyEvent.insertMany(getSampleEvents(userMap));
    console.log(`📅 Created ${createdEvents.length} sample safety events`);

    console.log('\n✅ Seed completed successfully!');
    console.log('\n📝 Demo credentials:');
    console.log('   Admin:    admin@tatasteel.com   / admin123');
    console.log('   Employee: amit.singh@tatasteel.com / employee123');
    console.log('   Employee: priya.sharma@tatasteel.com / employee123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();

