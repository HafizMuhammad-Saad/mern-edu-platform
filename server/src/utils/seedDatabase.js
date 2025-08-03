import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import School from '../models/School.js';
import User from '../models/User.js';
import Class from '../models/Class.js';

// Load environment variables
dotenv.config();

// Sample data
const schools = [
  {
    name: 'Springfield High School',
    domain: 'springfield.edu',
    contactEmail: 'admin@springfield.edu',
    address: {
      street: '123 Main St',
      city: 'Springfield',
      state: 'IL',
      zipCode: '62701',
      country: 'USA'
    },
    settings: {
      theme: {
        primary: '#2196f3',
        secondary: '#ff9800'
      }
    }
  },
  {
    name: 'Riverdale Academy',
    domain: 'riverdale.edu',
    contactEmail: 'admin@riverdale.edu',
    address: {
      street: '456 Oak Ave',
      city: 'Riverdale',
      state: 'NY',
      zipCode: '10471',
      country: 'USA'
    },
    settings: {
      theme: {
        primary: '#673ab7',
        secondary: '#4caf50'
      }
    }
  }
];

// Seed database function
const seedDatabase = async () => {
  try {
    // Connect to the database
    await connectDB();
    
    // Clear existing data
    await School.deleteMany({});
    await User.deleteMany({});
    await Class.deleteMany({});
    
    console.log('Database cleared');
    
    // Create schools
    const createdSchools = await School.insertMany(schools);
    console.log(`${createdSchools.length} schools created`);
    
    // Create users for each school
    for (const school of createdSchools) {
      // Create admin user
      const adminUser = await User.create({
        firstName: 'Admin',
        lastName: 'User',
        email: `admin@${school.domain}`,
        password: 'password123', // will be hashed by pre-save hook
        role: User.ADMIN,
        schoolId: school._id
      });
      
      // Create teachers
      const teachers = [];
      for (let i = 1; i <= 5; i++) {
        const teacher = await User.create({
          firstName: `Teacher${i}`,
          lastName: 'Smith',
          email: `teacher${i}@${school.domain}`,
          password: 'password123',
          role: User.TEACHER,
          schoolId: school._id
        });
        teachers.push(teacher);
      }
      
      console.log(`Created admin and ${teachers.length} teachers for ${school.name}`);
      
      // Create students
      const students = [];
      for (let i = 1; i <= 50; i++) {
        const student = await User.create({
          firstName: `Student${i}`,
          lastName: 'Johnson',
          email: `student${i}@${school.domain}`,
          password: 'password123',
          role: User.STUDENT,
          schoolId: school._id,
          studentId: `S${1000 + i}`
        });
        students.push(student);
      }
      
      console.log(`Created ${students.length} students for ${school.name}`);
      
      // Create classes
      const subjects = ['Math', 'Science', 'History', 'English', 'Art'];
      const semesters = ['Fall', 'Spring'];
      const currentYear = new Date().getFullYear();
      
      for (let i = 0; i < teachers.length; i++) {
        for (let j = 0; j < 2; j++) { // Each teacher has 2 classes
          const subjectIndex = (i + j) % subjects.length;
          const semester = semesters[j % 2];
          
          const classStudents = [];
          // Assign 10-20 random students to each class
          const studentCount = Math.floor(Math.random() * 11) + 10;
          
          for (let k = 0; k < studentCount; k++) {
            const randomStudent = students[Math.floor(Math.random() * students.length)];
            if (!classStudents.includes(randomStudent._id)) {
              classStudents.push(randomStudent._id);
            }
          }
          
          await Class.create({
            name: `${subjects[subjectIndex]} ${101 + j}`,
            code: `${subjects[subjectIndex].substring(0, 3).toUpperCase()}${101 + j}`,
            description: `Introduction to ${subjects[subjectIndex]}`,
            schoolId: school._id,
            teacherId: teachers[i]._id,
            students: classStudents,
            schedule: {
              startDate: new Date(currentYear, j * 6, 1), // Jan or July 1st
              endDate: new Date(currentYear, j * 6 + 4, 1), // May or Nov 1st
              daysOfWeek: [1, 3, 5], // Mon, Wed, Fri
              startTime: '09:00',
              endTime: '10:30'
            },
            semester: semester,
            year: currentYear
          });
        }
      }
      
      console.log(`Created classes for ${school.name}`);
    }
    
    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed function
seedDatabase();