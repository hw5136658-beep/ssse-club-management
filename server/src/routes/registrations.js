import express from 'express';
import { queryOne, queryAll, run } from '../db.js';
import { authenticateToken } from '../auth.js';

const router = express.Router();

// Register for an event
router.post('/events/:id/register', authenticateToken, (req, res) => {
  try {
    const eventId = req.params.id;
    const user = req.user;

    const event = queryOne('SELECT * FROM events WHERE id = ?', [eventId]);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.status === 'cancelled' || event.status === 'completed') {
      return res.status(400).json({ error: `Cannot register for a ${event.status} event` });
    }

    if (!event.is_registration_open) {
      return res.status(400).json({ error: 'Registrations are currently closed for this event' });
    }

    // Check capacity
    const currentRegCount = queryOne('SELECT COUNT(*) as count FROM event_registrations WHERE event_id = ?', [eventId]).count;
    if (event.max_capacity && currentRegCount >= event.max_capacity) {
      return res.status(400).json({ error: 'Sorry, this event has reached its maximum seat capacity!' });
    }

    // Check if already registered
    const existing = queryOne('SELECT * FROM event_registrations WHERE event_id = ? AND (student_id = ? OR student_email = ?)', [
      eventId, user.id, user.email
    ]);
    if (existing) {
      return res.status(409).json({ error: 'You are already registered for this event!', registration: existing });
    }

    const {
      student_name = user.name,
      student_email = user.email,
      roll_no = user.roll_no || 'N/A',
      department = user.department || 'N/A',
      year = user.year || 'N/A',
      phone = user.phone || ''
    } = req.body;

    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const ticketCode = `CAMPUS-${event.id}-${randomSuffix}`;

    const result = run(`
      INSERT INTO event_registrations (
        event_id, student_id, student_name, student_email, roll_no, department, year, phone, ticket_code, attendance_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'registered')
    `, [
      eventId,
      user.id,
      student_name.trim(),
      student_email.toLowerCase().trim(),
      roll_no.trim(),
      department.trim(),
      year,
      phone.trim(),
      ticketCode
    ]);

    const created = queryOne('SELECT * FROM event_registrations WHERE id = ?', [result.lastInsertRowid]);
    return res.status(201).json({
      message: 'Successfully registered for event! Your digital pass has been generated.',
      registration: created,
      eventTitle: event.title
    });
  } catch (err) {
    console.error('Event registration error:', err);
    return res.status(500).json({ error: 'Failed to process event registration' });
  }
});

// Get currently logged-in student's registered events
router.get('/my', authenticateToken, (req, res) => {
  try {
    const user = req.user;

    const registrations = queryAll(`
      SELECT 
        r.*,
        e.title AS event_title,
        e.category AS event_category,
        e.description AS event_description,
        e.event_date,
        e.start_time,
        e.end_time,
        e.venue,
        e.banner_image,
        e.status AS event_status,
        c.name AS club_name,
        c.logo AS club_logo,
        c.code AS club_code
      FROM event_registrations r
      JOIN events e ON r.event_id = e.id
      JOIN clubs c ON e.club_id = c.id
      WHERE r.student_id = ? OR r.student_email = ?
      ORDER BY e.event_date ASC, e.start_time ASC
    `, [user.id, user.email]);

    return res.json(registrations);
  } catch (err) {
    console.error('Fetch my registrations error:', err);
    return res.status(500).json({ error: 'Failed to fetch your registrations' });
  }
});

// Cancel registration
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const regId = req.params.id;
    const registration = queryOne('SELECT * FROM event_registrations WHERE id = ?', [regId]);

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    if (registration.student_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only cancel your own registrations' });
    }

    run('DELETE FROM event_registrations WHERE id = ?', [regId]);
    return res.json({ message: 'Registration cancelled successfully' });
  } catch (err) {
    console.error('Cancel registration error:', err);
    return res.status(500).json({ error: 'Failed to cancel registration' });
  }
});

export default router;
