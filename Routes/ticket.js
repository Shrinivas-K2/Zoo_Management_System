const express = require('express');
const router = express.Router();
const db = require('../db');

const createTicketType = (typeName, price, res) => {
    const query = 'INSERT INTO Ticket_Types (Type_Name, Price) VALUES (?, ?)';
    db.query(query, [typeName, price], (err, result) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).send('Error adding ticket type.');
        }
        return res.json({ message: 'Ticket type added successfully.', typeId: result.insertId });
    });
};

const listTicketTypes = (res, mapped = false) => {
    const query = 'SELECT Type_ID, Type_Name, Price FROM Ticket_Types ORDER BY Type_ID';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching ticket types:', err);
            return res.status(500).send('Error fetching ticket types.');
        }

        if (!mapped) {
            return res.json(results);
        }

        const mappedRows = results.map((row) => ({
            id: row.Type_ID,
            typeName: row.Type_Name,
            price: row.Price
        }));
        return res.json(mappedRows);
    });
};

router.post('/add-ticket-type', (req, res) => {
    const { typeName, price } = req.body;
    if (!typeName || price === undefined) {
        return res.status(400).send('typeName and price are required.');
    }
    return createTicketType(typeName, price, res);
});

// `POST /ticket` supports both admin ticket-type creation and visitor ticket purchase.
router.post('/ticket', (req, res) => {
    const { typeName, price, visitorId, zooId, typeId, date } = req.body;

    if (typeName && price !== undefined && !visitorId && !zooId) {
        return createTicketType(typeName, price, res);
    }

    if (!visitorId || !zooId || !typeId || !date) {
        return res.status(400).send('visitorId, zooId, typeId, and date are required.');
    }

    const query = `
        INSERT INTO Ticket (Date, Visitor_ID, Zoo_ID, Type_ID, Purchase_Date, Price)
        SELECT ?, ?, ?, tt.Type_ID, NOW(), tt.Price
        FROM Ticket_Types tt
        WHERE tt.Type_ID = ?
    `;

    db.query(query, [date, visitorId, zooId, typeId, typeId], (err, result) => {
        if (err) {
            console.error('Error purchasing ticket:', err);
            return res.status(500).send('Error purchasing ticket.');
        }

        if (result.affectedRows === 0) {
            return res.status(400).send('Invalid ticket type selected.');
        }

        return res.send('Ticket purchased successfully.');
    });
});

router.get('/ticket-types', (req, res) => listTicketTypes(res, false));
router.get('/ticket', (req, res) => listTicketTypes(res, false));
router.get('/tickets', (req, res) => listTicketTypes(res, true));

router.delete('/ticket/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM Ticket_Types WHERE Type_ID = ?';
    db.query(query, [id], (err, result) => {
        if (err) {
            console.error('Error deleting ticket type:', err);
            return res.status(500).json({ message: 'Failed to delete ticket type.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Ticket type not found.' });
        }
        return res.json({ message: 'Ticket type deleted successfully.' });
    });
});

router.delete('/tickets/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM Ticket_Types WHERE Type_ID = ?';
    db.query(query, [id], (err, result) => {
        if (err) {
            console.error('Error deleting ticket type:', err);
            return res.status(500).json({ message: 'Failed to delete ticket type.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Ticket type not found.' });
        }
        return res.json({ message: 'Ticket type deleted successfully.' });
    });
});

module.exports = router;
