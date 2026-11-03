import express from 'express';
import { queryOne, queryAll } from '../db.js';
import { optionalAuth } from '../auth.js';

const router = express.Router();

// System-wide overview stats
router.get('/overview', optionalAuth, (req, res) => {
  try {
    const totalClubs = queryOne("SELECT COUNT(*) as count FROM clubs WHERE status = 'active'")?.count || 0;
    const totalMembers = queryOne("SELECT COUNT(*) as count FROM club_members WHERE status = 'active'")?.count || 0;
    const totalEvents = queryOne("SELECT COUNT(*) as count FROM events WHERE status != 'cancelled'")?.count || 0;
    const upcomingEvents = queryOne("SELECT COUNT(*) as count FROM events WHERE status = 'upcoming'")?.count || 0;
    const totalRegistrations = queryOne("SELECT COUNT(*) as count FROM event_registrations")?.count || 0;

    const categoryBreakdown = queryAll(`
      SELECT category, COUNT(*) as count 
      FROM clubs 
      GROUP BY category
    `);

    const topClubs = queryAll(`
      SELECT 
        c.id, c.name, c.code, c.category, c.logo,
        (SELECT COUNT(*) FROM club_members m WHERE m.club_id = c.id AND m.status = 'active') as member_count,
        (SELECT COUNT(*) FROM events e WHERE e.club_id = c.id) as event_count
      FROM clubs c
      ORDER BY member_count DESC
      LIMIT 5
    `);

    return res.json({
      totalClubs,
      totalMembers,
      totalEvents,
      upcomingEvents,
      totalRegistrations,
      categoryBreakdown,
      topClubs
    });
  } catch (err) {
    console.error('Fetch stats error:', err);
    return res.status(500).json({ error: 'Failed to fetch overview stats' });
  }
});

// Club-specific stats
router.get('/club/:id', optionalAuth, (req, res) => {
  try {
    const clubId = req.params.id;

    const club = queryOne('SELECT id, name, code FROM clubs WHERE id = ?', [clubId]);
    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    const memberCount = queryOne("SELECT COUNT(*) as count FROM club_members WHERE club_id = ? AND status = 'active'", [clubId])?.count || 0;
    const eventCount = queryOne("SELECT COUNT(*) as count FROM events WHERE club_id = ?", [clubId])?.count || 0;
    const upcomingEventCount = queryOne("SELECT COUNT(*) as count FROM events WHERE club_id = ? AND status = 'upcoming'", [clubId])?.count || 0;
    
    const registrationCount = queryOne(`
      SELECT COUNT(*) as count 
      FROM event_registrations r 
      JOIN events e ON r.event_id = e.id 
      WHERE e.club_id = ?
    `, [clubId])?.count || 0;

    const pendingRequests = queryOne("SELECT COUNT(*) as count FROM join_requests WHERE club_id = ? AND status = 'pending'", [clubId])?.count || 0;

    const roleBreakdown = queryAll(`
      SELECT role, COUNT(*) as count 
      FROM club_members 
      WHERE club_id = ? 
      GROUP BY role
    `, [clubId]);

    return res.json({
      club,
      memberCount,
      eventCount,
      upcomingEventCount,
      registrationCount,
      pendingRequests,
      roleBreakdown
    });
  } catch (err) {
    console.error('Club stats error:', err);
    return res.status(500).json({ error: 'Failed to fetch club stats' });
  }
});

export default router;
