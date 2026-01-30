const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Storage for Exam Files
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// Database Connection - Simplified to avoid lock errors
const connectDB = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/secure-eval-simple';
        await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 });
        console.log('✅ Local MongoDB Connected');
    } catch (err) {
        console.log('⚠️ Local MongoDB not detected. Starting Clean Memory Session...');
        try {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongoServer = await MongoMemoryServer.create();
            await mongoose.connect(mongoServer.getUri());
            console.log('🚀 Memory Database Running!');
        } catch (innerErr) {
            console.error('❌ Database Initialization Failed:', innerErr.message);
        }
    }
};
connectDB();

// --- MODELS ---

const User = mongoose.model('User', new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    studentID: String,
    password: { type: String, required: true },
    role: { type: String, enum: ['STUDENT', 'FACULTY', 'ADMIN'], default: 'STUDENT' },
    status: { type: String, default: 'Active' }
}));

const Exam = mongoose.model('Exam', new mongoose.Schema({
    title: String, subject: String, startTime: Date, duration: Number,
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    questionPaper: String, rubric: String, status: { type: String, default: 'Active' },
    createdAt: { type: Date, default: Date.now }
}));

const Submission = mongoose.model('Submission', new mongoose.Schema({
    examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    content: String, hashId: String, submittedAt: { type: Date, default: Date.now }
}));

const Evaluation = mongoose.model('Evaluation', new mongoose.Schema({
    submissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission' },
    evaluatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    grade: Number, feedback: String, submittedAt: { type: Date, default: Date.now }
}));

const Otp = mongoose.model('Otp', new mongoose.Schema({
    userId: String, otp: String, createdAt: { type: Date, default: Date.now, expires: 300 }
}));

const ActivityLog = mongoose.model('ActivityLog', new mongoose.Schema({
    action: String, user: String, timestamp: { type: Date, default: Date.now }
}));

// --- HELPERS ---
const logActivity = async (action, user) => await ActivityLog.create({ action, user });

// --- ROUTES ---

app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, role, studentID } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword, role, studentID });
        await logActivity('User Registration', email);
        res.status(201).json({ success: true, userId: user._id });
    } catch (err) { res.status(400).json({ error: 'Email already exists or invalid data' }); }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || user.status === 'Inactive' || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Invalid credentials or account deactivated' });
        }

        // REVERTED to simple numeric OTP for all roles
        const code = "123456";
        await Otp.deleteMany({ userId: user._id });
        await Otp.create({ userId: user._id, otp: code });

        console.log(`[MFA] OTP for ${email}: ${code}`);
        res.json({ mfaRequired: true, userId: user._id });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/auth/verify-otp', async (req, res) => {
    try {
        const { userId, otp } = req.body;
        const record = await Otp.findOne({ userId, otp });
        if (!record) return res.status(401).json({ error: 'Invalid or expired code' });

        const user = await User.findById(userId);
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret');
        await logActivity('Successful Login', user.email);
        res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, studentID: user.studentID }, token });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// Admin
app.get('/api/admin/users', async (req, res) => {
    const users = await User.find().select('-password');
    res.json(users);
});
app.get('/api/admin/logs', async (req, res) => {
    const logs = await ActivityLog.find().sort({ timestamp: -1 }).limit(20);
    res.json(logs);
});
app.patch('/api/admin/users/:id/status', async (req, res) => {
    const user = await User.findById(req.params.id);
    user.status = user.status === 'Active' ? 'Inactive' : 'Active';
    await user.save();
    res.json({ success: true, status: user.status });
});

// Faculty
app.post('/api/exams', (req, res, next) => {
    const fs = require('fs');
    if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');
    next();
}, upload.fields([{ name: 'questionPaper' }, { name: 'rubric' }]), async (req, res) => {
    try {
        const { title, subject, startTime, duration, facultyId } = req.body;
        const exam = await Exam.create({
            title, subject, startTime, duration, facultyId,
            questionPaper: req.files['questionPaper']?.[0]?.path,
            rubric: req.files['rubric']?.[0]?.path
        });
        await logActivity('Created Exam: ' + title, facultyId);
        res.status(201).json(exam);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/exams/faculty/:id', async (req, res) => {
    const exams = await Exam.find({ facultyId: req.params.id });
    res.json(exams);
});

app.get('/api/exams/:id/results', async (req, res) => {
    try {
        const submissions = await Submission.find({ examId: req.params.id }).populate('studentId', 'name email studentID');
        const results = await Promise.all(submissions.map(async (sub) => {
            const evs = await Evaluation.find({ submissionId: sub._id });
            const avg = evs.reduce((acc, curr) => acc + curr.grade, 0) / (evs.length || 1);
            return {
                studentName: sub.studentId?.name || 'Unknown',
                studentEmail: sub.studentId?.email || 'N/A',
                studentID: sub.studentId?.studentID || 'N/A',
                hashId: sub.hashId,
                score: evs.length > 0 ? Math.round(avg) : 'Pending',
                reviews: evs.length,
            };
        }));
        res.json(results);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Student
app.get('/api/exams/student', async (req, res) => {
    const exams = await Exam.find({ status: 'Active' });
    res.json(exams);
});

app.get('/api/exams/:id', async (req, res) => {
    const exam = await Exam.findById(req.params.id);
    res.json(exam);
});

app.post('/api/submissions', async (req, res) => {
    const { examId, studentId, content } = req.body;
    const hashId = crypto.createHash('sha256').update(studentId + Date.now()).digest('hex').substring(0, 8).toUpperCase();
    const sub = await Submission.create({ examId, studentId, content, hashId });
    await logActivity('Exam Submitted', studentId);
    res.status(201).json(sub);
});

app.get('/api/submissions/peer/:studentId', async (req, res) => {
    const submissions = await Submission.find({ studentId: { $ne: req.params.studentId } }).limit(5);
    res.json(submissions);
});

app.post('/api/evaluations', async (req, res) => {
    const { submissionId, evaluatorId, grade, feedback } = req.body;
    const ev = await Evaluation.create({ submissionId, evaluatorId, grade, feedback });
    await logActivity('Peer Review Submitted', evaluatorId);
    res.status(201).json(ev);
});

app.get('/api/results/student/:studentId', async (req, res) => {
    const subs = await Submission.find({ studentId: req.params.studentId });
    const results = await Promise.all(subs.map(async (s) => {
        const evs = await Evaluation.find({ submissionId: s._id });
        const avg = evs.reduce((acc, curr) => acc + curr.grade, 0) / (evs.length || 1);
        const exam = await Exam.findById(s.examId);
        return { examTitle: exam?.title, score: Math.round(avg), feedback: evs.map(e => e.feedback) };
    }));
    res.json(results);
});

app.listen(5000, () => console.log('🚀 Final Backend running on port 5000'));
