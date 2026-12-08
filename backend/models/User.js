const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      maxlength: [256, 'Password value is too long'],
      select: false
    },
    phone: {
      type: String,
      trim: true,
      sparse: true,
      match: [/^\+?[0-9]{10,15}$/, 'Please enter a valid phone number with 10 to 15 digits']
    },
    role: {
      type: String,
      enum: {
        values: ['patient', 'doctor'],
        message: 'Role must be patient or doctor'
      },
      default: 'patient',
      required: [true, 'Role is required']
    }
  },
  { timestamps: true }
);

userSchema.set('toJSON', {
  virtuals: false,
  transform(_document, returned) {
    delete returned.password;
    delete returned.__v;
    return returned;
  }
});

module.exports = mongoose.model('User', userSchema);
