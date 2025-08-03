// import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Extend Request type to include user
// declare global {
//   namespace Express {
//     interface Request {
//       user?: any;
//     }
//   }
// }

// Middleware to protect routes
export const protect = async (
  req,
  res,
  next
) => {
  try {
    let token;
    
    // Check if token exists in headers
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      res.status(401).json({
        error: 'NO token provided',
        success: false,
        message: 'Please provide a valid token to this route'
      });
      return;
    }
    
    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET) ;
      if (!decoded) {
        return res.status(401).json({
          success: false,
          error: 'Invalid token',
          message: 'The provided token is invalid or has expired'
        });
      }
      
      // Find user by id
      const user = await User.findById(decoded.id);
      
      if (!user) {
        res.status(404).json({
          success: false,
          error: 'User not found',
                    message: 'The user associated with the provided token does not exist'

        });
        return;
      }
      
      // Check if user is active
      if (!user.active) {
        res.status(403).json({
          success: false,
          error: 'Your account has been deactivated',
          message: 'Please contact support for assistance'
        });
        return;
      }
      
      // Set user in request
      req.user = user;
      next();
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          error: 'Token expired',
          message: 'The provided token has expired and you need to obtain a new one'
        });
      } else if (error.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          error: 'Invalid token',
          message: 'The provided token is invalid or has been tampered with'
        });
      } else {
        return res.status(500).json({
          success: false,
          error: 'Internal server error',
          message: 'An unexpected error occurred while verifying the token'
        });
      }
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'An unexpected error occurred while processing the request'
    });
  }
};

// Middleware to restrict access based on role
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Not authorized to access this route'
      });
      return;
    }
    
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: `User role ${req.user.role} is not authorized to access this route`
      });
      return;
    }
    
    next();
  };
};