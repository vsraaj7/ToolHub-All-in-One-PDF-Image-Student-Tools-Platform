import { PDFDocument, rgb } from 'pdf-lib';
import { prisma } from '../prisma/client.js';
import { uploadPdf } from '../utils/cloudinary.js';

/**
 * Create a resume from JSON data
 * POST /api/resume
 */
export const createResume = async (req, res, next) => {
  try {
    const { resumeData, template = 'modern' } = req.body;

    if (!resumeData || !resumeData.personalInfo) {
      return res.status(400).json({
        error: true,
        message: 'Invalid resume data. Please provide personal info at minimum.'
      });
    }

    // Check resume limit for free users
    if (req.user?.plan === 'FREE') {
      const resumeCount = await prisma.resume.count({
        where: { userId: req.user.id }
      });

      if (resumeCount >= 1) {
        return res.status(403).json({
          error: true,
          message: 'Free plan allows only 1 saved resume. Upgrade to Premium for unlimited resumes.',
          upgradeUrl: '/pricing'
        });
      }
    }

    // Generate PDF
    const pdfDoc = await PDFDocument.create();
    const helvetica = await pdfDoc.embedFont('Helvetica');
    const helveticaBold = await pdfDoc.embedFont('Helvetica-Bold');

    // Add page
    const page = pdfDoc.addPage([595, 842]); // A4 size

    let y = 800;

    // Header Section
    const name = resumeData.personalInfo.name || 'Your Name';
    page.drawText(name, {
      x: 50,
      y,
      size: 24,
      font: helveticaBold,
      color: rgb(0, 0, 0)
    });

    y -= 30;

    // Contact info
    const contactParts = [];
    if (resumeData.personalInfo.email) contactParts.push(resumeData.personalInfo.email);
    if (resumeData.personalInfo.phone) contactParts.push(resumeData.personalInfo.phone);
    if (resumeData.personalInfo.linkedin) contactParts.push(resumeData.personalInfo.linkedin);

    if (contactParts.length > 0) {
      page.drawText(contactParts.join(' | '), {
        x: 50,
        y,
        size: 10,
        font: helvetica,
        color: rgb(0.3, 0.3, 0.3)
      });
      y -= 20;
    }

    // Section separator
    page.drawLine({
      start: { x: 50, y },
      end: { x: 545, y },
      color: rgb(0.8, 0.8, 0.8),
      thickness: 1
    });
    y -= 20;

    // Help function to draw a section
    const drawSection = (title, content, yStart) => {
      let currentY = yStart;

      // Section title
      page.drawText(title.toUpperCase(), {
        x: 50,
        y: currentY,
        size: 12,
        font: helveticaBold,
        color: rgb(0, 0, 0)
      });
      currentY -= 18;

      // Content
      if (typeof content === 'string') {
        const lines = content.split('\n');
        for (const line of lines) {
          if (currentY < 80) return null; // No more space
          page.drawText(line, {
            x: 50,
            y: currentY,
            size: 10,
            font: helvetica,
            color: rgb(0.2, 0.2, 0.2)
          });
          currentY -= 14;
        }
      } else if (Array.isArray(content)) {
        for (const item of content) {
          if (currentY < 80) return null;

          const itemText = item.title || item;
          page.drawText(itemText, {
            x: 50,
            y: currentY,
            size: 11,
            font: helvetica,
            color: rgb(0, 0, 0)
          });
          currentY -= 14;

          if (item.description || item.details) {
            const desc = item.description || item.details || '';
            const lines = desc.split('\n');
            for (const line of lines) {
              if (currentY < 80) return null;
              page.drawText(line, {
                x: 70,
                y: currentY,
                size: 9,
                font: helvetica,
                color: rgb(0.4, 0.4, 0.4)
              });
              currentY -= 12;
            }
          }

          if (item.date || item.years) {
            const dateText = item.date || `${item.years} years`;
            page.drawText(dateText, {
              x: 400,
              y: currentY + 14,
              size: 9,
              font: helvetica,
              color: rgb(0.5, 0.5, 0.5)
            });
          }

          currentY -= 8;
        }
      }

      return currentY;
    };

    // Summary / Objective
    if (resumeData.summary) {
      y = drawSection('PROFESSIONAL SUMMARY', resumeData.summary, y) - 20;
    }

    // Experience
    if (resumeData.experience && resumeData.experience.length > 0) {
      y = drawSection('WORK EXPERIENCE', resumeData.experience, y) - 20;
    }

    // Education
    if (resumeData.education && resumeData.education.length > 0) {
      y = drawSection('EDUCATION', resumeData.education, y) - 20;
    }

    // Skills
    if (resumeData.skills && resumeData.skills.length > 0) {
      y = drawSection('SKILLS', resumeData.skills.join(', '), y) - 20;
    }

    // Projects
    if (resumeData.projects && resumeData.projects.length > 0) {
      y = drawSection('PROJECTS', resumeData.projects, y) - 20;
    }

    const pdfBytes = await pdfDoc.save();

    // Upload to Cloudinary
    const uploadResult = await uploadPdf(pdfBytes, 'resumes');

    // Save resume to database
    const resumeRecord = await prisma.resume.create({
      data: {
        userId: req.user.id,
        resumeData: resumeData,
        resumePdfUrl: uploadResult.url,
        template
      }
    });

    res.json({
      success: true,
      message: 'Resume created successfully',
      data: {
        resume: {
          id: resumeRecord.id,
          pdfUrl: uploadResult.url,
          fileName: `resume-${resumeRecord.id}.pdf`,
          template: resumeRecord.template
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all resumes for current user
 * GET /api/resume
 */
export const getUserResumes = async (req, res, next) => {
  try {
    const resumes = await prisma.resume.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        resumeData: true,
        resumePdfUrl: true,
        template: true,
        createdAt: true
      }
    });

    res.json({
      success: true,
      data: { resumes }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single resume by ID
 * GET /api/resume/:id
 */
export const getResume = async (req, res, next) => {
  try {
    const { id } = req.params;

    const resume = await prisma.resume.findFirst({
      where: {
        id,
        userId: req.user.id // Only owner can access
      }
    });

    if (!resume) {
      return res.status(404).json({
        error: true,
        message: 'Resume not found'
      });
    }

    res.json({
      success: true,
      data: { resume }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete resume
 * DELETE /api/resume/:id
 */
export const deleteResume = async (req, res, next) => {
  try {
    const { id } = req.params;

    const resume = await prisma.resume.findFirst({
      where: {
        id,
        userId: req.user.id
      }
    });

    if (!resume) {
      return res.status(404).json({
        error: true,
        message: 'Resume not found'
      });
    }

    await prisma.resume.delete({
      where: { id }
    });

    res.json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createResume,
  getUserResumes,
  getResume,
  deleteResume
};
