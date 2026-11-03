import express from 'express';
import { queryOne, queryAll, run } from '../db.js';
import { authenticateToken, optionalAuth, canManageClub } from '../auth.js';

const router = express.Router();

// List all events
router.get('/', optionalAuth, (req, res) => {
  try {
    const { club_id, category, status, search, from_date } = req.query;

    let sql = `
      SELECT 
        e.*,
        c.name AS club_name,
        c.code AS club_code,
        c.logo AS club_logo,
        c.category AS club_category,
        c.president_id,
        (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id) AS registered_count
    `;

    if (req.user) {
      sql += `, (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id AND r.student_id = ${req.user.id}) > 0 AS is_registered`;
    } else {
      sql += `, 0 AS is_registered`;
    }

    sql += `
      FROM events e
      JOIN clubs c ON e.club_id = c.id
      WHERE 1=1
    `;
    const params = [];

    if (club_id) {
      sql += ' AND e.club_id = ?';
      params.push(club_id);
    }
    if (category && category !== 'All') {
      sql += ' AND e.category = ?';
      params.push(category);
    }
    if (status && status !== 'All') {
      sql += ' AND e.status = ?';
      params.push(status);
    }
    if (from_date) {
      sql += ' AND e.event_date >= ?';
      params.push(from_date);
    }
    if (search) {
      sql += ' AND (e.title LIKE ? OR e.description LIKE ? OR e.venue LIKE ? OR c.name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY e.event_date ASC, e.start_time ASC';
    const events = queryAll(sql, params);

    return res.json(events);
  } catch (err) {
    console.error('Fetch events error:', err);
    return res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get single event details
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const eventId = req.params.id;

    let sql = `
      SELECT 
        e.*,
        c.name AS club_name,
        c.code AS club_code,
        c.logo AS club_logo,
        c.category AS club_category,
        c.president_id,
        u.name AS president_name,
        u.email AS president_email,
        (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id) AS registered_count
    `;

    if (req.user) {
      sql += `, (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id AND r.student_id = ${req.user.id}) > 0 AS is_registered`;
      sql += `, (SELECT ticket_code FROM event_registrations r WHERE r.event_id = e.id AND r.student_id = ${req.user.id} LIMIT 1) AS my_ticket_code`;
    } else {
      sql += `, 0 AS is_registered, NULL AS my_ticket_code`;
    }

    sql += `
      FROM events e
      JOIN clubs c ON e.club_id = c.id
      LEFT JOIN users u ON c.president_id = u.id
      WHERE e.id = ?
    `;

    const event = queryOne(sql, [eventId]);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    let isManager = false;
    if (req.user) {
      isManager = canManageClub(req.user, event.club_id);
    }

    return res.json({
      ...event,
      isManager
    });
  } catch (err) {
    console.error('Fetch event detail error:', err);
    return res.status(500).json({ error: 'Failed to fetch event detail' });
  }
});

// Create event: President of that club or Admin
router.post('/', authenticateToken, (req, res) => {
  try {
    const {
      club_id,
      title,
      category,
      description,
      event_date,
      start_time,
      end_time,
      venue,
      banner_image,
      max_capacity = 100,
      registration_fee = 0,
      registration_deadline,
      contact_email,
      contact_phone
    } = req.body;

    if (!club_id || !title || !category || !event_date || !start_time || !venue) {
      return res.status(400).json({ error: 'Club, title, category, date, time, and venue are required' });
    }

    if (!canManageClub(req.user, club_id)) {
      return res.status(403).json({ error: 'Only the designated president of this club or college admin can create events for it' });
    }

    const result = run(`
      INSERT INTO events (
        club_id, title, category, description, event_date, start_time, end_time,
        venue, banner_image, max_capacity, registration_fee, registration_deadline,
        contact_email, contact_phone, created_by, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'upcoming')
    `, [
      club_id,
      title.trim(),
      category.trim(),
      description || '',
      event_date,
      start_time,
      end_time || '',
      venue.trim(),
      banner_image || '',
      parseInt(max_capacity) || 100,
      parseInt(registration_fee) || 0,
      registration_deadline || event_date,
      contact_email || req.user.email,
      contact_phone || req.user.phone || '',
      req.user.id
    ]);

    const created = queryOne('SELECT * FROM events WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json({ message: 'Event created successfully', event: created });
  } catch (err) {
    console.error('Create event error:', err);
    return res.status(500).json({ error: 'Failed to create event' });
  }
});

// Edit event: President of that club or Admin
router.put('/:id', authenticateToken, (req, res) => {
  try {
    const eventId = req.params.id;
    const existing = queryOne('SELECT * FROM events WHERE id = ?', [eventId]);
    if (!existing) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!canManageClub(req.user, existing.club_id)) {
      return res.status(403).json({ error: 'Only the designated president of this club or college admin can edit this event' });
    }

    const {
      title,
      category,
      description,
      event_date,
      start_time,
      end_time,
      venue,
      banner_image,
      max_capacity,
      registration_fee,
      registration_deadline,
      is_registration_open,
      status,
      contact_email,
      contact_phone
    } = req.body;

    run(`
      UPDATE events SET
        title = ?,
        category = ?,
        description = ?,
        event_date = ?,
        start_time = ?,
        end_time = ?,
        venue = ?,
        banner_image = ?,
        max_capacity = ?,
        registration_fee = ?,
        registration_deadline = ?,
        is_registration_open = ?,
        status = ?,
        contact_email = ?,
        contact_phone = ?
      WHERE id = ?
    `, [
      title !== undefined ? title.trim() : existing.title,
      category !== undefined ? category.trim() : existing.category,
      description !== undefined ? description : existing.description,
      event_date !== undefined ? event_date : existing.event_date,
      start_time !== undefined ? start_time : existing.start_time,
      end_time !== undefined ? end_time : existing.end_time,
      venue !== undefined ? venue.trim() : existing.venue,
      banner_image !== undefined ? banner_image : existing.banner_image,
      max_capacity !== undefined ? parseInt(max_capacity) : existing.max_capacity,
      registration_fee !== undefined ? parseInt(registration_fee) : existing.registration_fee,
      registration_deadline !== undefined ? registration_deadline : existing.registration_deadline,
      is_registration_open !== undefined ? (is_registration_open ? 1 : 0) : existing.is_registration_open,
      status !== undefined ? status : existing.status,
      contact_email !== undefined ? contact_email : existing.contact_email,
      contact_phone !== undefined ? contact_phone : existing.contact_phone,
      eventId
    ]);

    const updated = queryOne('SELECT * FROM events WHERE id = ?', [eventId]);
    return res.json({ message: 'Event updated successfully', event: updated });
  } catch (err) {
    console.error('Update event error:', err);
    return res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event: President of that club or Admin
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const eventId = req.params.id;
    const existing = queryOne('SELECT * FROM events WHERE id = ?', [eventId]);
    if (!existing) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!canManageClub(req.user, existing.club_id)) {
      return res.status(403).json({ error: 'Only the designated president of this club or college admin can delete this event' });
    }

    run('DELETE FROM events WHERE id = ?', [eventId]);
    return res.json({ message: `Event "${existing.title}" deleted successfully` });
  } catch (err) {
    console.error('Delete event error:', err);
    return res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Get Event Attendees / Registrations (President or Admin)
router.get('/:id/attendees', authenticateToken, (req, res) => {
  try {
    const eventId = req.params.id;
    const event = queryOne('SELECT * FROM events WHERE id = ?', [eventId]);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!canManageClub(req.user, event.club_id)) {
      return res.status(403).json({ error: 'Only the club president or college admin can view attendee lists' });
    }

    const { search, attendance_status } = req.query;
    let sql = 'SELECT * FROM event_registrations WHERE event_id = ?';
    const params = [eventId];

    if (attendance_status && attendance_status !== 'All') {
      sql += ' AND attendance_status = ?';
      params.push(attendance_status);
    }
    if (search) {
      sql += ' AND (student_name LIKE ? OR student_email LIKE ? OR roll_no LIKE ? OR ticket_code LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY registered_at DESC';
    const attendees = queryAll(sql, params);

    return res.json({
      event: {
        id: event.id,
        title: event.title,
        max_capacity: event.max_capacity,
        total_registered: attendees.length
      },
      attendees
    });
  } catch (err) {
    console.error('Fetch attendees error:', err);
    return res.status(500).json({ error: 'Failed to fetch attendees' });
  }
});

// Update Attendee Check-in / Attendance (President or Admin)
router.put('/:id/attendees/:regId/check-in', authenticateToken, (req, res) => {
  try {
    const { id: eventId, regId } = req.params;
    const event = queryOne('SELECT * FROM events WHERE id = ?', [eventId]);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!canManageClub(req.user, event.club_id)) {
      return res.status(403).json({ error: 'Only the club president or college admin can check-in attendees' });
    }

    const { status = 'attended' } = req.body;
    run('UPDATE event_registrations SET attendance_status = ? WHERE id = ? AND event_id = ?', [
      status, regId, eventId
    ]);

    const updated = queryOne('SELECT * FROM event_registrations WHERE id = ?', [regId]);
    return res.json({ message: 'Attendance status updated', attendee: updated });
  } catch (err) {
    console.error('Check-in error:', err);
    return res.status(500).json({ error: 'Failed to update attendance' });
  }
});

export default router;
