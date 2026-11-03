import express from 'express';
import { queryOne, queryAll, run } from '../db.js';
import { authenticateToken, canManageClub } from '../auth.js';

const router = express.Router({ mergeParams: true });

// Apply to join a club (Student)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { clubId } = req.params;
    const user = req.user;
    const { reason, skills, department = user.department, year = user.year } = req.body;

    // Check if already a member
    const existingMember = queryOne('SELECT id FROM club_members WHERE club_id = ? AND (user_id = ? OR email = ?)', [
      clubId, user.id, user.email
    ]);
    if (existingMember) {
      return res.status(400).json({ error: 'You are already a member of this club!' });
    }

    // Check if pending request exists
    const existingRequest = queryOne("SELECT * FROM join_requests WHERE club_id = ? AND student_id = ? AND status = 'pending'", [
      clubId, user.id
    ]);
    if (existingRequest) {
      return res.status(409).json({ error: 'You already have a pending membership application for this club' });
    }

    const result = run(`
      INSERT INTO join_requests (club_id, student_id, student_name, student_email, department, year, reason, skills, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `, [
      clubId,
      user.id,
      user.name,
      user.email,
      department || 'N/A',
      year || 'N/A',
      reason || '',
      skills || ''
    ]);

    const created = queryOne('SELECT * FROM join_requests WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json({ message: 'Application submitted successfully! The Club President will review it.', request: created });
  } catch (err) {
    console.error('Join request error:', err);
    return res.status(500).json({ error: 'Failed to submit join request' });
  }
});

// List join requests for club (President or Admin)
router.get('/', authenticateToken, (req, res) => {
  try {
    const { clubId } = req.params;
    if (!canManageClub(req.user, clubId)) {
      return res.status(403).json({ error: 'Only club president or college admin can view membership requests' });
    }

    const requests = queryAll(`
      SELECT r.*, u.roll_no, u.avatar
      FROM join_requests r
      LEFT JOIN users u ON r.student_id = u.id
      WHERE r.club_id = ?
      ORDER BY r.created_at DESC
    `, [clubId]);

    return res.json(requests);
  } catch (err) {
    console.error('Fetch join requests error:', err);
    return res.status(500).json({ error: 'Failed to fetch join requests' });
  }
});

// Process join request (Approve or Reject)
router.put('/:requestId', authenticateToken, (req, res) => {
  try {
    const { clubId, requestId } = req.params;
    if (!canManageClub(req.user, clubId)) {
      return res.status(403).json({ error: 'Only club president or college admin can review membership requests' });
    }

    const { status, role = 'Member' } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be approved or rejected' });
    }

    const joinReq = queryOne('SELECT * FROM join_requests WHERE id = ? AND club_id = ?', [requestId, clubId]);
    if (!joinReq) {
      return res.status(404).json({ error: 'Join request not found' });
    }

    run('UPDATE join_requests SET status = ? WHERE id = ?', [status, requestId]);

    // If approved, insert into club_members!
    if (status === 'approved') {
      const user = queryOne('SELECT * FROM users WHERE id = ?', [joinReq.student_id]);
      const rollNo = user ? (user.roll_no || 'N/A') : 'N/A';
      
      const existingMem = queryOne('SELECT id FROM club_members WHERE club_id = ? AND (user_id = ? OR email = ?)', [
        clubId, joinReq.student_id, joinReq.student_email
      ]);

      if (!existingMem) {
        run(`
          INSERT INTO club_members (club_id, user_id, name, email, roll_no, department, year, role, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')
        `, [
          clubId,
          joinReq.student_id,
          joinReq.student_name,
          joinReq.student_email,
          rollNo,
          joinReq.department,
          joinReq.year,
          role
        ]);
      }
    }

    return res.json({ message: `Membership request marked as ${status}`, status });
  } catch (err) {
    console.error('Process join request error:', err);
    return res.status(500).json({ error: 'Failed to process join request' });
  }
});

export default router;
