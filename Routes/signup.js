const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../db');

// Signup route
router.post('/signup', async (req, res) => {
    const { username, email, password, role, phone } = req.body;

    try {
        if (!username || !email || !password || !role || !phone) {
            return res.status(400).send('Missing required signup fields.');
        }

        if (role !== 'visitor') {
            return res.status(400).send('Invalid signup role.');
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        db.beginTransaction((txErr) => {
            if (txErr) {
                console.error('Transaction start failed:', txErr);
                return res.status(500).send('Internal server error: could not start signup transaction');
            }

            const visitorQuery = 'INSERT INTO Visitor (Name, Email, Phone) VALUES (?, ?, ?)';
            db.query(visitorQuery, [username, email, phone], (visitorErr, visitorResult) => {
                if (visitorErr) {
                    db.rollback(() => {});
                    if (visitorErr.code === 'ER_DUP_ENTRY') {
                        return res.status(409).send('Email already exists. Please use a different email.');
                    }
                    console.error('Error inserting into Visitor table:', visitorErr);
                    return res.status(500).send(`Internal server error: ${visitorErr.sqlMessage || visitorErr.message}`);
                }

                const visitorId = visitorResult.insertId;
                const userQuery = 'INSERT INTO Users (Username, Password, Role, Visitor_Reference_ID) VALUES (?, ?, ?, ?)';
                db.query(userQuery, [username, hashedPassword, role, visitorId], (userErr) => {
                    if (userErr) {
                        return db.rollback(() => {
                            if (userErr.code === 'ER_DUP_ENTRY') {
                                return res.status(409).send('Username already exists. Please choose another username.');
                            }
                            console.error('Error inserting into Users table:', userErr);
                            return res.status(500).send(`Internal server error: ${userErr.sqlMessage || userErr.message}`);
                        });
                    }

                    db.commit((commitErr) => {
                        if (commitErr) {
                            return db.rollback(() => {
                                console.error('Commit failed:', commitErr);
                                return res.status(500).send('Internal server error: could not finalize signup');
                            });
                        }

                        console.log('User created successfully:', { username, email });
                        return res.redirect(`/signupSuccess?username=${username}&email=${email}`);
                    });
                });
            });
        });
    } catch (error) {
        console.error('Error during signup:', error);
        res.status(500).send('Internal server error: could not complete signup');
    }
});

module.exports = router;
