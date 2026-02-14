const express = require('express');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcrypt');

const db = require('./db');

const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key',
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        maxAge: 60 * 60 * 1000
    }
}));

const signupRouter = require('./Routes/signup');
const animalRoutes = require('./Routes/animal');
const employeeRoutes = require('./Routes/employee');
const ticketRoutes = require('./Routes/ticket');
const animalEmpRoutes = require('./Routes/animal-emp');

app.use(signupRouter);
app.use('/', animalRoutes);
app.use('/', employeeRoutes);
app.use('/', ticketRoutes);
app.use('/animal-emp', animalEmpRoutes);

app.get('/signupSuccess', (req, res) => {
    const { username, email } = req.query;
    res.render('signupSuccess', { username, email });
});

app.get('/', (req, res) => {
    const error = req.query.error ? 'Invalid credentials, please try again.' : '';
    res.render('login', { error });
});

app.post('/login', (req, res) => {
    const { username, password, role } = req.body;

    const query = 'SELECT * FROM Users WHERE Username = ? AND Role = ? LIMIT 1';
    db.query(query, [username, role], async (err, results) => {
        if (err) {
            console.error('Error executing query:', err);
            return res.status(500).send('Internal server error');
        }

        if (results.length === 0) {
            return res.redirect('/?error=1');
        }

        const user = results[0];
        let isPasswordValid = false;

        try {
            isPasswordValid = await bcrypt.compare(password, user.Password);
        } catch (compareErr) {
            console.error('Error validating password:', compareErr);
            return res.status(500).send('Internal server error');
        }

        if (!isPasswordValid) {
            return res.redirect('/?error=1');
        }

        req.session.username = user.Username;
        req.session.role = user.Role;

        if (user.Role === 'admin') {
            return res.redirect('/admin-dashboard');
        }
        if (user.Role === 'employee') {
            return res.redirect('/employee-dashboard');
        }
        if (user.Role === 'visitor') {
            return res.redirect('/visitor');
        }

        return res.redirect('/');
    });
});

app.get('/admin-dashboard', (req, res) => {
    if (req.session.username && req.session.role === 'admin') {
        return res.sendFile(path.join(__dirname, 'public', 'admin-dashboard', 'admin-dashboard.html'));
    }
    return res.redirect('/');
});

app.get('/employee-dashboard', (req, res) => {
    if (req.session.username && req.session.role === 'employee') {
        return res.sendFile(path.join(__dirname, 'public', 'employee-dashboard', 'employee-dashboard.html'));
    }
    return res.redirect('/');
});

app.get('/visitor', (req, res) => {
    if (req.session.username && req.session.role === 'visitor') {
        return res.sendFile(path.join(__dirname, 'public', 'visitor.html'));
    }
    return res.redirect('/');
});

app.get('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Error logging out:', err);
        }
        res.redirect('/');
    });
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

module.exports = app;
