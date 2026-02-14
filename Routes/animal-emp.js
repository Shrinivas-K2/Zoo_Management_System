/*
const express = require('express');
const router = express.Router();
const db = require('../db'); // Adjust path if necessary


/// Add an animal using stored procedure
router.post('/animal-emp', (req, res) => {
    const { name, species, age, gender, healthStatus, feedSchedule, enclosureId, zooId } = req.body;

    // Log the incoming data for debugging
    console.log('Adding animal with data:', { name, species, age, gender, healthStatus, feedSchedule, enclosureId, zooId });

    const query = `CALL AddAnimal(?, ?, ?, ?, ?, ?, ?, ?)`;

    // Execute the query with the passed parameters
    db.query(query, [name, species, age, gender, healthStatus, feedSchedule, enclosureId, zooId], (err, result) => {
        if (err) {
            console.error('Error adding animal:', err);
            return res.status(500).json({ error: 'Failed to add animal.' });  // Ensure response is JSON
        }

        // Send a JSON response
        res.json({ message: 'Animal added successfully.' });
    });
});

*/

const express = require('express');
const router = express.Router();
const db = require('../db'); // Adjust the path

// Add an animal using stored procedure
router.post('/', (req, res) => { // Base path is now `/animal-emp`
    const { name, species, age, gender, healthStatus, feedSchedule, enclosureId, zooId } = req.body;

    // Log incoming data
    console.log('Adding animal with data:', { name, species, age, gender, healthStatus, feedSchedule, enclosureId, zooId });

    const procedureQuery = 'CALL AddAnimal(?, ?, ?, ?, ?, ?, ?, ?)';
    const values = [name, species, age, gender, healthStatus, feedSchedule, enclosureId, zooId];
    db.query(procedureQuery, values, (err) => {
        if (!err) {
            return res.json({ message: 'Animal added successfully.' });
        }

        // Fallback for environments where stored procedure is not created.
        if (err.code === 'ER_SP_DOES_NOT_EXIST') {
            const insertQuery = `
                INSERT INTO Animal (Name, Species, Age, Gender, Health_Status, Feed_Schedule, Enclosure_ID, Zoo_ID)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;
            return db.query(insertQuery, values, (insertErr) => {
                if (insertErr) {
                    console.error('Error adding animal:', insertErr);
                    return res.status(500).json({ error: 'Failed to add animal.' });
                }
                return res.json({ message: 'Animal added successfully.' });
            });
        }

        console.error('Error adding animal:', err);
        return res.status(500).json({ error: 'Failed to add animal.' });
    });
});

module.exports = router;
