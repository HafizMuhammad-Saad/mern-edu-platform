import fs from 'fs';
import path from 'path';
import  parse  from 'papaparse';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Class from '../models/Class.js';

// interface StudentImportRow {
//   firstName: string;
//   lastName: string;
//   email: string;
//   studentId: string;
// }

// interface ClassImportRow {
//   name: string;
//   code: string;
//   description: string;
//   teacherEmail: string;
//   semester: string;
//   year: string;
//   capacity: string;
//   startDate: string;
//   endDate: string;
// }

/**
 * Import students from CSV file
 * @param filePath Path to the CSV file
 * @param schoolId ID of the school to import students for
 */
export const importStudentsFromCsv = async (
  filePath,
  schoolId
) => {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    const { data, errors } = parse<StudentImportRow>(fileContent, {
      header: true,
      skipEmptyLines: true
    });
    
    if (errors.length > 0) {
      return {
        success: false,
        count: 0,
        errors: errors.map(e => `Row ${e.row}: ${e.message}`)
      };
    }
    
    const importErrors = [];
    let importCount = 0;
    
    // Process each row
    for (const row of data) {
      try {
        // Validate required fields
        if (!row.firstName || !row.lastName || !row.email) {
          importErrors.push(`Missing required fields for student: ${JSON.stringify(row)}`);
          continue;
        }
        
        // Check if student already exists by email in this school
        const existingStudent = await User.findOne({
          email: row.email.toLowerCase(),
          schoolId
        });
        
        if (existingStudent) {
          // Update existing student
          existingStudent.firstName = row.firstName;
          existingStudent.lastName = row.lastName;
          existingStudent.studentId = row.studentId;
          await existingStudent.save();
        } else {
          // Create new student with default password
          await User.create({
            firstName: row.firstName,
            lastName: row.lastName,
            email: row.email.toLowerCase(),
            studentId: row.studentId,
            password: 'password123', // Should be changed on first login
            role: User.STUDENT,
            schoolId
          });
        }
        
        importCount++;
      } catch (error) {
        importErrors.push(`Error importing student ${row.email}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
    
    return {
      success: true,
      count: importCount,
      errors: importErrors
    };
  } catch (error) {
    return {
      success: false,
      count: 0,
      errors: [error instanceof Error ? error.message : 'Unknown error during import']
    };
  }
};

/**
 * Import classes from CSV file
 * @param filePath Path to the CSV file
 * @param schoolId ID of the school to import classes for
 */
export const importClassesFromCsv = async (
  filePath,
  schoolId
) => {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    const { data, errors } = parse<ClassImportRow>(fileContent, {
      header: true,
      skipEmptyLines: true
    });
    
    if (errors.length > 0) {
      return {
        success: false,
        count: 0,
        errors: errors.map(e => `Row ${e.row}: ${e.message}`)
      };
    }
    
    const importErrors = [];
    let importCount = 0;
    
    // Process each row
    for (const row of data) {
      try {
        // Validate required fields
        if (!row.name || !row.code || !row.teacherEmail) {
          importErrors.push(`Missing required fields for class: ${JSON.stringify(row)}`);
          continue;
        }
        
        // Find the teacher by email
        const teacher = await User.findOne({
          email: row.teacherEmail.toLowerCase(),
          schoolId,
          role: User.TEACHER
        });
        
        if (!teacher) {
          importErrors.push(`Teacher not found with email: ${row.teacherEmail}`);
          continue;
        }
        
        // Check if class already exists
        const existingClass = await Class.findOne({
          code: row.code,
          schoolId
        });
        
        const classData = {
          name: row.name,
          code: row.code,
          description: row.description,
          teacherId: teacher._id,
          schoolId,
          semester: row.semester || 'Fall',
          year: parseInt(row.year) || new Date().getFullYear(),
          capacity: parseInt(row.capacity) || 30,
          schedule: {
            startDate: row.startDate ? new Date(row.startDate) : new Date(),
            endDate: row.endDate ? new Date(row.endDate) : new Date(new Date().setMonth(new Date().getMonth() + 4))
          }
        };
        
        if (existingClass) {
          // Update existing class
          await Class.findByIdAndUpdate(existingClass._id, classData);
        } else {
          // Create new class
          await Class.create(classData);
        }
        
        importCount++;
      } catch (error) {
        importErrors.push(`Error importing class ${row.code}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
    
    return {
      success: true,
      count: importCount,
      errors: importErrors
    };
  } catch (error) {
    return {
      success: false,
      count: 0,
      errors: [error instanceof Error ? error.message : 'Unknown error during import']
    };
  }
};