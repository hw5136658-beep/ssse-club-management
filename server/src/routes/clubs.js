import express from 'express';
import { queryOne, queryAll, run } from '../db.js';
import { authenticateToken, optionalAuth, requireRole, canManageClub, hashPassword } from '../auth.js';

const router = express.Router();

// List all clubs
router.get('/', optionalAuth, (req, res) => {
  try {
    const { category, search, status } = req.query;
    let sql = `
      SELECT 
        c.*,
        u.name AS president_name,
        u.email AS president_email,
        u.phone AS president_phone,
        u.avatar AS president_avatar,
        (SELECT COUNT(*) FROM club_members m WHERE m.club_id = c.id AND m.status = 'active') AS member_count,
        (SELECT COUNT(*) FROM events e WHERE e.club_id = c.id AND e.status = 'upcoming') AS upcoming_events_count
      FROM clubs c
      LEFT JOIN users u ON c.president_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      sql += ' AND c.status = ?';
      params.push(status);
    }
    if (category && category !== 'All') {
      sql += ' AND c.category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (c.name LIKE ? OR c.code LIKE ? OR c.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY c.name ASC';
    const clubs = queryAll(sql, params);

    // Parse social_links JSON safely
    const formatted = clubs.map(club => {
      let socials = {};
      try {
        socials = JSON.parse(club.social_links || '{}');
      } catch (e) {
        socials = {};
      }
      return {
        ...club,
        social_links: socials
      };
    });

    return res.json(formatted);
  } catch (err) {
    console.error('Fetch clubs error:', err);
    return res.status(500).json({ error: 'Failed to fetch clubs' });
  }
});

// Admin Only: Get all clubs with their president login credentials
router.get('/credentials', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const clubs = queryAll(`
      SELECT 
        c.id, c.name, c.code, c.category, c.status, c.logo, c.president_id,
        u.name AS president_name,
        u.email AS president_email,
        u.phone AS president_phone,
        u.department AS president_department
      FROM clubs c
      LEFT JOIN users u ON c.president_id = u.id
      ORDER BY c.name ASC
    `);

    return res.json(clubs);
  } catch (err) {
    console.error('Fetch credentials error:', err);
    return res.status(500).json({ error: 'Failed to fetch club credentials' });
  }
});

// Admin Only: Set / Update login credentials and password for a particular club
router.put('/:id/credentials', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const clubId = req.params.id;
    const { president_name, president_email, password, phone, department } = req.body;

    if (!president_name || !president_email) {
      return res.status(400).json({ error: 'President name and login email are required' });
    }

    const club = queryOne('SELECT * FROM clubs WHERE id = ?', [clubId]);
    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    const cleanEmail = president_email.toLowerCase().trim();
    let existingUser = queryOne('SELECT * FROM users WHERE email = ?', [cleanEmail]);

    let presidentUserId;

    if (existingUser) {
      // Update existing user
      presidentUserId = existingUser.id;
      if (password && password.trim()) {
        const hashed = hashPassword(password.trim());
        run(`
          UPDATE users SET name = ?, password = ?, role = 'president', phone = ?, department = ?
          WHERE id = ?
        `, [president_name.trim(), hashed, phone || existingUser.phone || '', department || existingUser.department || '', presidentUserId]);
      } else {
        run(`
          UPDATE users SET name = ?, role = 'president', phone = ?, department = ?
          WHERE id = ?
        `, [president_name.trim(), phone || existingUser.phone || '', department || existingUser.department || '', presidentUserId]);
      }
    } else {
      // Create new user for this club
      const userPassword = password && password.trim() ? password.trim() : 'president123';
      const hashed = hashPassword(userPassword);
      const resUser = run(`
        INSERT INTO users (name, email, password, role, department, phone)
        VALUES (?, ?, ?, 'president', ?, ?)
      `, [president_name.trim(), cleanEmail, hashed, department || 'General', phone || '']);
      presidentUserId = resUser.lastInsertRowid;
    }

    // Link president to club
    run('UPDATE clubs SET president_id = ? WHERE id = ?', [presidentUserId, clubId]);

    // Ensure member record exists as President in club_members
    const existingMem = queryOne('SELECT id FROM club_members WHERE club_id = ? AND (user_id = ? OR email = ?)', [clubId, presidentUserId, cleanEmail]);
    if (existingMem) {
      run("UPDATE club_members SET role = 'President', name = ?, email = ? WHERE id = ?", [president_name.trim(), cleanEmail, existingMem.id]);
    } else {
      run(`
        INSERT INTO club_members (club_id, user_id, name, email, roll_no, department, year, role, status)
        VALUES (?, ?, ?, ?, 'PRES-01', ?, 'Final Year', 'President', 'active')
      `, [clubId, presidentUserId, president_name.trim(), cleanEmail, department || 'N/A']);
    }

    return res.json({
      message: `Login credentials updated for ${club.name}`,
      president: {
        id: presidentUserId,
        name: president_name.trim(),
        email: cleanEmail
      }
    });
  } catch (err) {
    console.error('Update club credentials error:', err);
    return res.status(500).json({ error: 'Failed to update club credentials' });
  }
});

// Get single club details
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const clubId = req.params.id;
    const club = queryOne(`
      SELECT 
        c.*,
        u.name AS president_name,
        u.email AS president_email,
        u.phone AS president_phone,
        u.avatar AS president_avatar,
        (SELECT COUNT(*) FROM club_members m WHERE m.club_id = c.id AND m.status = 'active') AS member_count,
        (SELECT COUNT(*) FROM events e WHERE e.club_id = c.id AND e.status = 'upcoming') AS upcoming_events_count
      FROM clubs c
      LEFT JOIN users u ON c.president_id = u.id
      WHERE c.id = ?
    `, [clubId]);

    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    let socials = {};
    try {
      socials = JSON.parse(club.social_links || '{}');
    } catch (e) {
      socials = {};
    }

    // Fetch upcoming events for this club
    const events = queryAll(`
      SELECT e.*,
        (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id) AS registered_count
      FROM events e
      WHERE e.club_id = ?
      ORDER BY e.event_date ASC, e.start_time ASC
    `, [clubId]);

    // Fetch announcements
    const announcements = queryAll(`
      SELECT a.*, u.name as author_name
      FROM club_announcements a
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.club_id = ?
      ORDER BY a.is_pinned DESC, a.created_at DESC
    `, [clubId]);

    // Check if logged in user is member or president
    let userMembership = null;
    let isPresidentOrAdmin = false;
    if (req.user) {
      isPresidentOrAdmin = canManageClub(req.user, clubId);
      userMembership = queryOne(`
        SELECT * FROM club_members 
        WHERE club_id = ? AND (user_id = ? OR email = ?)
      `, [clubId, req.user.id, req.user.email]);
    }

    return res.json({
      ...club,
      social_links: socials,
      events,
      announcements,
      userMembership,
      isPresidentOrAdmin
    });
  } catch (err) {
    console.error('Fetch club details error:', err);
    return res.status(500).json({ error: 'Failed to fetch club details' });
  }
});

// Admin Only: Create new club
router.post('/', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const {
      name,
      code,
      category,
      description,
      vision,
      logo,
      banner,
      president_id,
      president_name,
      president_email,
      president_password,
      faculty_advisor,
      meeting_schedule,
      meeting_venue,
      social_links
    } = req.body;

    if (!name || !code || !category || !description) {
      return res.status(400).json({ error: 'Name, code, category, and description are required' });
    }

    const existing = queryOne('SELECT id FROM clubs WHERE code = ?', [code.toUpperCase().trim()]);
    if (existing) {
      return res.status(409).json({ error: 'Club with this code already exists' });
    }

    let assignedPresidentId = president_id || null;

    // If new president credentials provided directly:
    if (president_name && president_email) {
      const cleanEmail = president_email.toLowerCase().trim();
      let user = queryOne('SELECT id FROM users WHERE email = ?', [cleanEmail]);
      if (user) {
        assignedPresidentId = user.id;
        run("UPDATE users SET role = 'president', name = ? WHERE id = ?", [president_name.trim(), assignedPresidentId]);
        if (president_password && president_password.trim()) {
          run("UPDATE users SET password = ? WHERE id = ?", [hashPassword(president_password.trim()), assignedPresidentId]);
        }
      } else {
        const pass = president_password && president_password.trim() ? president_password.trim() : 'president123';
        const resUser = run(`
          INSERT INTO users (name, email, password, role, department)
          VALUES (?, ?, ?, 'president', 'Administration')
        `, [president_name.trim(), cleanEmail, hashPassword(pass)]);
        assignedPresidentId = resUser.lastInsertRowid;
      }
    }

    const socialsStr = typeof social_links === 'object' ? JSON.stringify(social_links) : (social_links || '{}');

    const result = run(`
      INSERT INTO clubs (
        name, code, category, description, vision, logo, banner,
        president_id, faculty_advisor, meeting_schedule, meeting_venue, social_links
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      name.trim(),
      code.toUpperCase().trim(),
      category.trim(),
      description.trim(),
      vision || '',
      logo || '',
      banner || '',
      assignedPresidentId,
      faculty_advisor || '',
      meeting_schedule || '',
      meeting_venue || '',
      socialsStr
    ]);

    const newClubId = result.lastInsertRowid;

    if (assignedPresidentId) {
      const presUser = queryOne('SELECT * FROM users WHERE id = ?', [assignedPresidentId]);
      if (presUser) {
        run(`
          INSERT INTO club_members (club_id, user_id, name, email, roll_no, department, year, role)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'President')
        `, [newClubId, presUser.id, presUser.name, presUser.email, presUser.roll_no || 'PRES-01', presUser.department || 'N/A', presUser.year || 'Final Year']);
      }
    }

    const created = queryOne('SELECT * FROM clubs WHERE id = ?', [newClubId]);
    return res.status(201).json({ message: 'Club created successfully with assigned president login', club: created });
  } catch (err) {
    console.error('Create club error:', err);
    return res.status(500).json({ error: 'Failed to create club' });
  }
});

