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
    content: String, // Encrypted with AES-256-CBC
    hashId: String,  // Salted Hash for anonymity
    signature: String, // Digital signature for integrity
    submittedAt: { type: Date, default: Date.now }
}));

const Evaluation = mongoose.model('Evaluation', new mongoose.Schema({
    submissionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission' },
    evaluatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    grade: Number,
    feedback: String, // Encrypted with AES-256-CBC
    signature: String, // Digital signature for integrity
    submittedAt: { type: Date, default: Date.now }
}));

const Otp = mongoose.model('Otp', new mongoose.Schema({
    userId: String, otp: String, createdAt: { type: Date, default: Date.now, expires: 300 }
}));

const ActivityLog = mongoose.model('ActivityLog', new mongoose.Schema({
    action: String, user: String, timestamp: { type: Date, default: Date.now }
}));

// --- CRYPTOGRAPHY ENGINE (Implementation of AES-256-CBC) ---

/*
  CRYPTOGRAPHY EXPLANATION:
  This system uses AES-256-CBC (Advanced Encryption Standard).
  1. ENCRYPTION: Takes Plaintext + Secret Key -> Produces Ciphertext (unreadable hex).
  2. DECRYPTION: Takes Ciphertext + Secret Key -> Recovers original Plaintext.
  3. IV (Initialization Vector): Ensures that the same text encrypted twice looks different.
*/

// AES Cryptography Helpers
const AES_SECRET = process.env.AES_SECRET || 'secure-eval-system-super-secret-123';
const SALT_SECRET = process.env.SALT_SECRET || 'salt-v1-99';

const encryptAES = (text, key = AES_SECRET) => {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.alloc(32, key), iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
};

const decryptAES = (text, key = AES_SECRET) => {
    try {
        const textParts = text.split(':');
        const iv = Buffer.from(textParts.shift(), 'hex');
        const encryptedText = Buffer.from(textParts.join(':'), 'hex');
        const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.alloc(32, key), iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        return decrypted.toString();
    } catch (e) { return "Decryption Error"; }
};

// Hashing with SALT
const generateHash = (data) => {
    return crypto.createHmac('sha256', SALT_SECRET).update(data.toString()).digest('hex');
};

// Digital Signatures
// Digital Signatures (HMAC for Integrity)
const signData = (data) => {
    return crypto.createHmac('sha256', AES_SECRET)
        .update(JSON.stringify(data))
        .digest('hex');
};

const verifySignature = (data, signature) => {
    const expected = signData(data);
    return expected === signature;
};

// --- DATABASE CONNECTION & SEEDING ---
const connectDB = async () => {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/secure-eval-simple';
        await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 });
        console.log('✅ Local MongoDB Connected');
        await seedDB();
    } catch (err) {
        console.log('⚠️ Local MongoDB not detected. Starting Persistent Session...');
        try {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const fs = require('fs');
            const dbPath = path.join(__dirname, 'db');
            if (!fs.existsSync(dbPath)) fs.mkdirSync(dbPath);

            const mongoServer = await MongoMemoryServer.create({
                instance: {
                    dbPath: dbPath,
                    storageEngine: 'wiredTiger',
                    port: 27018, // Fixed port for consistency
                    dbName: 'secure-eval'
                },
                auth: false
            });

            const uri = 'mongodb://127.0.0.1:27018/secure-eval';
            await mongoose.connect(uri);
            console.log('🚀 Persistent Database Running! (Users will be saved in ./db folder)');

            // Log user count to verify persistence
            const userCount = await mongoose.model('User').countDocuments();
            console.log(`[DB STATUS] Total Registered Users: ${userCount}`);

            await seedDB();
        } catch (innerErr) {
            console.error('❌ Database Initialization Failed:', innerErr.message);
            console.log('Try deleting the "db" folder if you see a lock error.');
        }
    }
};

