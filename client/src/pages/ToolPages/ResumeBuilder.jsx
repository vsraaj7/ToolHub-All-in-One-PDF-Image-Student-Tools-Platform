import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { resumeAPI } from '../../services/api.js';
import { Button } from '../../components/ui/Button.jsx';
import { Spinner } from '../../components/ui/Spinner.jsx';
import { toast } from 'react-hot-toast';
import { TOOLS } from '../../utils/constants.js';
import { DocumentTextIcon, PlusIcon, TrashIcon, ArrowDownTrayIcon, EyeIcon } from '@heroicons/react/24/outline';
import ReactDOM from 'react-dom/client';

const ResumeBuilder = () => {
  const { isAuthenticated, isPremium, user } = useAuth();

  const [step, setStep] = useState(1);
  const [templates] = useState(['modern', 'classic', 'minimal']);
  const [selectedTemplate, setSelectedTemplate] = useState('modern');

  // Form data
  const [resumeData, setResumeData] = useState({
    personalInfo: { name: '', email: '', phone: '', location: '', linkedin: '' },
    summary: '',
    experience: [],
    education: [],
    skills: [],
    projects: []
  });

  const [myResumes, setMyResumes] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const tool = TOOLS.RESUME_BUILDER;

  // Load user's existing resumes on mount
  useEffect(() => {
    if (isAuthenticated) {
      loadResumes();
    }
  }, [isAuthenticated]);

  const loadResumes = async () => {
    try {
      const res = await resumeAPI.getAll();
      setMyResumes(res.data.data.resumes);
    } catch (error) {
      console.error('Failed to load resumes:', error);
    }
  };

  const updatePersonalInfo = (field, value) => {
    setResumeData(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value }
    }));
  };

  const addExperience = () => {
    setResumeData(prev => ({
      ...prev,
      experience: [...prev.experience, { title: '', company: '', startDate: '', endDate: '', description: '' }]
    }));
  };

  const updateExperience = (index, field, value) => {
    const updated = [...resumeData.experience];
    updated[index][field] = value;
    setResumeData(prev => ({ ...prev, experience: updated }));
  };

  const removeExperience = (index) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.filter((_, i) => i !== index)
    }));
  };

  const addEducation = () => {
    setResumeData(prev => ({
      ...prev,
      education: [...prev.education, { degree: '', institution: '', year: '', gpa: '' }]
    }));
  };

  const updateEducation = (index, field, value) => {
    const updated = [...resumeData.education];
    updated[index][field] = value;
    setResumeData(prev => ({ ...prev, education: updated }));
  };

  const removeEducation = (index) => {
    setResumeData(prev => ({
      ...prev,
      education: prev.education.filter((_, i) => i !== index)
    }));
  };

  const addSkill = () => {
    setResumeData(prev => ({
      ...prev,
      skills: [...prev.skills, '']
    }));
  };

  const updateSkill = (index, value) => {
    const updated = [...resumeData.skills];
    updated[index] = value;
    setResumeData(prev => ({ ...prev, skills: updated }));
  };

  const removeSkill = (index) => {
    setResumeData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index)
    }));
  };

  const validateStep = () => {
    if (step === 1) {
      return resumeData.personalInfo.name && resumeData.personalInfo.email;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep(step + 1);
    } else {
      toast.error('Please fill in required fields (name and email)');
    }
  };

  const handlePrevious = () => {
    setStep(step - 1);
  };

  const handleGenerate = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to generate and save your resume');
      return;
    }

    // Check resume limit for free users
    if (!isPremium && myResumes.length >= 1) {
      toast.error('Free plan allows only 1 saved resume. Upgrade to Premium for unlimited!');
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const res = await resumeAPI.create({ resumeData, template: selectedTemplate });
      setResult(res.data.data);
      setMyResumes(prev => [res.data.data.resume, ...prev]);
      toast.success('Resume generated successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to generate resume';
      setError(message);
      toast.error(message);
    } finally {
      setGenerating(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric'
    });
  };

  // Render PDF Preview
  const renderPreview = () => {
    const data = resumeData;

    return `
      <div style="width: 210mm; min-height: 297mm; padding: 20mm; font-family: 'Times New Roman', serif; font-size: 11pt; line-height: 1.4; color: #333;">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 20px; border-bottom: 2px solid #2563eb; padding-bottom: 15px;">
          <h1 style="font-size: 24pt; margin: 0; color: #2563eb; font-weight: bold;">${data.personalInfo.name || 'Your Name'}</h1>
          <p style="margin-top: 5px; font-size: 10pt; color: #666;">
            ${data.personalInfo.email || ''} | ${data.personalInfo.phone || ''} | ${data.personalInfo.location || ''}
            ${data.personalInfo.linkedin ? ` | ${data.personalInfo.linkedin}` : ''}
          </p>
        </div>

        <!-- Summary -->
        ${data.summary ? `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 14pt; color: #2563eb; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px;">PROFESSIONAL SUMMARY</h2>
            <p style="text-align: justify;">${data.summary}</p>
          </div>
        ` : ''}

        <!-- Experience -->
        ${data.experience.length > 0 ? `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 14pt; color: #2563eb; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px;">WORK EXPERIENCE</h2>
            ${data.experience.map(exp => `
              <div style="margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between;">
                  <strong>${exp.title || 'Position'}</strong>
                  <span>${exp.startDate || ''} - ${exp.endDate || 'Present'}</span>
                </div>
                <div style="font-style: italic; margin-bottom: 5px;">${exp.company || 'Company'}</div>
                <p style="margin: 0; font-size: 10pt; text-align: justify;">${exp.description || ''}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <!-- Education -->
        ${data.education.length > 0 ? `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 14pt; color: #2563eb; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px;">EDUCATION</h2>
            ${data.education.map(edu => `
              <div style="margin-bottom: 8px;">
                <div style="display: flex; justify-content: space-between;">
                  <strong>${edu.degree || 'Degree'}</strong>
                  <span>${edu.year || ''}</span>
                </div>
                <div>${edu.institution || 'Institution'}</div>
                ${edu.gpa ? `<div style="font-size: 10pt;">GPA: ${edu.gpa}</div>` : ''}
              </div>
            `).join('')}
          </div>
        ` : ''}

        <!-- Skills -->
        ${data.skills.length > 0 ? `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 14pt; color: #2563eb; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px;">SKILLS</h2>
            <p>${data.skills.filter(s => s).join(' • ')}</p>
          </div>
        ` : ''}

        <!-- Projects -->
        ${data.projects.length > 0 ? `
          <div style="margin-bottom: 20px;">
            <h2 style="font-size: 14pt; color: #2563eb; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px;">PROJECTS</h2>
            ${data.projects.map(proj => `
              <div style="margin-bottom: 10px;">
                <div style="display: flex; justify-content: space-between;">
                  <strong>${proj.title || 'Project Title'}</strong>
                  ${proj.technologies ? `<span>${proj.technologies}</span>` : ''}
                </div>
                <p style="margin: 0; font-size: 10pt;">${proj.description || ''}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-indigo-100 rounded-xl">
              <DocumentTextIcon className="w-8 h-8 text-indigo-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900">{tool.name}</h1>
              <p className="text-gray-600 mt-2">{tool.description}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {isPremium ? (
                  <span className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-full">
                    ✅ Unlimited saves
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-yellow-50 text-yellow-700 text-sm rounded-full">
                    1 saved resume (free)
                  </span>
                )}
                <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-sm rounded-full">
                  Multiple templates
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Saved Resumes */}
        {isAuthenticated && myResumes.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">My Saved Resumes</h2>
            <div className="space-y-3">
              {myResumes.map(resume => (
                <div key={resume.id} className="p-4 bg-gray-50 rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">
                      {resumeData.personalInfo.name || 'Untitled Resume'}
                    </p>
                    <p className="text-sm text-gray-500">
                      Template: {resume.template} • {formatDate(resume.createdAt)}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    {resume.resumePdfUrl && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => window.open(resume.resumePdfUrl, '_blank')}
                      >
                        <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
                        Download
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Multi-step Form */}
        <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            {[1, 2, 3, 4].map(s => (
              <div key={s} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  step >= s ? 'bg-primary-600 text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  {s}
                </div>
                {s < 4 && (
                  <div className={`w-20 h-1 ${step > s ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-center mb-6">
            <span className="text-sm text-gray-500">
              {['Personal Info', 'Experience & Education', 'Skills & Projects', 'Review & Generate'][step - 1]}
            </span>
          </div>

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="label">Full Name *</label>
                  <input
                    type="text"
                    value={resumeData.personalInfo.name}
                    onChange={(e) => updatePersonalInfo('name', e.target.value)}
                    className="input"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input
                    type="email"
                    value={resumeData.personalInfo.email}
                    onChange={(e) => updatePersonalInfo('email', e.target.value)}
                    className="input"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input
                    type="tel"
                    value={resumeData.personalInfo.phone}
                    onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                    className="input"
                    placeholder="+91 9876543210"
                  />
                </div>
                <div>
                  <label className="label">Location (City)</label>
                  <input
                    type="text"
                    value={resumeData.personalInfo.location}
                    onChange={(e) => updatePersonalInfo('location', e.target.value)}
                    className="input"
                    placeholder="Mumbai, India"
                  />
                </div>
                <div>
                  <label className="label">LinkedIn Profile</label>
                  <input
                    type="url"
                    value={resumeData.personalInfo.linkedin}
                    onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                    className="input"
                    placeholder="linkedin.com/in/johndoe"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="label">Professional Summary</label>
                <textarea
                  value={resumeData.summary}
                  onChange={(e) => setResumeData(prev => ({ ...prev, summary: e.target.value }))}
                  className="input h-32"
                  placeholder="Brief summary of your professional background and career objectives..."
                />
              </div>
            </div>
          )}

          {/* Step 2: Experience & Education */}
          {step === 2 && (
            <div className="space-y-8 animate-fade-in">
              {/* Work Experience */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Work Experience</h3>
                  <Button variant="outline" size="sm" onClick={addExperience}>
                    <PlusIcon className="w-4 h-4 mr-1" />
                    Add Experience
                  </Button>
                </div>

                <div className="space-y-6">
                  {resumeData.experience.map((exp, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-lg relative">
                      <button
                        onClick={() => removeExperience(idx)}
                        className="absolute top-4 right-4 text-red-500 hover:bg-red-50 p-1 rounded"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="label">Job Title</label>
                          <input
                            type="text"
                            value={exp.title}
                            onChange={(e) => updateExperience(idx, 'title', e.target.value)}
                            className="input"
                            placeholder="Software Engineer"
                          />
                        </div>
                        <div>
                          <label className="label">Company</label>
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                            className="input"
                            placeholder="Company Name"
                          />
                        </div>
                        <div>
                          <label className="label">Start Date</label>
                          <input
                            type="text"
                            value={exp.startDate}
                            onChange={(e) => updateExperience(idx, 'startDate', e.target.value)}
                            className="input"
                            placeholder="Jun 2020"
                          />
                        </div>
                        <div>
                          <label className="label">End Date</label>
                          <input
                            type="text"
                            value={exp.endDate}
                            onChange={(e) => updateExperience(idx, 'endDate', e.target.value)}
                            className="input"
                            placeholder="Present (or May 2023)"
                          />
                        </div>
                      </div>
                      <div className="mt-4">
                        <label className="label">Description</label>
                        <textarea
                          value={exp.description}
                          onChange={(e) => updateExperience(idx, 'description', e.target.value)}
                          className="input h-24"
                          placeholder="Describe your responsibilities and achievements..."
                        />
                      </div>
                    </div>
                  ))}

                  {resumeData.experience.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No experience added yet.</p>
                  )}
                </div>
              </div>

              {/* Education */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Education</h3>
                  <Button variant="outline" size="sm" onClick={addEducation}>
                    <PlusIcon className="w-4 h-4 mr-1" />
                    Add Education
                  </Button>
                </div>

                <div className="space-y-6">
                  {resumeData.education.map((edu, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-lg relative">
                      <button
                        onClick={() => removeEducation(idx)}
                        className="absolute top-4 right-4 text-red-500 hover:bg-red-50 p-1 rounded"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="label">Degree</label>
                          <input
                            type="text"
                            value={edu.degree}
                            onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                            className="input"
                            placeholder="B.Tech in Computer Science"
                          />
                        </div>
                        <div>
                          <label className="label">Institution</label>
                          <input
                            type="text"
                            value={edu.institution}
                            onChange={(e) => updateEducation(idx, 'institution', e.target.value)}
                            className="input"
                            placeholder="University Name"
                          />
                        </div>
                        <div>
                          <label className="label">Year</label>
                          <input
                            type="text"
                            value={edu.year}
                            onChange={(e) => updateEducation(idx, 'year', e.target.value)}
                            className="input"
                            placeholder="2023"
                          />
                        </div>
                        <div>
                          <label className="label">GPA / Percentage</label>
                          <input
                            type="text"
                            value={edu.gpa}
                            onChange={(e) => updateEducation(idx, 'gpa', e.target.value)}
                            className="input"
                            placeholder="8.5"
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  {resumeData.education.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No education added yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Skills & Projects */}
          {step === 3 && (
            <div className="space-y-8 animate-fade-in">
              {/* Skills */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Skills</h3>
                  <Button variant="outline" size="sm" onClick={addSkill}>
                    <PlusIcon className="w-4 h-4 mr-1" />
                    Add Skill
                  </Button>
                </div>

                <div className="space-y-3">
                  {resumeData.skills.map((skill, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={skill}
                        onChange={(e) => updateSkill(idx, e.target.value)}
                        className="input"
                        placeholder="e.g., JavaScript, React, Node.js"
                      />
                      <button
                        onClick={() => removeSkill(idx)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  {resumeData.skills.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No skills added yet.</p>
                  )}
                </div>
              </div>

              {/* Projects */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Projects</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setResumeData(prev => ({
                        ...prev,
                        projects: [...prev.projects, { title: '', description: '', technologies: '' }]
                      }))
                    }
                  >
                    <PlusIcon className="w-4 h-4 mr-1" />
                    Add Project
                  </Button>
                </div>

                <div className="space-y-6">
                  {resumeData.projects.map((proj, idx) => (
                    <div key={idx} className="p-4 bg-gray-50 rounded-lg relative">
                      <button
                        onClick={() =>
                          setResumeData(prev => ({
                            ...prev,
                            projects: prev.projects.filter((_, i) => i !== idx)
                          }))
                        }
                        className="absolute top-4 right-4 text-red-500 hover:bg-red-50 p-1 rounded"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="label">Project Title</label>
                          <input
                            type="text"
                            value={proj.title}
                            onChange={(e) => {
                              const updated = [...resumeData.projects];
                              updated[idx].title = e.target.value;
                              setResumeData(prev => ({ ...prev, projects: updated }));
                            }}
                            className="input"
                            placeholder="E-commerce Platform"
                          />
                        </div>
                        <div>
                          <label className="label">Technologies</label>
                          <input
                            type="text"
                            value={proj.technologies}
                            onChange={(e) => {
                              const updated = [...resumeData.projects];
                              updated[idx].technologies = e.target.value;
                              setResumeData(prev => ({ ...prev, projects: updated }));
                            }}
                            className="input"
                            placeholder="React, Node.js, MongoDB"
                          />
                        </div>
                      </div>
                      <div className="mt-4">
                        <label className="label">Description</label>
                        <textarea
                          value={proj.description}
                          onChange={(e) => {
                            const updated = [...resumeData.projects];
                            updated[idx].description = e.target.value;
                            setResumeData(prev => ({ ...prev, projects: updated }));
                          }}
                          className="input h-24"
                          placeholder="Describe the project, your role, and key features..."
                        />
                      </div>
                    </div>
                  ))}

                  {resumeData.projects.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No projects added yet.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Review & Generate */}
          {step === 4 && (
            <div className="animate-fade-in">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Review Your Resume</h3>

              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h4 className="font-semibold text-gray-900 mb-3">{resumeData.personalInfo.name || 'Untitled Resume'}</h4>
                <div className="text-sm text-gray-600 mb-4">
                  {resumeData.personalInfo.email} | {resumeData.personalInfo.phone}
                  {resumeData.personalInfo.location && ` | ${resumeData.personalInfo.location}`}
                </div>

                <div className="space-y-4">
                  <div>
                    <strong className="text-sm text-gray-900">Summary:</strong>
                    <p className="text-sm text-gray-600 mt-1">{resumeData.summary || 'Not provided'}</p>
                  </div>

                  {resumeData.experience.length > 0 && (
                    <div>
                      <strong className="text-sm text-gray-900">Experience ({resumeData.experience.length}):</strong>
                      <ul className="text-sm text-gray-600 mt-1 space-y-2">
                        {resumeData.experience.map((exp, i) => (
                          <li key={i}>{exp.title} at {exp.company}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {resumeData.education.length > 0 && (
                    <div>
                      <strong className="text-sm text-gray-900">Education ({resumeData.education.length}):</strong>
                      <ul className="text-sm text-gray-600 mt-1 space-y-1">
                        {resumeData.education.map((edu, i) => (
                          <li key={i}>{edu.degree} from {edu.institution}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {resumeData.skills.length > 0 && (
                    <div>
                      <strong className="text-sm text-gray-900">Skills:</strong>
                      <p className="text-sm text-gray-600 mt-1">{resumeData.skills.filter(s => s).join(', ')}</p>
                    </div>
                  )}

                  {resumeData.projects.length > 0 && (
                    <div>
                      <strong className="text-sm text-gray-900">Projects ({resumeData.projects.length}):</strong>
                      <ul className="text-sm text-gray-600 mt-1 space-y-2">
                        {resumeData.projects.map((proj, i) => (
                          <li key={i}>{proj.title}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {/* Template Selection */}
              <div className="mb-6">
                <label className="label">Select Template</label>
                <div className="grid grid-cols-3 gap-3">
                  {templates.map(t => (
                    <button
                      key={t}
                      onClick={() => setSelectedTemplate(t)}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        selectedTemplate === t
                          ? 'border-primary-600 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-sm font-medium capitalize">{t}</div>
                    </button>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleGenerate}
                loading={generating}
                size="lg"
                className="w-full"
                disabled={!isAuthenticated}
              >
                {generating ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Generating Resume...
                  </>
                ) : (
                  <>
                    <DocumentTextIcon className="w-5 h-5 mr-2" />
                    {isAuthenticated ? 'Generate & Save Resume' : 'Login to Generate Resume'}
                  </>
                )}
              </Button>

              {!isAuthenticated && (
                <p className="text-center text-sm text-gray-500 mt-3">
                  You need to be logged in to generate and save resumes.
                </p>
              )}
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 flex justify-between">
            {step > 1 ? (
              <Button variant="secondary" onClick={handlePrevious}>
                Previous
              </Button>
            ) : (
              <div></div>
            )}

            {step < 4 ? (
              <Button onClick={handleNext} disabled={!validateStep()}>
                Next
              </Button>
            ) : null}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <span className="text-red-600">⚠️</span>
              </div>
              <div>
                <h3 className="font-semibold text-red-900">Error</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Success Result */}
        {result && (
          <div className="bg-white rounded-2xl shadow-sm p-8 mb-8 animate-slide-up">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">Resume Generated!</h3>
              <p className="text-gray-600">Your professional resume is ready</p>
            </div>

            <div className="flex justify-center space-x-4">
              <Button
                onClick={() => setShowPreview(!showPreview)}
                variant="outline"
                size="lg"
              >
                <EyeIcon className="w-5 h-5 mr-2" />
                {showPreview ? 'Hide Preview' : 'Preview'}
              </Button>
              {result.resume.pdfUrl && (
                <Button
                  onClick={() => window.open(result.resume.pdfUrl, '_blank')}
                  size="lg"
                  className="btn-primary"
                >
                  <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                  Download PDF
                </Button>
              )}
            </div>

            {showPreview && result.resume.pdfUrl && (
              <div className="mt-8 border border-gray-200 rounded-lg overflow-hidden" style={{ minHeight: '800px' }}>
                <iframe
                  src={result.resume.pdfUrl}
                  className="w-full"
                  style={{ height: '800px' }}
                  title="Resume Preview"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeBuilder;
