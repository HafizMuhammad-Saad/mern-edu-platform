// import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import School from '../models/School.js';

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallbacksecret', {
    expiresIn: '2592000'
  });
};

// @desc    Register a user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, schoolDomain, role } = req.body;
    
    // Validate required fields
    if (!firstName || !lastName || !email || !password || !schoolDomain, !role) {
      res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
      return;
    }
    
    // Find school by domain
    const school = await School.findOne({ domain: schoolDomain.toLowerCase() });
    
    if (!school) {
      res.status(404).json({
        success: false,
        error: 'School not found with the provided domain'
      });
      return;
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase(), schoolId: school._id });
    
    if (existingUser) {
      res.status(400).json({
        success: false,
        error: 'User already exists with this email in this school'
      });
      return;
    }
    
    // Create new user (default role is student)
    const user = await User.create({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password,
      schoolId: school._id,
      role
    });
    
    // Return token
    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        schoolId: user.schoolId
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Server error during registration'
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password, schoolDomain } = req.body;
    
    // Validate required fields
    if (!email || !password || !schoolDomain) {
      res.status(400).json({
        success: false,
        error: 'Please provide email, password, and school domain'
      });
      return;
    }
    
    // Find school by domain
    const school = await School.findOne({ domain: schoolDomain.toLowerCase() });
    
    if (!school) {
      res.status(404).json({
        success: false,
        error: 'School not found with the provided domain'
      });
      return;
    }
    
    // Find user by email and school
    const user = await User.findOne({ 
      email: email.toLowerCase(), 
      schoolId: school._id 
    }).select('+password');
    
    if (!user) {
      res.status(404).json({
        success: false,
        error: 'Invalid credentials'
      });
      return;
    }
    
    // Check if user is active
    if (!user.active) {
      res.status(403).json({
        success: false,
        error: 'Your account has been deactivated. Please contact an administrator.'
      });
      return;
    }
    
    // Check if password matches
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
      return;
    }
    
    // Update last login time
    user.lastLogin = new Date();
    await user.save();
    
    // Return token
    res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        schoolId: user.schoolId,
        school: {
          id: school._id,
          name: school.name,
          domain: school.domain,
          settings: school.settings
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Server error during login'
    });
  }
};