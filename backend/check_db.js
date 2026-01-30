const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: String, email: { type: String, unique: true }, password: { type: String, required: true }, role: String
});
const User = mongoose.model('User', UserSchema);

async function check() {
    await mongoose.connect('mongodb://127.0.0.1:27017/secure_eval?directConnection=true', {
        serverSelectionTimeoutMS: 2000
    });
    const count = await User.countDocuments();
    console.log(`DB_USER_COUNT: ${count}`);
    const users = await User.find();
    users.forEach(u => console.log(`USER: ${u.email} (${u.role})`));
    process.exit();
}
check().catch(err => { console.error(err); process.exit(1); });
