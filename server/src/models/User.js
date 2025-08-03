import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// export enum UserRole {
//   ADMIN = 'admin',
//   TEACHER = 'teacher',
//   STUDENT = 'student'
// }

// Define the interface for our user document
// export interface IUser extends mongoose.Document {
//   firstName: string;
//   lastName: string;
//   email: string;
//   password: string;
//   role: UserRole;
//   schoolId: mongoose.Types.ObjectId;
//   profilePicture: string;
//   studentId?: string;
//   active: boolean;
//   lastLogin?: Date;
//   resetPasswordToken?: string;
//   resetPasswordExpire?: Date;
//   createdAt: Date;
//   updatedAt: Date;
  
//   // Custom methods
//   comparePassword(candidatePassword: string): Promise<boolean>;
// }

// Define the interface for user input (when creating a user)
// export interface IUserInput {
//   firstName: string;
//   lastName: string;
//   email: string;
//   password: string;
//   schoolId: mongoose.Types.ObjectId;
//   role?: UserRole;
//   profilePicture?: string;
//   studentId?: string;
// }

const UserRole = Object.freeze({
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student'
});

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
      select: false // Don't return password by default
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.STUDENT
    },
    schoolId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'School',
      required: [true, 'School ID is required']
    },
    profilePicture: {
      type: String,
      default: 'default-avatar.png'
    },
    studentId: {
      type: String,
      sparse: true, // Only indexed if it exists
    },
    active: {
      type: Boolean,
      default: true
    },
    lastLogin: {
      type: Date
    },
    // Reset password fields
    resetPasswordToken: String,
    resetPasswordExpire: Date
  },
  {
    timestamps: true
  }
);

// Create compound index for faster queries across schools
userSchema.index({ email: 1, schoolId: 1 }, { unique: true });
userSchema.index({ schoolId: 1, role: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash the password if it's modified or new
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

const User = mongoose.model('User', userSchema);

export default User;