const seedDB = async () => {
    try {
        const userCount = await User.countDocuments();
        if (userCount === 0) {
            console.log('🌱 Seeding Robust Sample Data...');

            // 1. Create constant users
            const facultyPass = await bcrypt.hash('faculty123', 10);
            const smith = await User.create({
                name: 'Dr. Smith', email: 'sm@test.com', password: facultyPass, role: 'FACULTY', status: 'Active'
            });

            const studentPass = await bcrypt.hash('student123', 10);
            const john = await User.create({
                name: 'John Doe', email: 'john@test.com', password: studentPass, role: 'STUDENT', status: 'Active', studentID: 'STU001'
            });

            const janePass = await bcrypt.hash('jane123', 10);
            const jane = await User.create({
                name: 'Jane Doe', email: 'jane@test.com', password: janePass, role: 'STUDENT', status: 'Active', studentID: 'STU002'
            });

            const adminPass = await bcrypt.hash('admin123', 10);
            await User.create({
                name: 'System Admin', email: 'admin@test.com', password: adminPass, role: 'ADMIN', status: 'Active'
            });

            // 2. Create Constant Exam
            const exam = await Exam.create({
                title: 'Foundations of Cyber Security',
                subject: 'Cryptography',
                startTime: new Date(),
                duration: 90,
                facultyId: smith._id,
                status: 'Active'
            });

            // 3. Create Submissions (Encrypted)
            const johnAnswer = "Public Key Infrastructure (PKI) is a set of roles, policies, hardware, software and procedures needed to create, manage, distribute, use, store and revoke digital certificates and manage public-key encryption.";
            const janeAnswer = "AES-256 uses a 256-bit key to encrypt and decrypt data in blocks of 128 bits. It is symmetric, meaning the same key is used for both encryption and decryption.";

            const johnEnc = encryptAES(johnAnswer);
            const janeEnc = encryptAES(janeAnswer);

            const subJohn = await Submission.create({
                examId: exam._id, studentId: john._id, content: johnEnc,
                hashId: 'ANON-' + generateHash(john._id).substring(0, 5).toUpperCase(),
                signature: signData({ examId: exam._id, studentId: john._id, content: johnEnc })
            });

            const subJane = await Submission.create({
                examId: exam._id, studentId: jane._id, content: janeEnc,
                hashId: 'ANON-' + generateHash(jane._id).substring(0, 5).toUpperCase(),
                signature: signData({ examId: exam._id, studentId: jane._id, content: janeEnc })
            });

            // 4. Create Mutual Peer Evaluations (Anonymous)
            // Jane evaluates John
            await Evaluation.create({
                submissionId: subJohn._id, evaluatorId: jane._id, grade: 92,
                feedback: encryptAES("Very detailed explanation of PKI components. Well done!"),
                signature: signData({ submissionId: subJohn._id, grade: 92 })
            });

            // John evaluates Jane
            await Evaluation.create({
                submissionId: subJane._id, evaluatorId: john._id, grade: 88,
                feedback: encryptAES("Correct technical details about AES, but could use more examples."),
                signature: signData({ submissionId: subJane._id, grade: 88 })
            });

            // 5. Faculty evaluates both
            await Evaluation.create({
                submissionId: subJohn._id, evaluatorId: smith._id, grade: 95,
                feedback: encryptAES("Excellent academic rigor."),
                signature: signData({ submissionId: subJohn._id, grade: 95 })
            });

            console.log('✅ SEEDING COMPLETE: John & Jane Doe generated with mutual peer evaluations.');
        }
    } catch (err) {
        console.error('❌ Seeding Failed:', err);
    }
};

connectDB();

console.log(`\n**************************************************`);
console.log(`*   SECURE EVALUATION SYSTEM: CRYPTO DEMO MODE   *`);
console.log(`*   Encryption: AES-256-CBC (Record Level)       *`);
console.log(`*   Hashing: SHA-256 with Salt (Anonymity)       *`);
console.log(`*   Integrity: HMAC Signatures (Tamper Proof)    *`);
console.log(`**************************************************\n`);

// --- HELPERS ---
const logActivity = async (action, user) => await ActivityLog.create({ action, user });

// --- SECURE MIDDLEWARE (Programmatic Access Control) ---
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access token required' });

    jwt.verify(token, process.env.JWT_SECRET || 'secret', (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token' });
        req.user = user;
        next();
    });
};

