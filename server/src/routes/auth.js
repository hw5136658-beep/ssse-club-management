import express from 'express';
import { queryOne, queryAll, run } from '../db.js';
import { hashPassword, comparePassword, generateToken, authenticateToken, canManageClub } from '../auth.js';

const router = express.Router();

// Register new user
router.post('/register', (req, res) => {
  try {
    const { name, email, password, role = 'student', department, year, roll_no, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existing = queryOne('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    const validRoles = ['admin', 'president', 'student'];
    const assignedRole = validRoles.includes(role) ? role : 'student';
    const hashedPassword = hashPassword(password);

    const result = run(`
      INSERT INTO users (name, email, password, role, department, year, roll_no, phone)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [name.trim(), email.toLowerCase().trim(), hashedPassword, assignedRole, department || '', year || '', roll_no || '', phone || '']);

    const user = queryOne('SELECT id, name, email, role, department, year, roll_no, avatar, phone FROM users WHERE id = ?', [result.lastInsertRowid]);
    const token = generateToken(user);

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ error: 'Failed to register user' });
  }
});

// Login
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const cleanInput = (email || '').toLowerCase().trim();
    const cleanPrefix = cleanInput.replace(/@.*$/, '').replace(/[^a-z0-9]/g, '');

    // 1. Exact match by email in users table
    let user = queryOne('SELECT * FROM users WHERE LOWER(email) = ?', [cleanInput]);

    // 2. Prefix match by email (e.g. 'aryan', 'sneha', 'admin')
    if (!user && cleanPrefix) {
      user = queryOne('SELECT * FROM users WHERE LOWER(email) LIKE ?', [`${cleanPrefix}@%`]);
    }

    // 3. Match against clubs by code, code without underscores, code prefix, or club name
    if (!user && cleanPrefix) {
      const club = queryOne(`
        SELECT president_id FROM clubs 
        WHERE LOWER(code) = ? 
           OR UPPER(code) = ? 
           OR REPLACE(LOWER(code), '_', '') = ?
           OR REPLACE(LOWER(code), '_', '') LIKE ?
           OR LOWER(code) LIKE ?
           OR LOWER(name) LIKE ?
        LIMIT 1
      `, [
        cleanInput, 
        cleanInput.toUpperCase(), 
        cleanPrefix,
        `${cleanPrefix}%`,
        `%${cleanPrefix}%`,
        `%${cleanPrefix}%`
      ]);
      if (club && club.president_id) {
        user = queryOne('SELECT * FROM users WHERE id = ?', [club.president_id]);
      }
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid email, club username or password' });
    }

    if (!comparePassword(password, user.password)) {
      return res.status(401).json({ error: 'Invalid email, club username or password' });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      year: user.year,
      roll_no: user.roll_no,
      avatar: user.avatar,
      phone: user.phone
    };

    // Fetch managed clubs properly for president vs admin
    let managedClubs = [];
    if (user.role === 'president') {
      const allClubs = queryAll('SELECT id, name, code, category, logo, president_id FROM clubs ORDER BY name ASC');
      managedClubs = allClubs.filter(c => canManageClub(user, c.id));
    } else if (user.role === 'admin') {
      managedClubs = queryAll('SELECT id, name, code, category, logo, president_id FROM clubs ORDER BY name ASC');
    }

    const token = generateToken(safeUser);

    return res.json({
      message: 'Login successful',
      token,
      user: {
        ...safeUser,
        managedClubs
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Failed to process login' });
  }
});

// Get current user profile
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = req.user;
    let managedClubs = [];
    if (user.role === 'president') {
      const allClubs = queryAll('SELECT id, name, code, category, logo, president_id FROM clubs ORDER BY name ASC');
      managedClubs = allClubs.filter(c => canManageClub(user, c.id));
    } else if (user.role === 'admin') {
      managedClubs = queryAll('SELECT id, name, code, category, logo, president_id FROM clubs ORDER BY name ASC');
    }

    return res.json({
      user: {
        ...user,
        managedClubs
      }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// 1-Click Demo Account Quick Switch
router.post('/demo-switch', (req, res) => {
  try {
    const { role, clubCode } = req.body;
    let user;

    if (role === 'admin') {
      user = queryOne("SELECT * FROM users WHERE role = 'admin' LIMIT 1");
    } else if (role === 'president' && clubCode) {
      const club = queryOne("SELECT president_id FROM clubs WHERE code = ?", [clubCode]);
      if (club && club.president_id) {
        user = queryOne("SELECT * FROM users WHERE id = ?", [club.president_id]);
      }
    } else if (role === 'president') {
      user = queryOne("SELECT * FROM users WHERE role = 'president' LIMIT 1");
    } else {
      user = queryOne("SELECT * FROM users WHERE role = 'student' LIMIT 1");
    }

    if (!user) {
      return res.status(404).json({ error: 'Demo account not found' });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      year: user.year,
      roll_no: user.roll_no,
      avatar: user.avatar,
      phone: user.phone
    };

    let managedClubs = [];
    if (user.role === 'president') {
      managedClubs = queryAll('SELECT id, name, code, category, logo FROM clubs WHERE president_id = ?', [user.id]);
    } else if (user.role === 'admin') {
      managedClubs = queryAll('SELECT id, name, code, category, logo FROM clubs');
    }

    const token = generateToken(safeUser);

    return res.json({
      message: `Switched to ${safeUser.name} (${safeUser.role.toUpperCase()})`,
      token,
      user: {
        ...safeUser,
        managedClubs
      }
    });
  } catch (err) {
    return res.status(500).json({ error: 'Demo switch failed' });
  }
});

// List users (e.g. to assign president or add members)
router.get('/users', authenticateToken, (req, res) => {
  try {
    const { search, role } = req.query;
    let sql = 'SELECT id, name, email, role, department, year, roll_no FROM users WHERE 1=1';
    const params = [];

    if (role) {
      sql += ' AND role = ?';
      params.push(role);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR email LIKE ? OR roll_no LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY name ASC LIMIT 50';
    const users = queryAll(sql, params);
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
});

export default router;
