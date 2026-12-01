const express = require('express');
const pool = require('./db');

const app = express();
const PORT = 3003;
const cors = require('cors');

app.use(cors());
app.use(express.json())

app.use(express.json());

app.post('/api/students', async(req, res) => {
    const { name, email, studentId, course, mealPlan } = req.body;

    if (!name || !email || !studentId || !course || !mealPlan) {
        return res.status(400).json({ 
            error: 'All fields are required' 
        });
}


try {
    const result = await pool.query( 
        `INSERT INTO Students_accounts
        (name, student_email,student_id, student_course, meal_plan)
        VALUES($1, $2, $3, $4, $5) 
        RETURNING *;`,
        [name, email, studentId, course, mealPlan]
    );

    res.status(201).json({
    message: 'student added Successfully',
    student: result.rows[0]
    })

}catch (error) {
    if(error.code === '23505'){
        return res.status(401).json({
            error:'Email or student id already exists'
        });
    }
    res.status(500).json({
        error: error.message
    })
}

})

app.get('/api/students', async (req, res) => {
    try {
        const { rows } = await pool.query(
            `SELECT *,
                student_email AS email,
                student_course AS course
             FROM Students_accounts`
        );

        res.status(200).json({
            students: rows
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
 
app.put('/api/students/:studentId', async(req,res) => {
    const{ studentId } = req.params;
    const{ name, email, course, mealPlan} = req.body

    if (!name|| !email || !course || !mealPlan) {
        return res.status(400).json({
            error: 'All fields are required'})

    }

    try {
        const result = await pool.query(
            `UPDATE Students_accounts
             SET name = $1,
                 student_email = $2,
                 student_course = $3,
                 meal_plan = $4
             WHERE student_id = $5
             RETURNING *;`,
            [name, email, course, mealPlan, studentId]
        );

        // Check if the student exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Student not found'
            });
        }

        res.status(200).json({
            message: 'Student updated successfully',
            student: result.rows[0]
        });

    } catch (error) {

        if (error.code === '23505') {
            return res.status(409).json({
                error: 'Email already exists'
            });
        }

        res.status(500).json({
            error: error.message
        });
    }
})


app.delete('/api/students/:studentId', async (req,res) => {
    const { studentId} = req.params;

    try {
        const result = await pool.query(
            `DELETE FROM Students_accounts
             WHERE student_id = $1
             RETURNING *;`,
            [studentId]
        );

        // Check whether the student exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'Student not found'
            });
        }

        res.status(200).json({
            message: 'Student deleted successfully',
            student: result.rows[0]
        });
    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

app.listen(PORT, () => (
  console.log(`Server is running on port http://localhost:${PORT} `)
))

