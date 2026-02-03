import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { copycat } from '@snaplet/copycat';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APPOINTMENT_TYPES = [
  { title: 'Team Standup', description: 'Daily team sync meeting', duration: 30 },
  { title: 'Sprint Planning', description: 'Plan upcoming sprint tasks and priorities', duration: 120 },
  { title: 'Sprint Retrospective', description: 'Review what went well and what to improve', duration: 60 },
  { title: 'Code Review', description: 'Review pull requests with the team', duration: 60 },
  { title: '1:1 Meeting', description: 'Weekly sync with direct report', duration: 30 },
  { title: 'Client Call', description: 'Scheduled call with client stakeholders', duration: 60 },
  { title: 'Product Demo', description: 'Demo new features to stakeholders', duration: 60 },
  { title: 'Technical Interview', description: 'Interview candidate for open position', duration: 60 },
  { title: 'Design Review', description: 'Review mockups and design decisions', duration: 60 },
  { title: 'Architecture Discussion', description: 'Discuss system architecture and technical decisions', duration: 90 },
  { title: 'Lunch Meeting', description: 'Casual lunch meeting', duration: 60 },
  { title: 'Training Session', description: 'Team training on new tools or processes', duration: 120 },
  { title: 'Performance Review', description: 'Quarterly performance discussion', duration: 60 },
  { title: 'Budget Review', description: 'Review department budget allocations', duration: 60 },
  { title: 'Vendor Meeting', description: 'Meeting with external vendor', duration: 60 },
  { title: 'Project Kickoff', description: 'Kickoff meeting for new project', duration: 90 },
  { title: 'Status Update', description: 'Project status update meeting', duration: 30 },
  { title: 'Brainstorming Session', description: 'Creative brainstorming for new ideas', duration: 60 },
  { title: 'Workshop', description: 'Hands-on workshop session', duration: 120 },
  { title: 'All Hands Meeting', description: 'Company-wide meeting', duration: 60 },
  { title: 'Team Building', description: 'Team building activity', duration: 120 },
  { title: 'Onboarding Session', description: 'New employee onboarding', duration: 60 },
  { title: 'Quarterly Planning', description: 'Plan goals for the upcoming quarter', duration: 120 },
  { title: 'Security Review', description: 'Review security practices and vulnerabilities', duration: 60 },
  { title: 'Release Planning', description: 'Plan upcoming release schedule', duration: 60 },
];

const START_TIMES = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '13:00', '13:30', '14:00',
  '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
];

/**
 * Get a date string offset from today
 */
function getDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

/**
 * Get today's date string
 */
function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Determine appropriate status based on date
 */
function getStatusForDate(dateStr) {
  const today = getTodayString();

  if (dateStr < today) {
    // Past appointments: 85% completed, 15% cancelled
    return Math.random() < 0.85 ? 'completed' : 'cancelled';
  } else if (dateStr === today) {
    // Today's appointments: 90% scheduled, 10% cancelled
    return Math.random() < 0.9 ? 'scheduled' : 'cancelled';
  } else {
    // Future appointments: 95% scheduled, 5% cancelled
    return Math.random() < 0.95 ? 'scheduled' : 'cancelled';
  }
}

/**
 * Generate seed data with at least 100 appointments
 */
function generateSeedData() {
  const appointments = [];
  const now = new Date().toISOString();

  // Generate appointments for ~60 days (30 days past, today, 30 days future)
  for (let i = 0; i < 120; i++) {
    const seed = `appointment-${i}`;

    // Pick a random day within the range (-30 to +30 days)
    const dayOffset = copycat.int(seed + '-day', { min: -30, max: 30 });
    const dateStr = getDateOffset(dayOffset);

    // Pick appointment type based on seed
    const typeIndex = copycat.int(seed + '-type', { min: 0, max: APPOINTMENT_TYPES.length - 1 });
    const appointmentType = APPOINTMENT_TYPES[typeIndex];

    // Pick start time
    const timeIndex = copycat.int(seed + '-time', { min: 0, max: START_TIMES.length - 1 });
    const startTime = START_TIMES[timeIndex];

    // Get appropriate status based on date
    const status = getStatusForDate(dateStr);

    // Add some variation to titles for recurring meeting types
    let title = appointmentType.title;
    let description = appointmentType.description;

    // For some meeting types, add context
    if (title === '1:1 Meeting') {
      const names = ['Sarah', 'Mike', 'Emily', 'David', 'Lisa', 'James', 'Anna', 'Tom'];
      const nameIndex = copycat.int(seed + '-name', { min: 0, max: names.length - 1 });
      title = `1:1 with ${names[nameIndex]}`;
      description = `Weekly sync with ${names[nameIndex]}`;
    } else if (title === 'Client Call') {
      const clients = ['Acme Corp', 'TechStart Inc', 'GlobalTech', 'Innovate LLC', 'DataFlow Systems'];
      const clientIndex = copycat.int(seed + '-client', { min: 0, max: clients.length - 1 });
      title = `${clients[clientIndex]} Call`;
      description = `Scheduled call with ${clients[clientIndex]} stakeholders`;
    } else if (title === 'Technical Interview') {
      const roles = ['Frontend Developer', 'Backend Engineer', 'Full Stack Developer', 'DevOps Engineer', 'QA Engineer'];
      const roleIndex = copycat.int(seed + '-role', { min: 0, max: roles.length - 1 });
      description = `Interview candidate for ${roles[roleIndex]} position`;
    } else if (title === 'Code Review') {
      const prNum = copycat.int(seed + '-pr', { min: 100, max: 999 });
      description = `Review PR #${prNum} with the team`;
    } else if (title === 'Project Kickoff') {
      const projects = ['Phoenix', 'Atlas', 'Nova', 'Titan', 'Horizon'];
      const projIndex = copycat.int(seed + '-proj', { min: 0, max: projects.length - 1 });
      title = `Project ${projects[projIndex]} Kickoff`;
      description = `Kickoff meeting for Project ${projects[projIndex]}`;
    }

    appointments.push({
      id: String(i + 1),
      title,
      description,
      date: dateStr,
      startTime,
      duration: appointmentType.duration,
      status,
      createdAt: now,
      updatedAt: now,
    });
  }

  // Sort by date and time
  appointments.sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) return dateCompare;
    return a.startTime.localeCompare(b.startTime);
  });

  // Re-assign IDs after sorting
  appointments.forEach((apt, index) => {
    apt.id = String(index + 1);
  });

  return appointments;
}

// Generate the database
const db = {
  appointments: generateSeedData(),
};

// Count stats
const stats = {
  total: db.appointments.length,
  scheduled: db.appointments.filter(a => a.status === 'scheduled').length,
  completed: db.appointments.filter(a => a.status === 'completed').length,
  cancelled: db.appointments.filter(a => a.status === 'cancelled').length,
};

// Write to db.json in the project root
const dbPath = path.join(__dirname, '..', 'db.json');
fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

console.log(`Generated db.json with ${stats.total} appointments`);
console.log(`  - Scheduled: ${stats.scheduled}`);
console.log(`  - Completed: ${stats.completed}`);
console.log(`  - Cancelled: ${stats.cancelled}`);
console.log(`File written to: ${dbPath}`);
