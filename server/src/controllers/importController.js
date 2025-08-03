// import { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
// import { fileURLToPath } from 'url';
import { importStudentsFromCsv, importClassesFromCsv } from '../utils/csvImporter.js';

// Create uploads directory if it doesn't exist
const __filename = path.dirname(process.cwd())
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '../../uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  },
});

// Create multer upload middleware
export const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

// @desc    Import students from CSV
// @route   POST /api/import/students
// @access  Private (Admin/Teacher)
export const importStudents = async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        error: 'Please upload a CSV file'
      });
      return;
    }
    
    const schoolId = req.body.schoolId;
    
    if (!schoolId) {
      res.status(400).json({
        success: false,
        error: 'School ID is required'
      });
      return;
    }
    
    const result = await importStudentsFromCsv(req.file.path, schoolId);
    
    // Delete the file after processing
    fs.unlinkSync(req.file.path);
    
    if (result.success) {
      res.status(200).json({
        success: true,
        message: `Successfully imported ${result.count} students`,
        warnings: result.errors.length > 0 ? result.errors : undefined
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Failed to import students',
        details: result.errors
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Server error during import'
    });
  }
};

// @desc    Import classes from CSV
// @route   POST /api/import/classes
// @access  Private (Admin)
export const importClasses = async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        error: 'Please upload a CSV file'
      });
      return;
    }
    
    const schoolId = req.body.schoolId;
    
    if (!schoolId) {
      res.status(400).json({
        success: false,
        error: 'School ID is required'
      });
      return;
    }
    
    const result = await importClassesFromCsv(req.file.path, schoolId);
    
    // Delete the file after processing
    fs.unlinkSync(req.file.path);
    
    if (result.success) {
      res.status(200).json({
        success: true,
        message: `Successfully imported ${result.count} classes`,
        warnings: result.errors.length > 0 ? result.errors : undefined
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Failed to import classes',
        details: result.errors
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Server error during import'
    });
  }
};