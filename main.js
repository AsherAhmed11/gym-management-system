const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cors());

// MySQL connection pool
const pool = mysql.createPool({
    connectionLimit: 10,
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'dbproject'
});

// Start server
app.listen(port, () => {
    console.log(`🚀 Server running on port ${port}`);
    console.log(`📊 Database: dbproject`);
    console.log(`🔗 API URL: http://localhost:${port}`);
});

// =====================================================
// ADMIN ENDPOINTS
// =====================================================

// Admin Login
app.post('/admin-login', (req, res) => {
    const { username, password } = req.body;
    pool.query(
        'SELECT * FROM admin WHERE username = ? AND password = ?',
        [username, password],
        (err, results) => {
            if (err) {
                console.error('Login error:', err);
                return res.status(500).json({ success: false, message: 'Server error' });
            }
            if (results.length > 0) {
                res.status(200).json({ 
                    success: true, 
                    message: 'Login successful',
                    admin: { id: results[0].id, username: results[0].username }
                });
            } else {
                res.status(401).json({ success: false, message: 'Invalid credentials' });
            }
        }
    );
});

// =====================================================
// MEMBER ENDPOINTS
// =====================================================

// Register new member
app.post('/register', (req, res) => {
    console.log('API called: /register');
    pool.getConnection((err, connection) => {
        if (err) {
            console.error('Error connecting to the database:', err);
            return res.status(500).send('Database connection error.');
        }
        
        console.log('Database connection established');
        const params = req.body;
        console.log('Request Body:', params);
        
        connection.query('INSERT INTO member SET ?', params, (err, rows) => {
            connection.release();
            if (!err) {
                console.log('Insert Successful:', rows);
                res.status(201).send(`Member with ID ${rows.insertId} has been added.`);
            } else {
                console.error('Error inserting data:', err);
                res.status(500).send('Failed to add member.');
            }
        });
    });
});

// Get all members
app.get('/member', (req, res) => {
    pool.query('SELECT * FROM member', (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching members:', err);
            res.status(500).send('Failed to retrieve members.');
        }
    });
});

// Get member by ID
app.get('/member/:id', (req, res) => {
    pool.query('SELECT * FROM member WHERE MEMBERID = ?', [req.params.id], (err, rows) => {
        if (!err) {
            if (rows.length > 0) {
                res.status(200).json(rows[0]);
            } else {
                res.status(404).send(`Member with ID ${req.params.id} not found.`);
            }
        } else {
            console.error('Error fetching member:', err);
            res.status(500).send('Failed to retrieve member.');
        }
    });
});

// Update member
app.put('/member/:id', (req, res) => {
    const params = req.body;
    pool.query('UPDATE member SET ? WHERE MEMBERID = ?', [params, req.params.id], (err, rows) => {
        if (!err) {
            if (rows.affectedRows > 0) {
                res.status(200).send(`Member with ID ${req.params.id} has been updated.`);
            } else {
                res.status(404).send(`Member with ID ${req.params.id} not found.`);
            }
        } else {
            console.error('Error updating member:', err);
            res.status(500).send('Failed to update member.');
        }
    });
});

// Delete member
app.delete('/member/:id', (req, res) => {
    pool.query('DELETE FROM member WHERE MEMBERID = ?', [req.params.id], (err, rows) => {
        if (!err) {
            if (rows.affectedRows > 0) {
                res.status(200).send(`Member with ID ${req.params.id} has been deleted.`);
            } else {
                res.status(404).send(`Member with ID ${req.params.id} not found.`);
            }
        } else {
            console.error('Error deleting member:', err);
            res.status(500).send('Failed to delete member.');
        }
    });
});

// Get members with their trainers (JOIN query)
app.get('/members-with-trainers', (req, res) => {
    const query = `
        SELECT 
            m.MEMBERID, 
            m.FULLNAME, 
            m.EMAIL, 
            m.PHONE, 
            m.MEMBERSHIP, 
            m.registration_date,
            t.name as trainer_name, 
            t.expertise as trainer_expertise
        FROM member m
        LEFT JOIN trainer t ON m.TRAINERID = t.id
        ORDER BY m.MEMBERID DESC
    `;
    
    pool.query(query, (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching members with trainers:', err);
            res.status(500).send('Failed to retrieve data.');
        }
    });
});