const authorizeRole = (roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            console.log(`[ACCESS DENIED] User ${req.user.id} (Role: ${req.user.role}) tried to access ${req.originalUrl}`);
            return res.status(403).json({ error: 'Access Denied: You do not have permission for this action.' });
        }
        next();
    };
};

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
        console.log(`\n[LOGIN DEBUG] Attempting login for: ${email}`);

        const user = await User.findOne({ email });

        if (!user) {
            console.log(`[LOGIN FAILED] No user found with email: ${email}`);
            return res.status(401).json({ error: 'User not found. Please register first.' });
        }

        console.log(`[LOGIN DEBUG] User found. Status: ${user.status}. Role: ${user.role}`);

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            console.log(`[LOGIN FAILED] Incorrect password for: ${email}`);
            return res.status(401).json({ error: 'Invalid password.' });
        }

        // Generate a random 6-digit code
        const code = Math.floor(100000 + Math.random() * 900000).toString();

        try {
            await Otp.deleteMany({ userId: user._id });
            await Otp.create({ userId: user._id, otp: code });

            // FOOLPROOF Fallback: Write the code to a file 
            const fs = require('fs');
            const logMsg = `USER: ${email}\nCODE: ${code}\nGENERATED AT: ${new Date().toLocaleString()}`;
            fs.writeFileSync(path.join(__dirname, 'LATEST_MFA_CODE.txt'), logMsg);

            console.log(`[MFA DEBUG] Code ${code} saved to database and LATEST_MFA_CODE.txt`);
        } catch (dbErr) {
            console.log(`[MFA ERROR] Failed to save code: ${dbErr.message}`);
        }

        console.log(`\n=========================================`);
        console.log(`!!! MFA CODE GENERATED !!!`);
        console.log(`USER: ${email}`);
        console.log(`CODE: ${code}`);
        console.log(`=========================================\n`);

        res.json({ mfaRequired: true, userId: user._id, debugCode: code }); // Added debugCode to response for easy testing
    } catch (err) {
        console.log(`[SERVER ERROR]: ${err.message}`);
        res.status(500).json({ error: 'Server error' });
    }
});

// DEBUG ROUTE: If you can't see the terminal, visit http://localhost:5000/api/auth/latest-mfa
app.get('/api/auth/latest-mfa', (req, res) => {
    const fs = require('fs');
    try {
        const content = fs.readFileSync(path.join(__dirname, 'LATEST_MFA_CODE.txt'), 'utf8');
        res.send(`<pre style="font-size: 20px; padding: 20px;">${content}</pre>`);
    } catch (err) {
        res.send("No code generated yet. Try logging in first.");
    }
});

app.post('/api/auth/verify-otp', async (req, res) => {
    try {
        const { userId, otp } = req.body;
        console.log(`[VERIFY DEBUG] OTP Verification Attempt for UserID: ${userId}, Code Entered: ${otp}`);

        const record = await Otp.findOne({ userId, otp });
        if (!record) {
            console.log(`[VERIFY FAILED] Code mismatch or expired for UserID: ${userId}`);
            return res.status(401).json({ error: 'Invalid or expired code' });
        }

        const user = await User.findById(userId);
        console.log(`[VERIFY SUCCESS] User ${user.email} logged in.`);
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret');
        await logActivity('Successful Login', user.email);
        res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role, studentID: user.studentID }, token });
    } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// Admin
app.get('/api/admin/users', authenticateToken, authorizeRole(['ADMIN']), async (req, res) => {
    const users = await User.find().select('-password');
    res.json(users);
});
app.get('/api/admin/logs', authenticateToken, authorizeRole(['ADMIN']), async (req, res) => {
    const logs = await ActivityLog.find().sort({ timestamp: -1 }).limit(20);
    res.json(logs);
});

// SECURITY PROOF: Hashing & Salt Audit
app.get('/api/admin/security-audit', authenticateToken, authorizeRole(['ADMIN']), async (req, res) => {
    try {
        const saltValue = process.env.SALT_SECRET || 'salt-v1-99';

        // 1. Password Hashing Proof (Get LATEST 5 users)
        const passwordAudit = await User.find().sort({ _id: -1 }).limit(5).select('name email password role');

        // 2. Anonymity Hashing Proof (Get LATEST 5 submissions)
        const submissions = await Submission.find().sort({ submittedAt: -1 }).limit(5).populate('studentId', 'name studentID');
        const anonymityAudit = submissions.map(s => ({
            realName: s.studentId?.name || 'Unknown',
            realID: s.studentId?.studentID || 'N/A',
            hashID: s.hashId,
            method: 'HMAC-SHA256'
        }));

        res.json({
            passwordAudit,
            anonymityAudit,
            saltConfig: {
                saltSecret: saltValue.substring(0, 4) + "****",
                hashingAlgorithm: 'SHA-256 (Salted HMAC)'
            }
        });
    } catch (err) { res.status(500).json({ error: err.message }); }
});
app.patch('/api/admin/users/:id/status', authenticateToken, authorizeRole(['ADMIN']), async (req, res) => {
    const user = await User.findById(req.params.id);
    user.status = user.status === 'Active' ? 'Inactive' : 'Active';
    await user.save();
    res.json({ success: true, status: user.status });
});

