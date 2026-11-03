import express from 'express';
import { queryOne, queryAll, run } from '../db.js';
import { authenticateToken, optionalAuth, canManageClub } from '../auth.js';

const router = express.Router({ mergeParams: true });

// Get members of a club
router.get('/', optionalAuth, (req, res) => {
  try {
    const { clubId } = req.params;
    const { search, role, status } = req.query;

    let sql = `
      SELECT m.*, u.avatar
      FROM club_members m
      LEFT JOIN users u ON m.user_id = u.id
      WHERE m.club_id = ?
    `;
    const params = [clubId];

    if (status) {
      sql += ' AND m.status = ?';
      params.push(status);
    }
    if (role && role !== 'All') {
      sql += ' AND m.role = ?';
      params.push(role);
    }
    if (search) {
      sql += ' AND (m.name LIKE ? OR m.email LIKE ? OR m.roll_no LIKE ? OR m.department LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Custom ordering so Leadership appears first
    sql += `
      ORDER BY 
        CASE m.role
          WHEN 'President' THEN 1
          WHEN 'Vice President' THEN 2
          WHEN 'Tech Lead' THEN 3
          WHEN 'Event Coordinator' THEN 4
          WHEN 'Core Member' THEN 5
          WHEN 'Design Lead' THEN 6
          WHEN 'PR & Media Head' THEN 7
          WHEN 'Volunteer' THEN 8
          ELSE 9
        END,
        m.name ASC
    `;

    const members = queryAll(sql, params);
    return res.json(members);
  } catch (err) {
    console.error('Fetch members error:', err);
    return res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// Add new member to club (President or Admin)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { clubId } = req.params;
    if (!canManageClub(req.user, clubId)) {
      return res.status(403).json({ error: 'Only the club president or college admin can add members' });
    }

    const { name, email, roll_no, department, year, role = 'Member', user_id } = req.body;

    if (!name || !email || !roll_no || !department) {
      return res.status(400).json({ error: 'Name, email, roll number, and department are required' });
    }

    // Check if member already in club
    const existing = queryOne('SELECT id FROM club_members WHERE club_id = ? AND (email = ? OR roll_no = ?)', [
      clubId, email.toLowerCase().trim(), roll_no.trim()
    ]);

    if (existing) {
      return res.status(409).json({ error: 'Member with this email or roll number already belongs to this club' });
    }

    // Check if user exists in users table to link user_id
    let linkedUserId = user_id;
    if (!linkedUserId) {
      const foundUser = queryOne('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
      if (foundUser) {
        linkedUserId = foundUser.id;
      }
    }

    const result = run(`
      INSERT INTO club_members (club_id, user_id, name, email, roll_no, department, year, role, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')
    `, [
      clubId,
      linkedUserId || null,
      name.trim(),
      email.toLowerCase().trim(),
      roll_no.trim(),
      department.trim(),
      year || '1st Year',
      role
    ]);

    const created = queryOne('SELECT * FROM club_members WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json({ message: 'Member added successfully', member: created });
  } catch (err) {
    console.error('Add member error:', err);
    return res.status(500).json({ error: 'Failed to add member' });
  }
});

// Edit member (President or Admin)
router.put('/:memberId', authenticateToken, (req, res) => {
  try {
    const { clubId, memberId } = req.params;
    if (!canManageClub(req.user, clubId)) {
      return res.status(403).json({ error: 'Only the club president or college admin can edit members' });
    }

    const existing = queryOne('SELECT * FROM club_members WHERE id = ? AND club_id = ?', [memberId, clubId]);
    if (!existing) {
      return res.status(404).json({ error: 'Member not found in this club' });
    }

    const { name, email, roll_no, department, year, role, status } = req.body;

    run(`
      UPDATE club_members SET
        name = ?,
        email = ?,
        roll_no = ?,
        department = ?,
        year = ?,
        role = ?,
        status = ?
      WHERE id = ? AND club_id = ?
    `, [
      name !== undefined ? name.trim() : existing.name,
      email !== undefined ? email.toLowerCase().trim() : existing.email,
      roll_no !== undefined ? roll_no.trim() : existing.roll_no,
      department !== undefined ? department.trim() : existing.department,
      year !== undefined ? year : existing.year,
      role !== undefined ? role : existing.role,
      status !== undefined ? status : existing.status,
      memberId,
      clubId
    ]);

    const updated = queryOne('SELECT * FROM club_members WHERE id = ?', [memberId]);
    return res.json({ message: 'Member updated successfully', member: updated });
  } catch (err) {
    console.error('Update member error:', err);
    return res.status(500).json({ error: 'Failed to update member' });
  }
});

// Remove member from club (President or Admin)
router.delete('/:memberId', authenticateToken, (req, res) => {
  try {
    const { clubId, memberId } = req.params;
    if (!canManageClub(req.user, clubId)) {
      return res.status(403).json({ error: 'Only the club president or college admin can remove members' });
    }

    const existing = queryOne('SELECT * FROM club_members WHERE id = ? AND club_id = ?', [memberId, clubId]);
    if (!existing) {
      return res.status(404).json({ error: 'Member not found' });
    }

    run('DELETE FROM club_members WHERE id = ? AND club_id = ?', [memberId, clubId]);
    return res.json({ message: `Member "${existing.name}" removed successfully` });
  } catch (err) {
    console.error('Delete member error:', err);
    return res.status(500).json({ error: 'Failed to remove member' });
  }
});

export default router;