// =====================================================
// TRAINER ENDPOINTS
// =====================================================

// Get all trainers
app.get('/trainers', (req, res) => {
    pool.query('SELECT * FROM trainer', (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching trainers:', err);
            res.status(500).send('Failed to retrieve trainers.');
        }
    });
});

// Get trainer by ID
app.get('/trainer/:id', (req, res) => {
    pool.query('SELECT * FROM trainer WHERE id = ?', [req.params.id], (err, rows) => {
        if (!err) {
            if (rows.length > 0) {
                res.status(200).json(rows[0]);
            } else {
                res.status(404).send(`Trainer with ID ${req.params.id} not found.`);
            }
        } else {
            console.error('Error fetching trainer:', err);
            res.status(500).send('Failed to retrieve trainer.');
        }
    });
});

// Add new trainer
app.post('/trainer', (req, res) => {
    const params = req.body;
    pool.query('INSERT INTO trainer SET ?', params, (err, rows) => {
        if (!err) {
            res.status(201).send(`Trainer added with ID ${rows.insertId}`);
        } else {
            console.error('Error adding trainer:', err);
            res.status(500).send('Failed to add trainer.');
        }
    });
});

// Update trainer
app.put('/trainer/:id', (req, res) => {
    const params = req.body;
    pool.query('UPDATE trainer SET ? WHERE id = ?', [params, req.params.id], (err, rows) => {
        if (!err) {
            if (rows.affectedRows > 0) {
                res.status(200).send(`Trainer with ID ${req.params.id} updated.`);
            } else {
                res.status(404).send(`Trainer with ID ${req.params.id} not found.`);
            }
        } else {
            console.error('Error updating trainer:', err);
            res.status(500).send('Failed to update trainer.');
        }
    });
});

// Delete trainer
app.delete('/trainer/:id', (req, res) => {
    pool.query('DELETE FROM trainer WHERE id = ?', [req.params.id], (err, rows) => {
        if (!err) {
            if (rows.affectedRows > 0) {
                res.status(200).send(`Trainer with ID ${req.params.id} deleted.`);
            } else {
                res.status(404).send(`Trainer with ID ${req.params.id} not found.`);
            }
        } else {
            console.error('Error deleting trainer:', err);
            res.status(500).send('Failed to delete trainer.');
        }
    });
});

// =====================================================
// ATTENDANCE ENDPOINTS
// =====================================================

// Mark attendance (check-in)
app.post('/attendance', (req, res) => {
    const { member_id, check_in_date, check_in_time } = req.body;
    pool.query(
        'INSERT INTO attendance (member_id, check_in_date, check_in_time) VALUES (?, ?, ?)',
        [member_id, check_in_date, check_in_time],
        (err, rows) => {
            if (!err) {
                res.status(201).json({ 
                    success: true, 
                    message: 'Attendance recorded',
                    attendance_id: rows.insertId 
                });
            } else {
                console.error('Error recording attendance:', err);
                res.status(500).send('Failed to record attendance');
            }
        }
    );
});

// Update attendance (check-out)
app.put('/attendance/:id/checkout', (req, res) => {
    const { check_out_time } = req.body;
    pool.query(
        'UPDATE attendance SET check_out_time = ? WHERE attendance_id = ?',
        [check_out_time, req.params.id],
        (err, rows) => {
            if (!err) {
                res.status(200).send('Check-out recorded');
            } else {
                console.error('Error updating checkout:', err);
                res.status(500).send('Failed to record checkout');
            }
        }
    );
});