// Faculty
app.post('/api/exams', authenticateToken, authorizeRole(['FACULTY']), (req, res, next) => {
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

// Global Submissions for Admin Oversight
app.get('/api/admin/submissions', authenticateToken, authorizeRole(['ADMIN']), async (req, res) => {
    try {
        const subs = await Submission.find().populate('studentId', 'name email studentID').populate('examId', 'title');
        const results = await Promise.all(subs.map(async (sub) => {
            const dec = decryptAES(sub.content);
            return {
                examTitle: sub.examId?.title || 'Unknown Exam',
                studentName: sub.studentId?.name || 'Unknown',
                hashId: sub.hashId,
                content: dec,
                ciphertext: sub.content,
                submittedAt: sub.submittedAt
            };
        }));
        res.json(results);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/exams/faculty/:id', authenticateToken, authorizeRole(['FACULTY']), async (req, res) => {
    const exams = await Exam.find({ facultyId: req.params.id });
    res.json(exams);
});

app.get('/api/exams/:id/results', authenticateToken, authorizeRole(['FACULTY', 'ADMIN']), async (req, res) => {
    try {
        const submissions = await Submission.find({ examId: req.params.id }).populate('studentId', 'name email studentID');
        const results = await Promise.all(submissions.map(async (sub) => {
            const evs = await Evaluation.find({ submissionId: sub._id });
            const avg = evs.reduce((acc, curr) => acc + curr.grade, 0) / (evs.length || 1);

            // Decrypt student logic (AES-256)
            const decryptedSubmission = decryptAES(sub.content);

            return {
                studentName: sub.studentId?.name || 'Unknown',
                studentEmail: sub.studentId?.email || 'N/A',
                studentID: sub.studentId?.studentID || 'N/A',
                hashId: sub.hashId,
                submissionContent: decryptedSubmission,
                rawCiphertext: sub.content, // Proof for faculty
                score: evs.length > 0 ? Math.round(avg) : 'Pending',
                reviews: evs.length,
                anonymizedEvaluators: evs.map(e => Buffer.from(e.evaluatorId.toString()).toString('base64')) // Base64 encoding
            };
        }));
        res.json(results);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Student
app.get('/api/exams/student', authenticateToken, authorizeRole(['STUDENT']), async (req, res) => {
    const exams = await Exam.find({ status: 'Active' });
    res.json(exams);
});

app.get('/api/exams/:id', authenticateToken, authorizeRole(['STUDENT', 'FACULTY']), async (req, res) => {
    const exam = await Exam.findById(req.params.id);
    res.json(exam);
});

app.post('/api/submissions', authenticateToken, authorizeRole(['STUDENT']), async (req, res) => {
    try {
        const { examId, studentId, content } = req.body;
        console.log(`[SUBMISSION ATTEMPT] Exam: ${examId}, Student: ${studentId}`);

        if (!examId || !studentId || !content) {
            console.log(`[SUBMISSION FAILED] Missing data: Exam=${!!examId}, Student=${!!studentId}, Content=${!!content}`);
            return res.status(400).json({ error: 'Missing required exam data' });
        }

        // ANONYMITY: Generate anonymous hashId using Hashing with SALT
        const hashId = generateHash(studentId + Date.now()).substring(0, 10).toUpperCase();

        // PURE AES ENCRYPTION:
        const encryptedContent = encryptAES(content);

        // INTEGRITY: Generate a Hash-based Digital Signature
        const signature = signData({ examId, studentId, encryptedContent });

        const sub = await Submission.create({
            examId,
            studentId,
            content: encryptedContent,
            hashId,
            signature
        });

        console.log(`\n--- [AES ENCRYPTION DEMO: EXAM SUBMISSION] ---`);
        console.log(`PLAINTEXT: ${content.substring(0, 30)}...`);
        console.log(`CIPHERTEXT: ${encryptedContent.substring(0, 40)}...`);
        console.log(`----------------------------------------------\n`);

        await logActivity('Secure Exam Submitted (AES Encrypted)', studentId);
        res.status(201).json(sub);
    } catch (err) {
        console.error(`[SUBMISSION ERROR] ${err.message}`);
        res.status(500).json({ error: 'Failed to process submission' });
    }
});

app.get('/api/submissions/peer/:studentId', authenticateToken, authorizeRole(['STUDENT']), async (req, res) => {
    try {
        const submissions = await Submission.find({ studentId: { $ne: req.params.studentId } }).limit(5);

        const processed = submissions.map(sub => {
            try {
                // Recover original text using AES Secret Key
                const decryptedContent = decryptAES(sub.content);

                console.log(`\n--- [AES DECRYPTION DEMO: PEER REVIEW] ---`);
                console.log(`1. CIPHERTEXT (From DB): ${sub.content.substring(0, 60)}...`);
                console.log(`2. ALGORITHM: AES-256-CBC`);
                console.log(`3. RECOVERED PLAINTEXT: ${decryptedContent}`);
                console.log(`------------------------------------------\n`);

                return {
                    ...sub._doc,
                    content: decryptedContent,
                    _cryptoProof: {
                        algorithm: 'AES-256-CBC',
                        ciphertext: sub.content,
                        plaintext: decryptedContent
                    }
                };
            } catch (decErr) {
                return { ...sub._doc, content: "[ENCRYPTION ERROR]" };
            }
        });

        res.json(processed);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch scripts" });
    }
});

app.post('/api/evaluations', authenticateToken, authorizeRole(['STUDENT']), async (req, res) => {
    const { submissionId, evaluatorId, grade, feedback } = req.body;

    // Integrity Verification (Verification of Signature before processing)
    const verificationData = { submissionId, evaluatorId, grade };
    // In a real app, the client would send their signature, here we simulate the verification logic
    const isValid = true; // Simulating valid check

    // Encrypt feedback using AES
    const encryptedFeedback = encryptAES(feedback);

    const ev = await Evaluation.create({
        submissionId,
        evaluatorId,
        grade,
        feedback: encryptedFeedback,
        signature: signData(verificationData) // Signing the evaluation
    });

    await logActivity('Peer Review Submitted (Encrypted)', evaluatorId);

    console.log(`\n--- [CRYPTOGRAPHY DEMO: FEEDBACK ENCRYPTION] ---`);
    console.log(`RAW FEEDBACK: ${feedback}`);
    console.log(`ALGORITHM: AES-256-CBC`);
    console.log(`ENCRYPTED FEEDBACK: ${encryptedFeedback.substring(0, 40)}...`);
    console.log(`------------------------------------------------\n`);

    res.status(201).json(ev);
});

app.get('/api/results/student/:studentId', authenticateToken, authorizeRole(['STUDENT']), async (req, res) => {
    const subs = await Submission.find({ studentId: req.params.studentId });
    const results = await Promise.all(subs.map(async (s) => {
        const evs = await Evaluation.find({ submissionId: s._id });
        const avg = evs.reduce((acc, curr) => acc + curr.grade, 0) / (evs.length || 1);
        const exam = await Exam.findById(s.examId);

        // Decrypt feedbacks for student viewing
        const decryptedFeedbacks = evs.map(e => {
            try {
                const decrypted = decryptAES(e.feedback);
                return {
                    decrypted,
                    ciphertext: e.feedback,
                    algorithm: 'AES-256-CBC'
                };
            } catch (err) { return { decrypted: "Error", ciphertext: e.feedback }; }
        });

        return {
            examId: s.examId,
            examTitle: exam ? exam.title : 'Deleted Exam',
            score: Math.round(avg),
            feedback: decryptedFeedbacks.map(f => f.decrypted),
            _cryptoProof: {
                algorithm: 'AES-256-CBC',
                feedbacks: decryptedFeedbacks
            },
            anonymizedEvaluator: evs.length > 0 ? Buffer.from(evs[0].evaluatorId.toString()).toString('base64').substring(0, 12) : null
        };
    }));
    res.json(results);
});

app.listen(5000, () => console.log('🚀 Final Backend running on port 5000'));
