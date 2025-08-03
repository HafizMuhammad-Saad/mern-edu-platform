import Class from '../models/Class.js';
import User from '../models/User.js';
import asyncHandler from 'express-async-handler'; // optional but neat error handling

// @desc    Get all classes for current school
// @route   GET /api/classes
// @access  Private (admin/teacher/student based on protect middleware)
export const getClasses = asyncHandler(async (req, res) => {
  const schoolId = req.user.schoolId;

  const classes = await Class.find({ schoolId }).populate('teacherId', 'firstName lastName');

  res.status(200).json({ success: true, data: classes });
});


// @desc    Get single class by ID
// @route   GET /api/classes/:id
// @access  Private
export const getClass = asyncHandler(async (req, res) => {
  const classItem = await Class.findById(req.params.id).populate('teacherId students');

  if (!classItem) {
    res.status(404);
    throw new Error('Class not found');
  }

  res.status(200).json({ success: true, data: classItem });
});


// @desc    Create new class
// @route   POST /api/classes
// @access  Private (admin or teacher)
export const createClass = asyncHandler(async (req, res) => {
  const {
    name,
    code,
    description,
    schedule,
    capacity,
    semester,
    year,
  } = req.body;

  const newClass = new Class({
    name,
    code,
    description,
    schedule,
    capacity,
    semester,
    year,
    schoolId: req.user.schoolId,
    teacherId: req.user._id, // assuming logged-in teacher/admin is creator
  });

  const saved = await newClass.save();
  res.status(201).json({ success: true, data: saved });
});


// @desc    Update a class
// @route   PUT /api/classes/:id
// @access  Private (admin or teacher)
export const updateClass = asyncHandler(async (req, res) => {
  const classItem = await Class.findById(req.params.id);

  if (!classItem) {
    res.status(404);
    throw new Error('Class not found');
  }

  // Optional: check if user is the assigned teacher or admin

  Object.assign(classItem, req.body);

  const updated = await classItem.save();
  res.status(200).json({ success: true, data: updated });
});


// @desc    Delete a class
// @route   DELETE /api/classes/:id
// @access  Private (admin only)
export const deleteClass = asyncHandler(async (req, res) => {
  const classItem = await Class.findById(req.params.id);

  if (!classItem) {
    res.status(404);
    throw new Error('Class not found');
  }

  await classItem.remove();

  res.status(200).json({ success: true, message: 'Class deleted' });
});


// @desc    Enroll student in class
// @route   POST /api/classes/:id/enroll
// @access  Private (student self-enroll or admin assigns)
export const enrollStudent = asyncHandler(async (req, res) => {
  const classItem = await Class.findById(req.params.id);

  if (!classItem) {
    res.status(404);
    throw new Error('Class not found');
  }

  const studentId = req.user._id;

  if (classItem.students.includes(studentId)) {
    res.status(400);
    throw new Error('Student already enrolled');
  }

  classItem.students.push(studentId);
  await classItem.save();

  res.status(200).json({ success: true, message: 'Enrolled successfully' });
});


// @desc    Remove a student from class
// @route   DELETE /api/classes/:id/enroll/:studentId
// @access  Private (admin or teacher)
export const removeStudent = asyncHandler(async (req, res) => {
  const classItem = await Class.findById(req.params.id);

  if (!classItem) {
    res.status(404);
    throw new Error('Class not found');
  }

  classItem.students = classItem.students.filter(
    (studentId) => studentId.toString() !== req.params.studentId
  );

  await classItem.save();
  res.status(200).json({ success: true, message: 'Student removed' });
});
