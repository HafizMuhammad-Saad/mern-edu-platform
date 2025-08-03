import express from 'express';
import { importStudents, importClasses, upload } from '../controllers/importController.js';

const router = express.Router();

router.post('/students', upload.single('file'), importStudents);
router.post('/classes', upload.single('file'), importClasses);

export default router;