// Get attendance records
app.get('/attendance', (req, res) => {
    const query = `
        SELECT 
            a.attendance_id,
            a.check_in_date,
            a.check_in_time,
            a.check_out_time,
            m.FULLNAME as member_name,
            m.MEMBERID
        FROM attendance a
        JOIN member m ON a.member_id = m.MEMBERID
        ORDER BY a.check_in_date DESC, a.check_in_time DESC
        LIMIT 100
    `;
    
    pool.query(query, (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching attendance:', err);
            res.status(500).send('Failed to retrieve attendance records');
        }
    });
});

// Get today's attendance
app.get('/attendance/today', (req, res) => {
    const query = `
        SELECT 
            a.attendance_id,
            a.check_in_time,
            a.check_out_time,
            m.FULLNAME as member_name,
            m.MEMBERID
        FROM attendance a
        JOIN member m ON a.member_id = m.MEMBERID
        WHERE a.check_in_date = CURDATE()
        ORDER BY a.check_in_time DESC
    `;
    
    pool.query(query, (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching today attendance:', err);
            res.status(500).send('Failed to retrieve attendance');
        }
    });
});

// =====================================================
// PAYMENT ENDPOINTS
// =====================================================

// Add payment
app.post('/payment', (req, res) => {
    const { member_id, amount, payment_date, payment_method, package_id, transaction_id } = req.body;
    pool.query(
        'INSERT INTO payment (member_id, amount, payment_date, payment_method, package_id, transaction_id) VALUES (?, ?, ?, ?, ?, ?)',
        [member_id, amount, payment_date, payment_method, package_id, transaction_id],
        (err, rows) => {
            if (!err) {
                res.status(201).json({ 
                    success: true, 
                    message: 'Payment recorded',
                    payment_id: rows.insertId 
                });
            } else {
                console.error('Error recording payment:', err);
                res.status(500).send('Failed to record payment');
            }
        }
    );
});

// Get all payments
app.get('/payments', (req, res) => {
    const query = `
        SELECT 
            p.payment_id,
            p.amount,
            p.payment_date,
            p.payment_method,
            p.status,
            p.transaction_id,
            m.FULLNAME as member_name,
            m.MEMBERID,
            pkg.package_name
        FROM payment p
        JOIN member m ON p.member_id = m.MEMBERID
        LEFT JOIN package pkg ON p.package_id = pkg.package_id
        ORDER BY p.payment_date DESC
    `;
    
    pool.query(query, (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching payments:', err);
            res.status(500).send('Failed to retrieve payments');
        }
    });
});

// Get payments by member ID
app.get('/payments/member/:id', (req, res) => {
    const query = `
        SELECT 
            p.payment_id,
            p.amount,
            p.payment_date,
            p.payment_method,
            p.status,
            pkg.package_name
        FROM payment p
        LEFT JOIN package pkg ON p.package_id = pkg.package_id
        WHERE p.member_id = ?
        ORDER BY p.payment_date DESC
    `;
    
    pool.query(query, [req.params.id], (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching member payments:', err);
            res.status(500).send('Failed to retrieve payments');
        }
    });
});

// =====================================================
// PACKAGE ENDPOINTS
// =====================================================

// Get all packages
app.get('/packages', (req, res) => {
    pool.query('SELECT * FROM package', (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching packages:', err);
            res.status(500).send('Failed to retrieve packages.');
        }
    });
});

// Add new package
app.post('/package', (req, res) => {
    const params = req.body;
    pool.query('INSERT INTO package SET ?', params, (err, rows) => {
        if (!err) {
            res.status(201).send(`Package added with ID ${rows.insertId}`);
        } else {
            console.error('Error adding package:', err);
            res.status(500).send('Failed to add package.');
        }
    });
});

// =====================================================
// EQUIPMENT ENDPOINTS
// =====================================================

// Get all equipment
app.get('/equipment', (req, res) => {
    pool.query('SELECT * FROM equipment ORDER BY equipment_name', (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching equipment:', err);
            res.status(500).send('Failed to retrieve equipment.');
        }
    });
});

// Add equipment
app.post('/equipment', (req, res) => {
    const params = req.body;
    pool.query('INSERT INTO equipment SET ?', params, (err, rows) => {
        if (!err) {
            res.status(201).send(`Equipment added with ID ${rows.insertId}`);
        } else {
            console.error('Error adding equipment:', err);
            res.status(500).send('Failed to add equipment.');
        }
    });
});

