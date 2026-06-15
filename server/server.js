import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pkg from 'pg';
const { Pool } = pkg;

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = 'guestbook_secret_123';
const db = new Pool({
  host: 'localhost',
  user: 'postgres',
  password: 'password',
  database: 'guestbook',
  port: 5432,
});

app.post('/api/register', async (req, res) => {
    try {
        const { full_name, email, password, phone } = req.body;

        const existingUser = await db.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({
                message: 'Email already exists',
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await db.query(
            `INSERT INTO users(full_name,email,password,phone)
             VALUES($1,$2,$3,$4)
             RETURNING id, full_name, email`,
            [full_name, email, hashedPassword, phone]
        );

        res.status(201).json({
            message: 'Users registered successfully',
            student: result.rows[0],
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});


app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const result = await db.query(
            'SELECT * FROM users WHERE email = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(400).json({
                message: 'Invalid Email or Password',
            });
        }

        const user = result.rows[0];

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: 'Invalid Email or Password',
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
            },
            SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});


app.get('/api/rooms', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM rooms ORDER BY id'
        );

        res.json(result.rows);
    } catch(error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});



// Get Single Room

app.get('/api/rooms/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            'SELECT * FROM rooms WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Room not found',
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Server Error',
        });
    }
});


// Add Room

app.post('/api/rooms', async (req, res) => {
    try {
        const {
            room_name,
            room_type,
            capacity,
            available_date,
            price,
            description,
        } = req.body;

        const result = await db.query(
            `INSERT INTO rooms
            (
                room_name,
                room_type,
                capacity,
                available_date,
                price,
                description
            )
            VALUES($1,$2,$3,$4,$5,$6)
            RETURNING *`,
            [
                room_name,
                room_type,
                capacity,
                available_date,
                price,
                description,
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Server Error',
        });
    }
});


// Update Room

app.put('/api/rooms/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            room_name,
            room_type,
            capacity,
            available_date,
            price,
            description,
        } = req.body;

        const result = await db.query(
            `UPDATE rooms
            SET
                room_name = $1,
                room_type = $2,
                capacity = $3,
                available_date = $4,
                price = $5,
                description = $6
            WHERE id = $7
            RETURNING *`,
            [
                room_name,
                room_type,
                capacity,
                available_date,
                price,
                description,
                id,
            ]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Server Error',
        });
    }
});


// Delete Room

app.delete('/api/rooms/:id', async (req, res) => {
    try {
        const { id } = req.params;

        await db.query(
            'DELETE FROM rooms WHERE id = $1',
            [id]
        );

        res.json({
            message: 'Room deleted successfully',
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Server Error',
        });
    }
});

// Single date price set — used by admin calendar
app.post('/api/room-price', async (req, res) => {
    try {
        const { room_id, date, price } = req.body;
        await db.query(
            `INSERT INTO room_pricing (room_id, date, price)
             VALUES ($1, $2, $3)
             ON CONFLICT (room_id, date) DO UPDATE SET price = EXCLUDED.price`,
            [room_id, date, price]
        );
        res.json({ message: 'Price saved', room_id, date, price });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

app.post('/api/room-price-range', async (req, res) => {
    try {
        const {
            room_id,
            start_date,
            end_date,
            price
        } = req.body;

        let current = new Date(start_date);
        let end = new Date(end_date);

        while (current <= end) {

            const formattedDate =
                current.toISOString().split('T')[0];

            await db.query(
                `
                INSERT INTO room_pricing
                (room_id,date,price)
                VALUES($1,$2,$3)
                ON CONFLICT (room_id,date)
                DO UPDATE SET price = EXCLUDED.price
                `,
                [
                    room_id,
                    formattedDate,
                    price
                ]
            );

            current.setDate(
                current.getDate() + 1
            );
        }

        res.json({
            message: 'Price range saved'
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: err.message
        });
    }
});

app.get('/api/room-price', async (req, res) => {
    try {

        const { room_id, date } = req.query;

        const specialPrice = await db.query(
            `
            SELECT price
            FROM room_pricing
            WHERE room_id = $1
            AND date = $2
            `,
            [room_id, date]
        );

        if (specialPrice.rows.length > 0) {
            return res.json({
                price: specialPrice.rows[0].price
            });
        }

        const room = await db.query(
            `
            SELECT price
            FROM rooms
            WHERE id = $1
            `,
            [room_id]
        );

        res.json({
            price: room.rows[0].price
        });

    } catch (err) {
        console.log(err);
        res.status(500).json({
            message: err.message
        });
    }
});

app.get('/api/bookings', async (req, res) => {
    try {
        const { user_id } = req.query;
        let result;

        if (user_id) {
            result = await db.query(
                `SELECT b.*, r.room_name, r.room_type
                 FROM bookings b
                 JOIN rooms r ON b.room_id = r.id
                 WHERE b.user_id = $1
                 ORDER BY b.booking_date DESC`,
                [user_id]
            );
        } else {
            result = await db.query(
                `SELECT b.*, r.room_name, r.room_type, u.full_name
                 FROM bookings b
                 JOIN rooms r ON b.room_id = r.id
                 JOIN users u ON b.user_id = u.id
                 ORDER BY b.booking_date DESC`
            );
        }

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

app.post('/api/bookings', async (req, res) => {
    try {
        const { user_id, room_id, booking_date, price } = req.body;
        console.log(req.body);
        const result = await db.query(
            `INSERT INTO bookings ( user_id, room_id, booking_date, price )
            VALUES ($1,$2,$3,$4) RETURNING * `,
            [ user_id,  room_id, booking_date,price ]
        );
        res.status(201).json(result.rows[0]);

    } catch (error) {
            console.error("BOOKING ERROR:", error.message);        
            res.status(500).json({ message: 'Server Error'});
    }
});


const PORT = 5000;

app.listen(PORT, () => {
    console.log(
        `Server running on port ${PORT}`
    );
});