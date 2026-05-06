// Tool definitions and metadata
export const TOOLS = {
  MERGE_PDF: {
    id: 'MERGE_PDF',
    name: 'Merge PDF',
    description: 'Combine multiple PDF files into a single document quickly and easily.',
    icon: 'DocumentDuplicateIcon',
    route: '/merge-pdf',
    color: 'blue',
    accept: '.pdf',
    multiple: true,
    category: 'pdf'
  },
  SPLIT_PDF: {
    id: 'SPLIT_PDF',
    name: 'Split PDF',
    description: 'Extract specific pages or split PDF into multiple parts.',
    icon: 'ScissorsIcon',
    route: '/split-pdf',
    color: 'blue',
    accept: '.pdf',
    multiple: false,
    category: 'pdf'
  },
  COMPRESS_PDF: {
    id: 'COMPRESS_PDF',
    name: 'Compress PDF',
    description: 'Reduce PDF file size without losing quality.',
    icon: 'ArrowDownTrayIcon',
    route: '/compress-pdf',
    color: 'blue',
    accept: '.pdf',
    multiple: false,
    category: 'pdf'
  },
  JPG_TO_PDF: {
    id: 'JPG_TO_PDF',
    name: 'JPG to PDF',
    description: 'Convert JPG or PNG images to PDF document.',
    icon: 'PhotoIcon',
    route: '/jpg-to-pdf',
    color: 'green',
    accept: '.jpg,.jpeg,.png',
    multiple: true,
    category: 'pdf'
  },
  PDF_TO_JPG: {
    id: 'PDF_TO_JPG',
    name: 'PDF to JPG',
    description: 'Extract pages from PDF and save as JPG images.',
    icon: 'DocumentIcon',
    route: '/pdf-to-jpg',
    color: 'green',
    accept: '.pdf',
    multiple: false,
    category: 'pdf'
  },
  COMPRESS_IMAGE: {
    id: 'COMPRESS_IMAGE',
    name: 'Compress Image',
    description: 'Reduce image file size while preserving quality.',
    icon: 'ArrowDownIcon',
    route: '/compress-image',
    color: 'purple',
    accept: '.jpg,.jpeg,.png',
    multiple: false,
    category: 'image'
  },
  RESIZE_IMAGE: {
    id: 'RESIZE_IMAGE',
    name: 'Resize Image',
    description: 'Change image dimensions to any custom size.',
    icon: 'ArrowArrowElbowDownRightIcon',
    route: '/resize-image',
    color: 'purple',
    accept: '.jpg,.jpeg,.png',
    multiple: false,
    category: 'image'
  },
  CONVERT_IMAGE: {
    id: 'CONVERT_IMAGE',
    name: 'PNG ↔ JPG Converter',
    description: 'Convert between PNG and JPG formats instantly.',
    icon: 'ArrowsRightLeftIcon',
    route: '/convert-image',
    color: 'purple',
    accept: '.jpg,.jpeg,.png',
    multiple: false,
    category: 'image'
  },
  REMOVE_BG: {
    id: 'REMOVE_BG',
    name: 'Remove Background',
    description: 'AI-powered background removal from images.',
    icon: 'RectangleGroupIcon',
    route: '/remove-background',
    color: 'pink',
    accept: '.jpg,.jpeg,.png',
    multiple: false,
    category: 'image'
  },
  CGPA_CALCULATOR: {
    id: 'CGPA_CALCULATOR',
    name: 'CGPA Calculator',
    description: 'Calculate your CGPA/GPA from subject grades and credits.',
    icon: 'CalculatorIcon',
    route: '/cgpa',
    color: 'orange',
    accept: null,
    multiple: false,
    category: 'student'
  },
  ATTENDANCE_CALCULATOR: {
    id: 'ATTENDANCE_CALCULATOR',
    name: 'Attendance Calculator',
    description: 'Track attendance percentage and plan future classes.',
    icon: 'CalendarDaysIcon',
    route: '/attendance',
    color: 'orange',
    accept: null,
    multiple: false,
    category: 'student'
  },
  RESUME_BUILDER: {
    id: 'RESUME_BUILDER',
    name: 'Resume Builder',
    description: 'Create professional resumes with custom templates.',
    icon: 'DocumentTextIcon',
    route: '/resume-builder',
    color: 'indigo',
    accept: null,
    multiple: false,
    category: 'student'
  }
};

// Plan limits
export const PLAN_LIMITS = {
  FREE: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    dailyLimit: 5,
    hasWatermark: true,
    showsAds: true,
    maxResumes: 1,
    fileHistory: false
  },
  PREMIUM: {
    maxFileSize: 100 * 1024 * 1024, // 100MB
    dailyLimit: Infinity,
    hasWatermark: false,
    showsAds: false,
    maxResumes: Infinity,
    fileHistory: true
  }
};

// Plan pricing
export const PLAN_PRICES = {
  MONTHLY: {
    amount: 99,
    currency: 'INR',
    period: 'month',
    savings: null
  },
  YEARLY: {
    amount: 499,
    currency: 'INR',
    period: 'year',
    savings: '58%' // Compared to monthly billed annually
  }
};

// Tool categories for navigation
export const TOOL_CATEGORIES = [
  {
    id: 'pdf',
    name: 'PDF Tools',
    icon: 'DocumentIcon',
    tools: ['MERGE_PDF', 'SPLIT_PDF', 'COMPRESS_PDF', 'JPG_TO_PDF', 'PDF_TO_JPG']
  },
  {
    id: 'image',
    name: 'Image Tools',
    icon: 'PhotoIcon',
    tools: ['COMPRESS_IMAGE', 'RESIZE_IMAGE', 'CONVERT_IMAGE', 'REMOVE_BG']
  },
  {
    id: 'student',
    name: 'Student Tools',
    icon: 'AcademicCapIcon',
    tools: ['CGPA_CALCULATOR', 'ATTENDANCE_CALCULATOR', 'RESUME_BUILDER']
  }
];

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Format date
export const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

// Format currency
export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(amount);
};

// Class name helper
export const cn = (...classes) => {
  return classes.filter(Boolean).join(' ');
};
