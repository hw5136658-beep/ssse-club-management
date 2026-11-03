import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { queryOne } from './db.js';

export const JWT_SECRET = process.env.JWT_SECRET || 'campus-clubs-secret-key-2026';

export function hashPassword(password) {
  return bcrypt.hashSync(password, 10);
}

export function comparePassword(password, hash) {
  return bcrypt.compareSync(password, hash);
}

export function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = queryOne('SELECT id, name, email, role, department, year, roll_no, avatar, phone FROM users WHERE id = ?', [decoded.id]);
    
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

// Optional auth - populates req.user if token is present, continues anyway if not
export function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = queryOne('SELECT id, name, email, role, department, year, roll_no, avatar, phone FROM users WHERE id = ?', [decoded.id]);
    if (user) {
      req.user = user;
    }
  } catch (err) {
    // Ignore invalid token in optional auth
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (req.user.role === 'admin' || roles.includes(req.user.role)) {
      return next();
    }
    return res.status(403).json({ error: 'Forbidden: Insufficient privileges' });
  };
}

export function canManageClub(user, clubId) {
  if (!user || !clubId) return false;
  if (user.role === 'admin') return true;
  
  if (user.role === 'president') {
    const club = queryOne('SELECT id, code, president_id FROM clubs WHERE id = ?', [clubId]);
    if (!club) return false;

    // 1. Direct match by president_id
    if (club.president_id && Number(club.president_id) === Number(user.id)) {
      return true;
    }

    // 2. Member match: listed as 'President' in club_members for this club
    const memberPres = queryOne(`
      SELECT id FROM club_members 
      WHERE club_id = ? AND (user_id = ? OR LOWER(email) = ?) AND LOWER(role) = 'president'
    `, [clubId, user.id, (user.email || '').toLowerCase().trim()]);
    if (memberPres) return true;

    // 3. Email alias match: e.g. tarang@college.edu manages TARANG_CULTURAL
    const userPrefix = (user.email || '').toLowerCase().replace(/@.*$/, '').replace(/[^a-z0-9]/g, '');
    const codeClean = (club.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (userPrefix && (codeClean.startsWith(userPrefix) || userPrefix.startsWith(codeClean))) {
      return true;
    }
  }

  return false;
}