// Update equipment
app.put('/equipment/:id', (req, res) => {
    const params = req.body;
    pool.query('UPDATE equipment SET ? WHERE equipment_id = ?', [params, req.params.id], (err, rows) => {
        if (!err) {
            res.status(200).send(`Equipment with ID ${req.params.id} updated.`);
        } else {
            console.error('Error updating equipment:', err);
            res.status(500).send('Failed to update equipment.');
        }
    });
});

// =====================================================
// FEEDBACK ENDPOINTS
// =====================================================

// Submit feedback
app.post('/feedback', (req, res) => {
    const params = req.body;
    pool.query('INSERT INTO feedback SET ?', params, (err, rows) => {
        if (!err) {
            res.status(201).send('Feedback submitted successfully.');
        } else {
            console.error('Error submitting feedback:', err);
            res.status(500).send('Failed to submit feedback.');
        }
    });
});

// Get all feedback
app.get('/feedback', (req, res) => {
    const query = `
        SELECT 
            f.id,
            f.FULLNAME,
            f.EMAIL,
            f.FEEDBACKTEXT,
            f.rating,
            f.feedback_date,
            m.MEMBERID
        FROM feedback f
        LEFT JOIN member m ON f.MEMBERID = m.MEMBERID
        ORDER BY f.feedback_date DESC
    `;
    
    pool.query(query, (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching feedback:', err);
            res.status(500).send('Failed to retrieve feedback');
        }
    });
});

// =====================================================
// REPORTS & ANALYTICS ENDPOINTS
// =====================================================

// Get dashboard statistics
app.get('/dashboard/stats', (req, res) => {
    const queries = {
        totalMembers: 'SELECT COUNT(*) as count FROM member WHERE status = "active"',
        totalTrainers: 'SELECT COUNT(*) as count FROM trainer',
        todayAttendance: 'SELECT COUNT(*) as count FROM attendance WHERE check_in_date = CURDATE()',
        monthlyRevenue: 'SELECT SUM(amount) as total FROM payment WHERE MONTH(payment_date) = MONTH(CURDATE()) AND YEAR(payment_date) = YEAR(CURDATE())',
        pendingPayments: 'SELECT COUNT(*) as count FROM payment WHERE status = "pending"'
    };
    
    const stats = {};
    let completed = 0;
    
    Object.keys(queries).forEach(key => {
        pool.query(queries[key], (err, results) => {
            if (!err) {
                stats[key] = results[0].count || results[0].total || 0;
            } else {
                stats[key] = 0;
            }
            completed++;
            
            if (completed === Object.keys(queries).length) {
                res.status(200).json(stats);
            }
        });
    });
});

// Monthly revenue report
app.get('/reports/revenue/monthly', (req, res) => {
    const query = `
        SELECT 
            DATE_FORMAT(payment_date, '%Y-%m') as month,
            SUM(amount) as total_revenue,
            COUNT(*) as total_transactions
        FROM payment
        WHERE payment_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
        GROUP BY DATE_FORMAT(payment_date, '%Y-%m')
        ORDER BY month DESC
    `;
    
    pool.query(query, (err, results) => {
        if (!err) {
            res.status(200).json(results);
        } else {
            console.error('Error fetching revenue report:', err);
            res.status(500).send('Failed to generate report');
        }
    });
});

// =====================================================
// HEALTH CHECK
// =====================================================

app.get('/', (req, res) => {
    res.json({
        message: 'SY Fitness Club - Gym Management API',
        status: 'Running',
        version: '1.0',
        endpoints: {
            admin: '/admin-login',
            members: '/member, /register',
            trainers: '/trainers, /trainer',
            attendance: '/attendance',
            payments: '/payments',
            packages: '/packages',
            equipment: '/equipment',
            feedback: '/feedback',
            dashboard: '/dashboard/stats'
        }
    });
});

console.log('✅ All endpoints loaded successfully!');