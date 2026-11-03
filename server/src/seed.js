import { exec, run, queryOne } from './db.js';
import { hashPassword } from './auth.js';

export function seedDatabase() {
  console.log('🌱 Starting database reset & seed...');

  // Clean existing data
  exec(`
    DELETE FROM join_requests;
    DELETE FROM club_announcements;
    DELETE FROM event_registrations;
    DELETE FROM events;
    DELETE FROM club_members;
    DELETE FROM clubs;
    DELETE FROM users;
    DELETE FROM sqlite_sequence WHERE name IN ('clubs', 'users', 'events', 'club_members', 'event_registrations', 'join_requests', 'club_announcements');
  `);

  const adminPass = hashPassword('admin123');
  const presPass = hashPassword('president123');
  const studPass = hashPassword('student123');

  // 1. Create Users
  const users = [
    { name: 'Dr. Alok Mathur (Dean)', email: 'admin@college.edu', password: adminPass, role: 'admin', dept: 'Administration', year: 'Faculty', roll: 'FAC001', phone: '+91 98231 00001' },
    
    // Official Club President Login Accounts
    { name: 'Aryan Sharma (President)', email: 'codecraft@college.edu', password: presPass, role: 'president', dept: 'Computer Science', year: '3rd Year', roll: '22CS104', phone: '+91 98231 11001' },
    { name: 'Sneha Patil (President)', email: 'robosapiens@college.edu', password: presPass, role: 'president', dept: 'Electronics & Robotics', year: '4th Year', roll: '21EC088', phone: '+91 98231 11002' },
    { name: 'Rohan Verma (President)', email: 'tarang@college.edu', password: presPass, role: 'president', dept: 'Information Technology', year: '3rd Year', roll: '22IT045', phone: '+91 98231 11003' },
    { name: 'Ananya Deshmukh (President)', email: 'zenith@college.edu', password: presPass, role: 'president', dept: 'Mechanical Engineering', year: '4th Year', roll: '21ME032', phone: '+91 98231 11004' },
    { name: 'Vikram Joshi (President)', email: 'ecell@college.edu', password: presPass, role: 'president', dept: 'Computer Science', year: '3rd Year', roll: '22CS155', phone: '+91 98231 11005' },

    // Personal Accounts
    { name: 'Aryan Sharma', email: 'aryan@college.edu', password: presPass, role: 'president', dept: 'Computer Science', year: '3rd Year', roll: '22CS104', phone: '+91 98231 11001' },
    { name: 'Sneha Patil', email: 'sneha@college.edu', password: presPass, role: 'president', dept: 'Electronics & Robotics', year: '4th Year', roll: '21EC088', phone: '+91 98231 11002' },
    { name: 'Rohan Verma', email: 'rohan@college.edu', password: presPass, role: 'president', dept: 'Information Technology', year: '3rd Year', roll: '22IT045', phone: '+91 98231 11003' },
    { name: 'Ananya Deshmukh', email: 'ananya@college.edu', password: presPass, role: 'president', dept: 'Mechanical Engineering', year: '4th Year', roll: '21ME032', phone: '+91 98231 11004' },
    { name: 'Vikram Joshi', email: 'vikram@college.edu', password: presPass, role: 'president', dept: 'Computer Science', year: '3rd Year', roll: '22CS155', phone: '+91 98231 11005' },

    // Students
    { name: 'Pooja Rao', email: 'pooja@college.edu', password: studPass, role: 'student', dept: 'Computer Science', year: '2nd Year', roll: '23CS201', phone: '+91 98231 22001' },
    { name: 'Rahul Mehta', email: 'rahul@college.edu', password: studPass, role: 'student', dept: 'Information Technology', year: '2nd Year', roll: '23IT102', phone: '+91 98231 22002' },
    { name: 'Tanvi Shah', email: 'tanvi@college.edu', password: studPass, role: 'student', dept: 'Electrical Engineering', year: '3rd Year', roll: '22EE041', phone: '+91 98231 22003' },
    { name: 'Aditya Kulkarni', email: 'aditya@college.edu', password: studPass, role: 'student', dept: 'Mechanical Engineering', year: '3rd Year', roll: '22ME078', phone: '+91 98231 22004' },
    { name: 'Priya Singh', email: 'priya@college.edu', password: studPass, role: 'student', dept: 'Computer Science', year: '1st Year', roll: '24CS055', phone: '+91 98231 22005' },
    { name: 'Devansh Nair', email: 'devansh@college.edu', password: studPass, role: 'student', dept: 'Civil Engineering', year: '2nd Year', roll: '23CE019', phone: '+91 98231 22006' }
  ];

  const userIds = {};
  for (const u of users) {
    const res = run(`
      INSERT INTO users (name, email, password, role, department, year, roll_no, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [u.name, u.email, u.password, u.role, u.dept, u.year, u.roll, u.phone]);
    userIds[u.email] = res.lastInsertRowid;
  }

  // 2. Create Clubs
  const clubs = [
    {
      name: 'CodeCraft - Computer Science & Coding Club',
      code: 'CODE_CRAFT',
      category: 'Technical',
      description: 'The premier software development and competitive coding hub of Sri Siddhartha School of Engineering. We host 24-hour hackathons, algorithmic coding sprints, open-source workshops, and web/app development masterclasses.',
      vision: 'To build a high-velocity developer culture on campus where every student crafts impactful, production-grade technology.',
      logo: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop&q=80',
      banner: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&auto=format&fit=crop&q=80',
      president_id: userIds['codecraft@college.edu'],
      faculty_advisor: 'Prof. S. K. Nair (Dept. of CSE)',
      meeting_schedule: 'Every Wednesday at 5:00 PM',
      meeting_venue: 'Turing Computer Lab, CS Block',
      social_links: JSON.stringify({ github: 'https://github.com/codecraft-college', instagram: 'https://instagram.com/codecraft_clg', website: 'https://codecraft.edu' })
    },
    {
      name: 'RoboSapiens - Robotics & Embedded Club',
      code: 'ROBO_SAPIENS',
      category: 'Technical',
      description: 'Engineering the future with autonomous robots, UAV drones, IoT sensors, and combat robots. We compete in national level robot fighting leagues and conduct micro-controller bootcamps.',
      vision: 'Hands-on hardware innovation turning schematics and code into autonomous machines.',
      logo: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=150&auto=format&fit=crop&q=80',
      banner: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?w=1200&auto=format&fit=crop&q=80',
      president_id: userIds['robosapiens@college.edu'],
      faculty_advisor: 'Dr. M. G. Rao (Dept. of ECE)',
      meeting_schedule: 'Every Friday at 4:30 PM',
      meeting_venue: 'Robotics & Makerspace Lab, Ground Floor',
      social_links: JSON.stringify({ instagram: 'https://instagram.com/robosapiens_clg', linkedin: 'https://linkedin.com/company/robosapiens' })
    },
    {
      name: 'Tarang - Cultural & Fine Arts Society',
      code: 'TARANG_CULTURAL',
      category: 'Cultural',
      description: 'The vibrant heart of campus expression! Encompassing live band performances, Indian & Western dance, theatre dramas, fine arts, photography, and hosting the annual cultural festival "Rhythm".',
      vision: 'Celebrating diversity, creativity, and the performing arts across all college branches.',
      logo: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=150&auto=format&fit=crop&q=80',
      banner: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200&auto=format&fit=crop&q=80',
      president_id: userIds['tarang@college.edu'],
      faculty_advisor: 'Prof. Meera Sen (Humanities)',
      meeting_schedule: 'Tuesday & Thursday at 5:00 PM',
      meeting_venue: 'Amphitheatre & Main Auditorium',
      social_links: JSON.stringify({ instagram: 'https://instagram.com/tarang_cultural', youtube: 'https://youtube.com/@tarang_clg' })
    },
    {
      name: 'Zenith - Sports & Athletics Federation',
      code: 'ZENITH_SPORTS',
      category: 'Sports',
      description: 'Driving college athleticism, teamwork, and wellness. We manage collegiate teams in Cricket, Football, Basketball, Badminton, Volleyball, and Chess, and host the annual inter-college athletic meet.',
      vision: 'Championing fitness, resilience, discipline, and sportsmanship on and off the field.',
      logo: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=150&auto=format&fit=crop&q=80',
      banner: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&auto=format&fit=crop&q=80',
      president_id: userIds['zenith@college.edu'],
      faculty_advisor: 'Coach Rajesh Thorat (Director of Physical Education)',
      meeting_schedule: 'Monday to Friday at 6:30 AM & 5:30 PM',
      meeting_venue: 'Sports Pavilion & Gymnasium',
      social_links: JSON.stringify({ instagram: 'https://instagram.com/zenith_sports_clg' })
    },
    {
      name: 'E-Cell - Entrepreneurship & Incubation Club',
      code: 'E_CELL',
      category: 'Innovation & E-Cell',
      description: 'Empowering student founders from ideation to venture funding. We organize Campus Shark Tank, startup pitch competitions, founder fireside chats, and venture mentorship.',
      vision: 'Fostering a student-led entrepreneurial ecosystem that turns college projects into thriving startups.',
      logo: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=150&auto=format&fit=crop&q=80',
      banner: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop&q=80',
      president_id: userIds['ecell@college.edu'],
      faculty_advisor: 'Dr. Rajiv Mehta (Dean of Innovation & Incubation)',
      meeting_schedule: 'Alternate Saturdays at 11:00 AM',
      meeting_venue: 'Startup Incubation Centre, Room 204',
      social_links: JSON.stringify({ linkedin: 'https://linkedin.com/company/ecell_clg', website: 'https://ecell.edu' })
    }
  ];

  const clubIds = {};
  for (const c of clubs) {
    const res = run(`
      INSERT INTO clubs (
        name, code, category, description, vision, logo, banner,
        president_id, faculty_advisor, meeting_schedule, meeting_venue, social_links
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      c.name, c.code, c.category, c.description, c.vision, c.logo, c.banner,
      c.president_id, c.faculty_advisor, c.meeting_schedule, c.meeting_venue, c.social_links
    ]);
    clubIds[c.code] = res.lastInsertRowid;
  }

  // 3. Populate Members for Clubs
  const members = [
    // CodeCraft Members
    { clubCode: 'CODE_CRAFT', userId: userIds['aryan@college.edu'], name: 'Aryan Sharma', email: 'aryan@college.edu', roll: '22CS104', dept: 'Computer Science', year: '3rd Year', role: 'President' },
    { clubCode: 'CODE_CRAFT', userId: userIds['rahul@college.edu'], name: 'Rahul Mehta', email: 'rahul@college.edu', roll: '23IT102', dept: 'Information Technology', year: '2nd Year', role: 'Tech Lead' },
    { clubCode: 'CODE_CRAFT', userId: userIds['priya@college.edu'], name: 'Priya Singh', email: 'priya@college.edu', roll: '24CS055', dept: 'Computer Science', year: '1st Year', role: 'Event Coordinator' },
    { clubCode: 'CODE_CRAFT', userId: userIds['pooja@college.edu'], name: 'Pooja Rao', email: 'pooja@college.edu', roll: '23CS201', dept: 'Computer Science', year: '2nd Year', role: 'Core Member' },
    { clubCode: 'CODE_CRAFT', userId: null, name: 'Siddharth Sen', email: 'siddharth@college.edu', roll: '22CS120', dept: 'Computer Science', year: '3rd Year', role: 'Vice President' },
    { clubCode: 'CODE_CRAFT', userId: null, name: 'Kavya Nair', email: 'kavya.n@college.edu', roll: '23CS040', dept: 'Computer Science', year: '2nd Year', role: 'Design Lead' },
    { clubCode: 'CODE_CRAFT', userId: null, name: 'Manish Tiwari', email: 'manish.t@college.edu', roll: '24IT012', dept: 'Information Technology', year: '1st Year', role: 'Volunteer' },

    // RoboSapiens Members
    { clubCode: 'ROBO_SAPIENS', userId: userIds['sneha@college.edu'], name: 'Sneha Patil', email: 'sneha@college.edu', roll: '21EC088', dept: 'Electronics & Robotics', year: '4th Year', role: 'President' },
    { clubCode: 'ROBO_SAPIENS', userId: userIds['tanvi@college.edu'], name: 'Tanvi Shah', email: 'tanvi@college.edu', roll: '22EE041', dept: 'Electrical Engineering', year: '3rd Year', role: 'Vice President' },
    { clubCode: 'ROBO_SAPIENS', userId: userIds['aditya@college.edu'], name: 'Aditya Kulkarni', email: 'aditya@college.edu', roll: '22ME078', dept: 'Mechanical Engineering', year: '3rd Year', role: 'Core Member' },
    { clubCode: 'ROBO_SAPIENS', userId: null, name: 'Karthik Raja', email: 'karthik.r@college.edu', roll: '23EC015', dept: 'Electronics Engineering', year: '2nd Year', role: 'Tech Lead' },
    { clubCode: 'ROBO_SAPIENS', userId: null, name: 'Simran Walia', email: 'simran.w@college.edu', roll: '24EE022', dept: 'Electrical Engineering', year: '1st Year', role: 'Volunteer' },

    // Tarang Members
    { clubCode: 'TARANG_CULTURAL', userId: userIds['rohan@college.edu'], name: 'Rohan Verma', email: 'rohan@college.edu', roll: '22IT045', dept: 'Information Technology', year: '3rd Year', role: 'President' },
    { clubCode: 'TARANG_CULTURAL', userId: null, name: 'Ishita Kapoor', email: 'ishita.k@college.edu', roll: '22CS082', dept: 'Computer Science', year: '3rd Year', role: 'Vice President' },
    { clubCode: 'TARANG_CULTURAL', userId: null, name: 'Arjun Das', email: 'arjun.das@college.edu', roll: '23CE044', dept: 'Civil Engineering', year: '2nd Year', role: 'Event Coordinator' },
    { clubCode: 'TARANG_CULTURAL', userId: null, name: 'Shreya Roy', email: 'shreya.roy@college.edu', roll: '24IT099', dept: 'Information Technology', year: '1st Year', role: 'PR & Media Head' },

    // Zenith Members
    { clubCode: 'ZENITH_SPORTS', userId: userIds['ananya@college.edu'], name: 'Ananya Deshmukh', email: 'ananya@college.edu', roll: '21ME032', dept: 'Mechanical Engineering', year: '4th Year', role: 'President' },
    { clubCode: 'ZENITH_SPORTS', userId: userIds['devansh@college.edu'], name: 'Devansh Nair', email: 'devansh@college.edu', roll: '23CE019', dept: 'Civil Engineering', year: '2nd Year', role: 'Core Member' },
    { clubCode: 'ZENITH_SPORTS', userId: null, name: 'Gurpreet Singh', email: 'gurpreet.s@college.edu', roll: '22ME110', dept: 'Mechanical Engineering', year: '3rd Year', role: 'Vice President' },

    // E-Cell Members
    { clubCode: 'E_CELL', userId: userIds['vikram@college.edu'], name: 'Vikram Joshi', email: 'vikram@college.edu', roll: '22CS155', dept: 'Computer Science', year: '3rd Year', role: 'President' },
    { clubCode: 'E_CELL', userId: null, name: 'Megha Bansal', email: 'megha.b@college.edu', roll: '22IT033', dept: 'Information Technology', year: '3rd Year', roll: '22IT033', dept: 'Information Technology', year: '3rd Year', role: 'Vice President' },
    { clubCode: 'E_CELL', userId: null, name: 'Varun Grover', email: 'varun.g@college.edu', roll: '23CS189', dept: 'Computer Science', year: '2nd Year', role: 'PR & Media Head' }
  ];

  for (const m of members) {
    run(`
      INSERT INTO club_members (club_id, user_id, name, email, roll_no, department, year, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')
    `, [clubIds[m.clubCode], m.userId, m.name, m.email, m.roll, m.dept, m.year, m.role]);
  }

  // 4. Create Exciting College Events
  const events = [
    {
      clubCode: 'CODE_CRAFT',
      title: 'HackCollege 2026: 24-Hour National Hackathon',
      category: 'Hackathon',
      description: 'College’s biggest hackathon! Build solutions for Smart Campus, Healthcare, EdTech, and Sustainability. Win prizes worth ₹1,50,000, internship opportunities, and certificates from top tech sponsors.',
      event_date: '2026-11-20',
      start_time: '09:00 AM',
      end_time: '09:00 AM (Next Day)',
      venue: 'Main Auditorium & Seminar Hall A',
      banner_image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&auto=format&fit=crop&q=80',
      max_capacity: 150,
      registration_fee: 0,
      registration_deadline: '2026-11-18',
      created_by: userIds['aryan@college.edu']
    },
    {
      clubCode: 'CODE_CRAFT',
      title: 'Generative AI & LLM Engineering Masterclass',
      category: 'Workshop',
      description: 'Hands-on practical workshop covering Google Gemini API, prompt design, RAG pipelines, and building autonomous agent workflows with real-time deployment.',
      event_date: '2026-11-12',
      start_time: '02:00 PM',
      end_time: '05:30 PM',
      venue: 'Computer Center Lab 4',
      banner_image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80',
      max_capacity: 60,
      registration_fee: 0,
      registration_deadline: '2026-11-11',
      created_by: userIds['aryan@college.edu']
    },
    {
      clubCode: 'ROBO_SAPIENS',
      title: 'RoboWars 2026: Battle of the Bots',
      category: 'Competition',
      description: 'Witness high-voltage robot warfare in our custom steel combat arena! Categories: 15kg Combat Bot, Line Follower Speed Challenge, and Obstacle Maze Solver.',
      event_date: '2026-11-25',
      start_time: '10:00 AM',
      end_time: '04:30 PM',
      venue: 'College Quadrangle Arena',
      banner_image: 'https://images.unsplash.com/photo-1563770660941-20978e870e26?w=1200&auto=format&fit=crop&q=80',
      max_capacity: 200,
      registration_fee: 100,
      registration_deadline: '2026-11-23',
      created_by: userIds['sneha@college.edu']
    },
    {
      clubCode: 'TARANG_CULTURAL',
      title: 'Rhythm 2026: Annual Inter-College Musical Fiesta',
      category: 'Cultural Fest',
      description: 'An evening of scintillating music, live acoustics, battle of the campus bands, and celebrity guest DJ performance. Food trucks, photobooths, and light shows!',
      event_date: '2026-12-05',
      start_time: '05:30 PM',
      end_time: '10:30 PM',
      venue: 'Open Air Amphitheatre',
      banner_image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80',
      max_capacity: 500,
      registration_fee: 0,
      registration_deadline: '2026-12-03',
      created_by: userIds['rohan@college.edu']
    },
    {
      clubCode: 'ZENITH_SPORTS',
      title: 'Campus Cricket Premier League (CPL) 2026',
      category: 'Sports Tournament',
      description: 'Inter-departmental T10 cricket tournament with 8 department teams battling for the coveted College Champions Trophy. Live scoring, commentator box, and player of the match awards.',
      event_date: '2026-11-15',
      start_time: '08:30 AM',
      end_time: '06:00 PM',
      venue: 'Main College Sports Ground',
      banner_image: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200&auto=format&fit=crop&q=80',
      max_capacity: 120,
      registration_fee: 0,
      registration_deadline: '2026-11-13',
      created_by: userIds['ananya@college.edu']
    },
    {
      clubCode: 'E_CELL',
      title: 'Campus Shark Tank & Venture Pitch Day',
      category: 'Seminar',
      description: 'Pitch your breakthrough startup idea in front of venture capitalists and angel alumni. ₹3 Lakh seed grant pool for top 3 innovative prototypes.',
      event_date: '2026-11-28',
      start_time: '11:00 AM',
      end_time: '03:30 PM',
      venue: 'Auditorium Conference Hall B',
      banner_image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1200&auto=format&fit=crop&q=80',
      max_capacity: 100,
      registration_fee: 0,
      registration_deadline: '2026-11-26',
      created_by: userIds['vikram@college.edu']
    }
  ];

  const eventIds = [];
  for (const ev of events) {
    const res = run(`
      INSERT INTO events (
        club_id, title, category, description, event_date, start_time, end_time,
        venue, banner_image, max_capacity, registration_fee, registration_deadline,
        created_by, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'upcoming')
    `, [
      clubIds[ev.clubCode], ev.title, ev.category, ev.description, ev.event_date,
      ev.start_time, ev.end_time, ev.venue, ev.banner_image, ev.max_capacity,
      ev.registration_fee, ev.registration_deadline, ev.created_by
    ]);
    eventIds.push({ id: res.lastInsertRowid, title: ev.title, clubCode: ev.clubCode });
  }

  const userByEmail = {};
  for (const u of users) {
    userByEmail[u.email] = u;
  }

  // 5. Create Sample Event Registrations
  const sampleRegistrations = [
    { eventIndex: 0, student: userByEmail['pooja@college.edu'], code: 'CAMPUS-1-102941', status: 'registered' }, // Pooja registered for HackCollege
    { eventIndex: 0, student: userByEmail['rahul@college.edu'], code: 'CAMPUS-1-849204', status: 'registered' }, // Rahul registered for HackCollege
    { eventIndex: 0, student: userByEmail['tanvi@college.edu'], code: 'CAMPUS-1-392019', status: 'registered' }, // Tanvi registered for HackCollege
    { eventIndex: 1, student: userByEmail['pooja@college.edu'], code: 'CAMPUS-2-583921', status: 'attended' },   // Pooja attended AI Workshop
    { eventIndex: 1, student: userByEmail['aditya@college.edu'], code: 'CAMPUS-2-948102', status: 'registered' }, // Aditya registered for AI Workshop
    { eventIndex: 2, student: userByEmail['pooja@college.edu'], code: 'CAMPUS-3-481920', status: 'registered' }, // Pooja registered for RoboWars
    { eventIndex: 3, student: userByEmail['pooja@college.edu'], code: 'CAMPUS-4-772910', status: 'registered' }, // Pooja registered for Rhythm Fiesta
    { eventIndex: 4, student: userByEmail['rahul@college.edu'], code: 'CAMPUS-5-661928', status: 'registered' }  // Rahul registered for CPL
  ];

  for (const reg of sampleRegistrations) {
    const ev = eventIds[reg.eventIndex];
    if (ev) {
      run(`
        INSERT INTO event_registrations (
          event_id, student_id, student_name, student_email, roll_no, department, year, phone, ticket_code, attendance_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        ev.id,
        userIds[reg.student.email],
        reg.student.name,
        reg.student.email,
        reg.student.roll,
        reg.student.dept,
        reg.student.year,
        reg.student.phone,
        reg.code,
        reg.status
      ]);
    }
  }

  // 6. Club Announcements
  const announcements = [
    {
      clubCode: 'CODE_CRAFT',
      title: '🚀 HackCollege 2026 Problem Statements Released!',
      content: 'The official tracks and problem statements for HackCollege have been uploaded on our portal. Team lead briefing will be on Nov 18 via Google Meet.',
      is_pinned: 1,
      authorId: userIds['aryan@college.edu']
    },
    {
      clubCode: 'CODE_CRAFT',
      title: 'Weekly Problem Solving Session',
      content: 'Join us this Wednesday 5 PM in Turing Lab for dynamic programming and graph algorithms practice.',
      is_pinned: 0,
      authorId: userIds['aryan@college.edu']
    },
    {
      clubCode: 'ROBO_SAPIENS',
      title: '⚡ Arduino & Raspberry Pi Component Kits Available',
      content: 'Members participating in the RoboWars arena can collect chassis components and motors from the lab between 4 PM to 6 PM.',
      is_pinned: 1,
      authorId: userIds['sneha@college.edu']
    },
    {
      clubCode: 'TARANG_CULTURAL',
      title: 'Auditions for College Western & Classical Bands',
      content: 'Calling vocalists, guitarists, drummers, and keyboardists! Auditions open this Thursday at the auditorium.',
      is_pinned: 1,
      authorId: userIds['rohan@college.edu']
    }
  ];

  for (const a of announcements) {
    run(`
      INSERT INTO club_announcements (club_id, title, content, is_pinned, created_by)
      VALUES (?, ?, ?, ?, ?)
    `, [clubIds[a.clubCode], a.title, a.content, a.is_pinned, a.authorId]);
  }

  // 7. Sample Join Requests
  const joinReqs = [
    {
      clubCode: 'ROBO_SAPIENS',
      student: userByEmail['pooja@college.edu'], // Pooja Rao wants to join RoboSapiens
      reason: 'I am passionate about embedded software and autonomous navigation. I have experience with C++ and ROS.',
      skills: 'C++, Python, OpenCV, Arduino',
      status: 'pending'
    },
    {
      clubCode: 'E_CELL',
      student: userByEmail['rahul@college.edu'], // Rahul Mehta wants to join E-Cell
      reason: 'I am working on an EdTech platform and want to learn about seed fundraising and marketing.',
      skills: 'Product Design, Pitch Deck, Business Strategy',
      status: 'pending'
    }
  ];

  for (const j of joinReqs) {
    run(`
      INSERT INTO join_requests (club_id, student_id, student_name, student_email, department, year, reason, skills, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      clubIds[j.clubCode],
      userIds[j.student.email],
      j.student.name,
      j.student.email,
      j.student.dept,
      j.student.year,
      j.reason,
      j.skills,
      j.status
    ]);
  }

  console.log('✅ Database successfully seeded with 5 clubs, 12 users, 18 members, 6 events, and registrations!');
}

// Run directly if invoked from command line
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  seedDatabase();
}
