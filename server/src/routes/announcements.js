import express from 'express';
import { queryOne, queryAll, run } from '../db.js';
import { authenticateToken, optionalAuth, canManageClub } from '../auth.js';

const router = express.Router({ mergeParams: true });

// Get announcements for a club
router.get('/', optionalAuth, (req, res) => {
  try {
    const { clubId } = req.params;
    const announcements = queryAll(`
      SELECT a.*, u.name as author_name, u.avatar as author_avatar
      FROM club_announcements a
      LEFT JOIN users u ON a.created_by = u.id
      WHERE a.club_id = ?
      ORDER BY a.is_pinned DESC, a.created_at DESC
    `, [clubId]);

    return res.json(announcements);
  } catch (err) {
    console.error('Fetch announcements error:', err);
    return res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

// Post announcement (President or Admin)
router.post('/', authenticateToken, (req, res) => {
  try {
    const { clubId } = req.params;
    if (!canManageClub(req.user, clubId)) {
      return res.status(403).json({ error: 'Only club president or college admin can post announcements' });
    }

    const { title, content, is_pinned = 0 } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    const result = run(`
      INSERT INTO club_announcements (club_id, title, content, is_pinned, created_by)
      VALUES (?, ?, ?, ?, ?)
    `, [clubId, title.trim(), content.trim(), is_pinned ? 1 : 0, req.user.id]);

    const created = queryOne('SELECT * FROM club_announcements WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json({ message: 'Announcement posted successfully', announcement: created });
  } catch (err) {
    console.error('Post announcement error:', err);
    return res.status(500).json({ error: 'Failed to post announcement' });
  }
});

// Delete announcement
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { clubId, id } = req.params;
    if (!canManageClub(req.user, clubId)) {
      return res.status(403).json({ error: 'Only club president or college admin can delete announcements' });
    }

    run('DELETE FROM club_announcements WHERE id = ? AND club_id = ?', [id, clubId]);
    return res.json({ message: 'Announcement deleted successfully' });
  } catch (err) {
    console.error('Delete announcement error:', err);
    return res.status(500).json({ error: 'Failed to delete announcement' });
  }
});

export default router;
