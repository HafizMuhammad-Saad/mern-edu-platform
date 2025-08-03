import mongoose from 'mongoose';

const schoolSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'School name is required'],
      trim: true,
      maxlength: [100, 'School name cannot be more than 100 characters']
    },
    domain: {
      type: String,
      required: [true, 'Domain is required'],
      trim: true,
      unique: true,
      lowercase: true
    },
    logo: {
      type: String,
      default: 'default-school-logo.png'
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String
    },
    contactEmail: {
      type: String,
      required: [true, 'Contact email is required'],
      trim: true,
      lowercase: true
    },
    contactPhone: {
      type: String,
      trim: true
    },
    active: {
      type: Boolean,
      default: true
    },
    settings: {
      theme: {
        primary: {
          type: String,
          default: '#1976d2' // Default MUI blue
        },
        secondary: {
          type: String,
          default: '#dc004e'
        }
      },
      features: {
        enableCsvImport: {
          type: Boolean,
          default: true
        },
        enableAiAssistant: {
          type: Boolean,
          default: true
        }
      }
    }
  },
  {
    timestamps: true
  }
);

// Create compound index for faster queries
schoolSchema.index({ name: 1, domain: 1 });

const School = mongoose.model('School', schoolSchema);

export default School;