// Update club: Admin or Club President
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const clubId = req.params.id;
    if (!canManageClub(req.user, clubId)) {
      return res.status(403).json({ error: 'You do not have permission to manage this club' });
    }

    const existing = queryOne('SELECT * FROM clubs WHERE id = ?', [clubId]);
    if (!existing) {
      return res.status(404).json({ error: 'Club not found' });
    }

    const {
      name,
      category,
      description,
      vision,
      logo,
      banner,
      faculty_advisor,
      meeting_schedule,
      meeting_venue,
      social_links,
      president_id,
      status
    } = req.body;

    const socialsStr = typeof social_links === 'object' ? JSON.stringify(social_links) : (social_links !== undefined ? social_links : existing.social_links);

    let updatedPresidentId = existing.president_id;
    let updatedStatus = existing.status;
    if (req.user.role === 'admin') {
      if (president_id !== undefined) updatedPresidentId = president_id;
      if (status !== undefined) updatedStatus = status;

      if (president_id && president_id !== existing.president_id) {
        run("UPDATE users SET role = 'president' WHERE id = ? AND role = 'student'", [president_id]);
        const presUser = queryOne('SELECT * FROM users WHERE id = ?', [president_id]);
        if (presUser) {
          const existingMem = queryOne('SELECT id FROM club_members WHERE club_id = ? AND (user_id = ? OR email = ?)', [clubId, presUser.id, presUser.email]);
          if (existingMem) {
            run("UPDATE club_members SET role = 'President' WHERE id = ?", [existingMem.id]);
          } else {
            run(`
              INSERT INTO club_members (club_id, user_id, name, email, roll_no, department, year, role)
              VALUES (?, ?, ?, ?, ?, ?, ?, 'President')
            `, [clubId, presUser.id, presUser.name, presUser.email, presUser.roll_no || 'N/A', presUser.department || 'N/A', presUser.year || 'Final Year']);
          }
        }
      }
    }

    run(`
      UPDATE clubs SET
        name = ?,
        category = ?,
        description = ?,
        vision = ?,
        logo = ?,
        banner = ?,
        faculty_advisor = ?,
        meeting_schedule = ?,
        meeting_venue = ?,
        social_links = ?,
        president_id = ?,
        status = ?
      WHERE id = ?
    `, [
      name || existing.name,
      category || existing.category,
      description || existing.description,
      vision !== undefined ? vision : existing.vision,
      logo !== undefined ? logo : existing.logo,
      banner !== undefined ? banner : existing.banner,
      faculty_advisor !== undefined ? faculty_advisor : existing.faculty_advisor,
      meeting_schedule !== undefined ? meeting_schedule : existing.meeting_schedule,
      meeting_venue !== undefined ? meeting_venue : existing.meeting_venue,
      socialsStr,
      updatedPresidentId,
      updatedStatus,
      clubId
    ]);

    const updated = queryOne('SELECT * FROM clubs WHERE id = ?', [clubId]);
    return res.json({ message: 'Club updated successfully', club: updated });
  } catch (err) {
    console.error('Update club error:', err);
    return res.status(500).json({ error: 'Failed to update club' });
  }
});

// Admin Only: Delete club
router.delete('/:id', authenticateToken, requireRole('admin'), (req, res) => {
  try {
    const clubId = req.params.id;
    const existing = queryOne('SELECT * FROM clubs WHERE id = ?', [clubId]);
    if (!existing) {
      return res.status(404).json({ error: 'Club not found' });
    }

    run('DELETE FROM clubs WHERE id = ?', [clubId]);
    return res.json({ message: `Club "${existing.name}" deleted successfully` });
  } catch (err) {
    console.error('Delete club error:', err);
    return res.status(500).json({ error: 'Failed to delete club' });
  }
});

export default router;
