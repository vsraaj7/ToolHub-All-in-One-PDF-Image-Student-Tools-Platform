import { prisma } from '../prisma/client.js';

/**
 * CGPA Calculator - purely calculation, no storage needed
 * POST /api/student/cgpa
 * Body: { subjects: [{ name, credits, grade }] }
 */
export const calculateCGPA = (req, res, next) => {
  try {
    const { subjects } = req.body;

    if (!subjects || !Array.isArray(subjects) || subjects.length === 0) {
      return res.status(400).json({
        error: true,
        message: 'Please provide at least one subject with credits and grade'
      });
    }

    // Validate subjects
    for (const subject of subjects) {
      if (typeof subject.credits !== 'number' || subject.credits <= 0) {
        return res.status(400).json({
          error: true,
          message: `Invalid credits for subject: ${subject.name || 'unknown'}`
        });
      }
      if (typeof subject.grade !== 'number' || subject.grade < 0 || subject.grade > 10) {
        return res.status(400).json({
          error: true,
          message: `Invalid grade for subject: ${subject.name || 'unknown'}. Grade must be between 0 and 10`
        });
      }
    }

    // Calculate total credits and weighted grade points
    let totalCredits = 0;
    let totalGradePoints = 0;

    for (const subject of subjects) {
      totalCredits += subject.credits;
      totalGradePoints += subject.credits * subject.grade;
    }

    const cgpa = totalGradePoints / totalCredits;
    const percentage = ((totalGradePoints / (totalCredits * 10)) * 100).toFixed(2); // Assuming 10-point scale to percentage

    res.json({
      success: true,
      data: {
        cgpa: cgpa.toFixed(2),
        percentage,
        totalCredits,
        totalSubjects: subjects.length
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Attendance Calculator
 * POST /api/student/attendance
 * Body: { totalClasses, attendedClasses, requiredPercentage = 75 }
 */
export const calculateAttendance = (req, res, next) => {
  try {
    const { totalClasses, attendedClasses, requiredPercentage = 75 } = req.body;

    if (typeof totalClasses !== 'number' || totalClasses <= 0) {
      return res.status(400).json({
        error: true,
        message: 'Invalid total classes'
      });
    }

    if (typeof attendedClasses !== 'number' || attendedClasses < 0) {
      return res.status(400).json({
        error: true,
        message: 'Invalid attended classes'
      });
    }

    if (attendedClasses > totalClasses) {
      return res.status(400).json({
        error: true,
        message: 'Attended classes cannot exceed total classes'
      });
    }

    const currentPercentage = ((attendedClasses / totalClasses) * 100).toFixed(2);

    // Calculate classes needed to reach required percentage
    let classesNeeded = 0;
    let safeClasses = 0;

    if (parseFloat(currentPercentage) < requiredPercentage) {
      // Formula: (attended + x) / (total + x) >= requiredPercentage / 100
      // Solve for x: x >= (required * total - 100 * attended) / (100 - required)
      const x = Math.ceil((requiredPercentage * totalClasses - 100 * attendedClasses) / (100 - requiredPercentage));
      classesNeeded = Math.max(0, x);
    } else {
      // Calculate how many classes can be bunked while maintaining requirement
      // (attended) / (total + x) >= requiredPercentage / 100
      const maxTotal = Math.floor((attendedClasses * 100) / requiredPercentage);
      safeClasses = maxTotal - totalClasses;
    }

    // Predict future scenarios
    const scenarios = [];
    for (let i = 0; i <= Math.min(20, Math.max(classesNeeded, 20)); i++) {
      const futureAttended = attendedClasses + i;
      const futureTotal = totalClasses + i;
      const futurePercentage = ((futureAttended / futureTotal) * 100).toFixed(2);
      scenarios.push({
        classesAttended: futureAttended,
        totalClasses: futureTotal,
        percentage: futurePercentage,
        meetsRequirement: parseFloat(futurePercentage) >= requiredPercentage
      });
    }

    res.json({
      success: true,
      data: {
        currentPercentage: parseFloat(currentPercentage),
        requiredPercentage,
        status: parseFloat(currentPercentage) >= requiredPercentage ? 'SAFE' : 'AT_RISK',
        classesNeeded,
        safeClasses,
        scenarios: scenarios.slice(0, 10) // Return first 10 scenarios
      }
    });
  } catch (error) {
    next(error);
  }
};

export default {
  calculateCGPA,
  calculateAttendance
};
