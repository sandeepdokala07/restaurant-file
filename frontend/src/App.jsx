import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  Sparkles,
  BookOpen,
  UserCheck,
  LogOut,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Plus,
  Search,
  Award,
  Navigation,
  HelpCircle,
  Send,
  RefreshCw,
  FileEdit,
  ChevronRight,
  User
} from 'lucide-react';

const API_BASE = 'http://localhost:8080/api';

export default function App() {
  // Session & Navigation State
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard'); // dashboard, resumes, ai-tools, admin, auth
  const [authMode, setAuthMode] = useState('login'); // login, signup
  
  // Data States
  const [jobs, setJobs] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [currentResume, setCurrentResume] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  
  // Auth Form State
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '', role: 'CANDIDATE' });
  const [authError, setAuthError] = useState('');
  
  // Job Form State (Admin)
  const [jobForm, setJobForm] = useState({ title: '', company: '', description: '', salary: '', location: '', requiredSkills: '' });
  
  // Upload State
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  
  // AI Tools State
  const [selectedJobForLetter, setSelectedJobForLetter] = useState(null);
  const [coverLetterText, setCoverLetterText] = useState('');
  const [generatingLetter, setGeneratingLetter] = useState(false);
  
  const [resumeSuggestions, setResumeSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  
  const [careerPath, setCareerPath] = useState([]);
  const [loadingCareer, setLoadingCareer] = useState(false);
  
  const [interviewQuestions, setInterviewQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [loadingInterview, setLoadingInterview] = useState(false);
  
  // Selected Recommendation detail modal
  const [activeRecommendation, setActiveRecommendation] = useState(null);

  // Load initial public data
  useEffect(() => {
    fetchJobs();
  }, []);

  // Fetch data when user logs in
  useEffect(() => {
    if (user) {
      fetchRecommendations();
      fetchResume();
      if (user.role === 'ADMIN') {
        fetchUsers();
      }
    }
  }, [user]);

  // Core API Requests
  const fetchJobs = async () => {
    try {
      const res = await fetch(`${API_BASE}/jobs`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
      }
    } catch (err) {
      console.error("Failed to fetch jobs", err);
    }
  };

  const fetchRecommendations = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/recommendations/user/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data);
      }
    } catch (err) {
      console.error("Failed to fetch recommendations", err);
    }
  };

  const fetchResume = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}/resumes/user/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentResume(data);
      } else {
        setCurrentResume(null);
      }
    } catch (err) {
      console.error("Failed to fetch resume", err);
    }
  };

  const fetchUsers = async () => {
    if (!user || user.role !== 'ADMIN') return;
    try {
      const res = await fetch(`${API_BASE}/auth/users`);
      if (res.ok) {
        const data = await res.json();
        setAllUsers(data);
      }
    } catch (err) {
      console.error("Failed to fetch users", err);
    }
  };

  // Auth Handlers
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const url = authMode === 'login' ? `${API_BASE}/auth/login` : `${API_BASE}/auth/register`;
    
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setUser(data);
        setAuthForm({ name: '', email: '', password: '', role: 'CANDIDATE' });
        setCurrentPage('dashboard');
      } else {
        setAuthError(data.error || 'Authentication failed. Please check credentials.');
      }
    } catch (err) {
      setAuthError('Connection error. Is the backend running?');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setRecommendations([]);
    setCurrentResume(null);
    setCurrentPage('dashboard');
  };

  // Resume Upload Handler
  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile || !user) return;
    
    setUploading(true);
    setUploadStatus('Uploading and parsing resume using FastAPI...');
    
    const formData = new FormData();
    formData.append('userId', user.id);
    formData.append('file', uploadFile);
    
    try {
      const res = await fetch(`${API_BASE}/resumes/upload`, {
        method: 'POST',
        body: formData
      });
      
      if (res.ok) {
        const data = await res.json();
        setCurrentResume(data);
        setUploadStatus('Upload successful! Extracted skills and updated matches.');
        fetchRecommendations();
        setUploadFile(null);
      } else {
        const errData = await res.json();
        setUploadStatus(`Error: ${errData.error || 'Failed to upload'}`);
      }
    } catch (err) {
      setUploadStatus('Failed to connect to Spring Boot server.');
    } finally {
      setUploading(false);
    }
  };

  // Admin Job CRUD
  const handleJobSubmit = async (e) => {
    e.preventDefault();
    const skillsList = jobForm.requiredSkills
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);
      
    const payload = {
      ...jobForm,
      requiredSkills: skillsList
    };
    
    try {
      const res = await fetch(`${API_BASE}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        fetchJobs();
        setJobForm({ title: '', company: '', description: '', salary: '', location: '', requiredSkills: '' });
      }
    } catch (err) {
      console.error("Failed to add job", err);
    }
  };

  const handleDeleteJob = async (jobId) => {
    try {
      const res = await fetch(`${API_BASE}/jobs/${jobId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchJobs();
      }
    } catch (err) {
      console.error("Failed to delete job", err);
    }
  };

  // Load AI Tools details
  const triggerResumeSuggestions = async () => {
    if (!user || !currentResume) return;
    setLoadingSuggestions(true);
    try {
      const res = await fetch(`${API_BASE}/resumes/improvements/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setResumeSuggestions(data.suggestions || []);
      }
    } catch (err) {
      console.error("Failed to load suggestions", err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const triggerCareerPath = async () => {
    if (!user || !currentResume) return;
    setLoadingCareer(true);
    try {
      const res = await fetch(`${API_BASE}/recommendations/career/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setCareerPath(data.career_path || []);
      }
    } catch (err) {
      console.error("Failed to load career path", err);
    } finally {
      setLoadingCareer(false);
    }
  };

  const triggerInterviewQuestions = async () => {
    setLoadingInterview(true);
    try {
      const res = await fetch(`${API_BASE}/recommendations/interview/${user ? user.id : 0}`);
      if (res.ok) {
        const data = await res.json();
        setInterviewQuestions(data);
        setCurrentQuestionIndex(0);
        setShowHint(false);
      }
    } catch (err) {
      console.error("Failed to load interview", err);
    } finally {
      setLoadingInterview(false);
    }
  };

  const triggerCoverLetter = async (jobId) => {
    if (!user) return;
    setGeneratingLetter(true);
    try {
      const res = await fetch(`${API_BASE}/recommendations/cover-letter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, jobId })
      });
      if (res.ok) {
        const data = await res.json();
        setCoverLetterText(data.cover_letter);
      }
    } catch (err) {
      console.error("Failed to generate cover letter", err);
    } finally {
      setGeneratingLetter(false);
    }
  };

  // Helpers
  const parseRoadmap = (roadmapStr) => {
    try {
      return JSON.parse(roadmapStr);
    } catch (e) {
      return {};
    }
  };

  return (
    <div className="app-container">
      {/* Background blobs */}
      <div className="glowing-bg">
        <div className="blob blob-primary"></div>
        <div className="blob blob-secondary"></div>
        <div className="blob blob-accent"></div>
      </div>

      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2.5rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #8b5cf6, #ec4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(139, 92, 246, 0.4)' }}>
            <Sparkles size={20} color="#fff" />
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', background: 'linear-gradient(to right, #fff, #9ca3af)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            JobMatch AI
          </h2>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
          <button
            onClick={() => setCurrentPage('dashboard')}
            className={`btn btn-secondary`}
            style={{ justifyContent: 'flex-start', background: currentPage === 'dashboard' ? 'var(--bg-tertiary)' : 'transparent', border: 'none', color: currentPage === 'dashboard' ? 'var(--primary)' : 'var(--text-secondary)' }}
          >
            <LayoutDashboard size={18} /> Candidate Dashboard
          </button>
          
          <button
            onClick={() => {
              setCurrentPage('resumes');
              if (user && currentResume) triggerResumeSuggestions();
            }}
            className={`btn btn-secondary`}
            style={{ justifyContent: 'flex-start', background: currentPage === 'resumes' ? 'var(--bg-tertiary)' : 'transparent', border: 'none', color: currentPage === 'resumes' ? 'var(--primary)' : 'var(--text-secondary)' }}
          >
            <FileText size={18} /> Resume Analyzer
          </button>

          <button
            onClick={() => {
              setCurrentPage('ai-tools');
              triggerInterviewQuestions();
              triggerCareerPath();
            }}
            className={`btn btn-secondary`}
            style={{ justifyContent: 'flex-start', background: currentPage === 'ai-tools' ? 'var(--bg-tertiary)' : 'transparent', border: 'none', color: currentPage === 'ai-tools' ? 'var(--primary)' : 'var(--text-secondary)' }}
          >
            <Sparkles size={18} /> AI Career Tools
          </button>

          {user && user.role === 'ADMIN' && (
            <button
              onClick={() => setCurrentPage('admin')}
              className={`btn btn-secondary`}
              style={{ justifyContent: 'flex-start', background: currentPage === 'admin' ? 'var(--bg-tertiary)' : 'transparent', border: 'none', color: currentPage === 'admin' ? 'var(--primary)' : 'var(--text-secondary)' }}
            >
              <UserCheck size={18} /> Admin Console
            </button>
          )}
        </nav>

        {/* User Session Footer */}
        <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--glass-border)' }}>
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--glass-border)' }}>
                  <User size={18} color="var(--primary)" />
                </div>
                <div>
                  <div style={{ fontSize: '0.9rem', fontWeight: '600' }}>{user.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.role}</div>
                </div>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ width: '100%', fontSize: '0.85rem', padding: '0.5rem' }}>
                <LogOut size={14} /> Log Out
              </button>
            </div>
          ) : (
            <button onClick={() => { setCurrentPage('auth'); setAuthMode('login'); }} className="btn btn-primary" style={{ width: '100%' }}>
              Register / Login
            </button>
          )}
        </div>
      </aside>

      {/* Main Page Area */}
      <main className="main-content">
        
        {/* PAGE 1: CANDIDATE DASHBOARD */}
        {currentPage === 'dashboard' && (
          <div className="animate-slide-up">
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div>
                <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Candidate Dashboard</h1>
                <p>Upload your resume to discover matching jobs, missing skills, and a custom learning roadmap.</p>
              </div>
              {user && !currentResume && (
                <button onClick={() => setCurrentPage('resumes')} className="btn btn-primary">
                  <UploadCloud size={16} /> Upload Resume
                </button>
              )}
            </header>

            {!user ? (
              <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', margin: '2rem 0' }}>
                <Briefcase size={48} color="var(--primary)" style={{ marginBottom: '1.5rem' }} />
                <h2 style={{ marginBottom: '1rem' }}>Welcome to JobMatch AI</h2>
                <p style={{ maxWidth: '500px', margin: '0 auto 1.5rem auto' }}>
                  Please register or log in to unlock automated resume parsing, skill gap analysis, job recommendations, and AI career tools.
                </p>
                <button onClick={() => { setCurrentPage('auth'); setAuthMode('login'); }} className="btn btn-primary">
                  Get Started
                </button>
              </div>
            ) : !currentResume ? (
              <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', margin: '2rem 0' }}>
                <UploadCloud size={48} color="var(--primary)" style={{ marginBottom: '1.5rem' }} />
                <h2>No Resume Uploaded Yet</h2>
                <p style={{ maxWidth: '500px', margin: '0 auto 1.5rem auto' }}>
                  Hello, {user.name}! To calculate your skill matches and generate learning roadmaps, we need your resume.
                </p>
                <button onClick={() => setCurrentPage('resumes')} className="btn btn-primary">
                  Upload Resume (PDF/DOCX)
                </button>
              </div>
            ) : (
              <div>
                {/* Resume Overview Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
                  <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ padding: '1rem', borderRadius: '12px', background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                      <Award size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>Top Match Score</div>
                      <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                        {recommendations.length > 0 ? `${recommendations[0].matchScore}%` : 'N/A'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {recommendations.length > 0 ? `vs ${recommendations[0].jobTitle}` : 'Upload active jobs'}
                      </div>
                    </div>
                  </div>

                  <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(236,72,153,0.1)', color: 'var(--secondary)' }}>
                      <FileText size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>Skills Extracted</div>
                      <div style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{currentResume.skills.length}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Standard developer keywords</div>
                    </div>
                  </div>

                  <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ padding: '1rem', borderRadius: '12px', background: 'rgba(6,182,212,0.1)', color: 'var(--accent)' }}>
                      <Navigation size={24} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 'bold' }}>Career path</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{currentResume.experience}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{currentResume.education.split(',')[0]}</div>
                    </div>
                  </div>
                </div>

                {/* Dashboard Grid */}
                <div className="dashboard-grid">
                  {/* Left Column: Job Matches */}
                  <div className="glass-card" style={{ gridColumn: 'span 7', padding: '1.5rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Briefcase size={20} color="var(--primary)" /> Top Match Recommendations
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {recommendations.map((rec) => (
                        <div key={rec.id} className="glass-card" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.01)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: '0.2s' }}>
                          <div>
                            <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>{rec.jobTitle}</h4>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{rec.companyName}</p>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              {rec.missingSkills.length > 0 ? (
                                <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid rgba(239,68,68,0.2)' }}>
                                  {rec.missingSkills.length} Missing Skill{rec.missingSkills.length > 1 ? 's' : ''}
                                </span>
                              ) : (
                                <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '4px', background: 'rgba(16,185,129,0.1)', color: 'var(--success)', border: '1px solid rgba(16,185,129,0.2)' }}>
                                  Ready to Apply
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: rec.matchScore >= 80 ? 'var(--success)' : rec.matchScore >= 50 ? 'var(--warning)' : 'var(--danger)' }}>
                                {rec.matchScore}%
                              </div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Match</span>
                            </div>
                            <button
                              onClick={() => {
                                setActiveRecommendation(rec);
                                setSelectedJobForLetter(rec.jobId);
                                triggerCoverLetter(rec.jobId);
                              }}
                              className="btn btn-primary"
                              style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}
                            >
                              Analyze Gap <ChevronRight size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {recommendations.length === 0 && (
                        <p style={{ color: 'var(--text-muted)' }}>No jobs found in the database. Add some via Admin Panel.</p>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Skills Extracted & Profile */}
                  <div className="glass-card" style={{ gridColumn: 'span 5', padding: '1.5rem', alignSelf: 'start' }}>
                    <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Award size={20} color="var(--secondary)" /> Extracted Skills
                    </h3>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '2rem' }}>
                      {currentResume.skills.map((skill, i) => (
                        <span key={i} style={{ fontSize: '0.85rem', padding: '0.4rem 0.8rem', borderRadius: '8px', background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}>
                          {skill}
                        </span>
                      ))}
                      {currentResume.skills.length === 0 && (
                        <p style={{ color: 'var(--text-muted)' }}>No skills found. Try uploading a different resume formatting.</p>
                      )}
                    </div>

                    <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={20} color="var(--accent)" /> Projects Listed
                    </h3>
                    <ul style={{ listStyleType: 'none', paddingLeft: 0 }}>
                      {currentResume.projects.map((proj, i) => (
                        <li key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', padding: '0.5rem 0', borderBottom: i < currentResume.projects.length - 1 ? '1px solid var(--glass-border)' : 'none', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                          <CheckCircle2 size={14} color="var(--accent)" style={{ marginTop: '3px', flexShrink: 0 }} />
                          <span>{proj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* RECOMMENDATION GAP MODAL */}
            {activeRecommendation && (
              <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyCenter: 'center', padding: '2rem', backdropFilter: 'blur(8px)' }}>
                <div className="glass-card" style={{ maxWidth: '800px', width: '100%', maxHeight: '90vh', overflowY: 'auto', margin: 'auto', padding: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '1rem' }}>
                    <div>
                      <h2 style={{ fontSize: '1.5rem' }}>{activeRecommendation.jobTitle}</h2>
                      <p style={{ color: 'var(--text-secondary)' }}>{activeRecommendation.companyName} • Match Score: <strong style={{ color: 'var(--primary)' }}>{activeRecommendation.matchScore}%</strong></p>
                    </div>
                    <button onClick={() => { setActiveRecommendation(null); setCoverLetterText(''); }} className="btn btn-secondary" style={{ padding: '0.3rem 0.7rem' }}>✕ Close</button>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
                    {/* Skill Gap Block */}
                    <div>
                      <h4 style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}><AlertCircle size={16} color="var(--danger)" /> Skill Gaps</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>To stand out for this role, you should acquire these skills:</p>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        {activeRecommendation.missingSkills.map((s, idx) => (
                          <span key={idx} style={{ fontSize: '0.8rem', padding: '4px 10px', borderRadius: '6px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--danger)' }}>
                            {s}
                          </span>
                        ))}
                        {activeRecommendation.missingSkills.length === 0 && (
                          <p style={{ color: 'var(--success)', fontSize: '0.9rem' }}>✓ Excellent! You match 100% of the required technical skills.</p>
                        )}
                      </div>
                    </div>

                    {/* Learning Roadmap Block */}
                    <div>
                      <h4 style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}><BookOpen size={16} color="var(--success)" /> Learning Roadmap</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>Personalized weekly plan generated for you:</p>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {Object.entries(parseRoadmap(activeRecommendation.learningRoadmap)).map(([week, desc], i) => (
                          <div key={i} style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.02)', borderLeft: '3px solid var(--success)', fontSize: '0.8rem' }}>
                            <strong style={{ color: 'var(--success)', display: 'block', marginBottom: '2px' }}>{week}</strong>
                            <span style={{ color: 'var(--text-secondary)' }}>{desc}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Cover Letter Block */}
                  <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1.5rem' }}>
                    <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}><FileEdit size={16} color="var(--primary)" /> AI Cover Letter</h4>
                    {generatingLetter ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}><RefreshCw className="animate-spin" size={14} style={{ display: 'inline', marginRight: '6px' }} /> Generating professional cover letter...</p>
                    ) : coverLetterText ? (
                      <textarea
                        readOnly
                        value={coverLetterText}
                        className="form-input"
                        style={{ height: '220px', fontFamily: 'monospace', fontSize: '0.85rem', whiteSpace: 'pre-wrap', background: 'rgba(0,0,0,0.5)', border: '1px solid var(--glass-border)' }}
                      />
                    ) : (
                      <button onClick={() => triggerCoverLetter(activeRecommendation.jobId)} className="btn btn-primary" style={{ fontSize: '0.8rem' }}>Generate Cover Letter</button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PAGE 2: RESUME ANALYZER */}
        {currentPage === 'resumes' && (
          <div className="animate-slide-up" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <header style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Resume Analyzer</h1>
              <p>Upload a new PDF or Word document resume. The system will parse candidate entities, list matches, and compile improvement suggestions.</p>
            </header>

            {!user ? (
              <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p>Please register or log in first to analyze resumes.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                
                {/* Uploader Card */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                  <form onSubmit={handleResumeUpload} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ width: '100%', height: '180px', border: '2px dashed var(--glass-border)', borderRadius: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'rgba(0,0,0,0.2)', transition: '0.2s' }}
                         onClick={() => document.getElementById('resume-file-input').click()}>
                      <UploadCloud size={40} color="var(--primary)" style={{ marginBottom: '10px' }} />
                      <span style={{ fontSize: '0.95rem', fontWeight: '600' }}>
                        {uploadFile ? uploadFile.name : 'Select Resume (PDF or DOCX)'}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Drag & drop files here</span>
                      <input
                        id="resume-file-input"
                        type="file"
                        accept=".pdf,.docx"
                        style={{ display: 'none' }}
                        onChange={(e) => setUploadFile(e.target.files[0])}
                      />
                    </div>
                    
                    <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                      <button type="submit" disabled={!uploadFile || uploading} className="btn btn-primary" style={{ flex: 1 }}>
                        {uploading ? 'Parsing...' : 'Analyze Resume'}
                      </button>
                      {uploadFile && (
                        <button type="button" onClick={() => setUploadFile(null)} className="btn btn-secondary">
                          Clear
                        </button>
                      )}
                    </div>
                  </form>

                  {uploadStatus && (
                    <div style={{ marginTop: '1.25rem', padding: '0.75rem 1rem', borderRadius: '8px', background: uploadStatus.includes('Error') ? 'rgba(239,68,68,0.1)' : 'rgba(139,92,246,0.1)', border: '1px solid var(--glass-border)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {uploadStatus.includes('Error') ? <AlertCircle size={16} color="var(--danger)" /> : <CheckCircle2 size={16} color="var(--primary)" />}
                      <span>{uploadStatus}</span>
                    </div>
                  )}
                </div>

                {/* Analysis & Feedback Panel */}
                {currentResume && (
                  <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Sparkles size={20} color="var(--primary)" /> AI Resume Suggestion Report
                    </h3>

                    {loadingSuggestions ? (
                      <p style={{ color: 'var(--text-muted)' }}><RefreshCw className="animate-spin" size={14} style={{ display: 'inline', marginRight: '6px' }} /> Evaluating parser data against placement benchmarks...</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {resumeSuggestions.map((sug, i) => (
                          <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '1rem', borderRadius: '8px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)' }}>
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary-glow)', color: 'var(--primary)', fontSize: '0.8rem', fontWeight: 'bold', flexShrink: 0 }}>
                              {i + 1}
                            </span>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{sug}</p>
                          </div>
                        ))}
                        {resumeSuggestions.length === 0 && (
                          <button onClick={triggerResumeSuggestions} className="btn btn-secondary" style={{ alignSelf: 'flex-start' }}>
                            Load AI Improvement Checklist
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* PAGE 3: AI CAREER TOOLS */}
        {currentPage === 'ai-tools' && (
          <div className="animate-slide-up" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <header style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>AI Career Tools</h1>
              <p>Simulate a job interview and predict your industry career roadmap based on your profile.</p>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
              
              {/* Career Path Predictor */}
              <div className="glass-card" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Navigation size={20} color="var(--primary)" /> Career Path Predictor
                </h3>
                {loadingCareer ? (
                  <p style={{ color: 'var(--text-muted)' }}><RefreshCw className="animate-spin" size={14} style={{ display: 'inline', marginRight: '6px' }} /> Predicting career steps...</p>
                ) : careerPath.length > 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginTop: '1rem' }}>
                    {careerPath.map((role, idx) => (
                      <React.Fragment key={idx}>
                        <div style={{ padding: '1rem 1.5rem', borderRadius: '10px', background: idx === 0 ? 'var(--primary-glow)' : 'var(--bg-tertiary)', border: '1px solid var(--glass-border)', textAlign: 'center', boxShadow: idx === 0 ? 'var(--shadow-glow)' : 'none' }}>
                          <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
                            {idx === 0 ? 'Current Starting Point' : `Step ${idx}`}
                          </span>
                          <strong style={{ color: idx === 0 ? 'var(--primary)' : 'var(--text-primary)' }}>{role}</strong>
                        </div>
                        {idx < careerPath.length - 1 && <ChevronRight size={20} color="var(--text-muted)" />}
                      </React.Fragment>
                    ))}
                  </div>
                ) : (
                  <div>
                    <p style={{ marginBottom: '1rem' }}>Upload your resume to predict your industry career ladder.</p>
                    <button onClick={triggerCareerPath} className="btn btn-secondary">Predict My Career Path</button>
                  </div>
                )}
              </div>

              {/* Interview Simulator */}
              <div className="glass-card" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={20} color="var(--secondary)" /> AI Interview Simulator
                </h3>

                {loadingInterview ? (
                  <p style={{ color: 'var(--text-muted)' }}><RefreshCw className="animate-spin" size={14} style={{ display: 'inline', marginRight: '6px' }} /> Assembling technical questions...</p>
                ) : interviewQuestions.length > 0 ? (
                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                      <span>QUESTION {currentQuestionIndex + 1} OF {interviewQuestions.length}</span>
                      <span>Category: Core Technical</span>
                    </div>

                    <h4 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', fontWeight: '600' }}>
                      {interviewQuestions[currentQuestionIndex].question}
                    </h4>

                    {showHint ? (
                      <div style={{ padding: '1rem', borderRadius: '8px', background: 'rgba(16,185,129,0.05)', borderLeft: '3px solid var(--success)', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
                        <strong style={{ color: 'var(--success)' }}>Answer Hint:</strong> {interviewQuestions[currentQuestionIndex].hint}
                      </div>
                    ) : (
                      <button onClick={() => setShowHint(true)} className="btn btn-secondary" style={{ fontSize: '0.8rem', padding: '0.4rem 1rem', marginBottom: '1.5rem' }}>
                        Show Answer Hint
                      </button>
                    )}

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        onClick={() => {
                          setCurrentQuestionIndex((prev) => Math.max(0, prev - 1));
                          setShowHint(false);
                        }}
                        disabled={currentQuestionIndex === 0}
                        className="btn btn-secondary"
                        style={{ flex: 1 }}
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => {
                          if (currentQuestionIndex < interviewQuestions.length - 1) {
                            setCurrentQuestionIndex((prev) => prev + 1);
                            setShowHint(false);
                          } else {
                            // Loop back or complete
                            alert("Interview simulator complete! You can reload questions anytime.");
                          }
                        }}
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                      >
                        {currentQuestionIndex === interviewQuestions.length - 1 ? 'Finish' : 'Next Question'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button onClick={triggerInterviewQuestions} className="btn btn-secondary">Start Interview Simulation</button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PAGE 4: ADMIN CONSOLE */}
        {currentPage === 'admin' && (
          <div className="animate-slide-up">
            <header style={{ marginBottom: '2rem' }}>
              <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>Admin Console</h1>
              <p>Post new job listings, configure required skills, remove entries, and monitor active users.</p>
            </header>

            <div className="dashboard-grid">
              
              {/* Add Job Form */}
              <div className="glass-card" style={{ gridColumn: 'span 5', padding: '1.5rem', alignSelf: 'start' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Post New Job Opening</h3>
                <form onSubmit={handleJobSubmit}>
                  <div className="form-group">
                    <label className="form-label">Job Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Software Engineer"
                      className="form-input"
                      value={jobForm.title}
                      onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Company Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ABC Systems"
                      className="form-input"
                      value={jobForm.company}
                      onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. London (Hybrid) or Remote"
                      className="form-input"
                      value={jobForm.location}
                      onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Salary Range</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. $80,000 - $100,000"
                      className="form-input"
                      value={jobForm.salary}
                      onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Required Skills (Comma separated)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Java, Spring Boot, SQL, Git"
                      className="form-input"
                      value={jobForm.requiredSkills}
                      onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Job Description</label>
                    <textarea
                      required
                      placeholder="Detailed responsibilities..."
                      className="form-input"
                      style={{ height: '100px' }}
                      value={jobForm.description}
                      onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    <Plus size={16} /> Post Job Listing
                  </button>
                </form>
              </div>

              {/* Jobs List (Admin view) */}
              <div className="glass-card" style={{ gridColumn: 'span 7', padding: '1.5rem' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Current Job Listings ({jobs.length})</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {jobs.map((job) => (
                    <div key={job.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderRadius: '8px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)' }}>
                      <div>
                        <h4 style={{ fontSize: '0.95rem' }}>{job.title}</h4>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{job.company} • {job.location}</span>
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '6px' }}>
                          {job.requiredSkills.map((s, idx) => (
                            <span key={idx} style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: '3px', background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>{s}</span>
                          ))}
                        </div>
                      </div>
                      <button onClick={() => handleDeleteJob(job.id)} className="btn btn-secondary" style={{ padding: '0.5rem', color: 'var(--danger)' }}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  {jobs.length === 0 && (
                    <p style={{ color: 'var(--text-muted)' }}>No jobs found in the database.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PAGE 5: AUTHENTICATION (LOGIN / SIGNUP) */}
        {currentPage === 'auth' && (
          <div className="animate-slide-up" style={{ maxWidth: '400px', margin: '4rem auto 0 auto' }}>
            <div className="glass-card" style={{ padding: '2rem' }}>
              <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                {authMode === 'login' ? 'Log In to Account' : 'Register Account'}
              </h2>
              
              <form onSubmit={handleAuthSubmit}>
                {authMode === 'signup' && (
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Your name"
                      className="form-input"
                      value={authForm.name}
                      onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                    />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="email@example.com"
                    className="form-input"
                    value={authForm.email}
                    onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    className="form-input"
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  />
                </div>

                {authMode === 'signup' && (
                  <div className="form-group">
                    <label className="form-label">User Role</label>
                    <select
                      className="form-input"
                      value={authForm.role}
                      onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                    >
                      <option value="CANDIDATE">Candidate / Job Seeker</option>
                      <option value="ADMIN">Admin / Recruiter</option>
                    </select>
                  </div>
                )}

                {authError && (
                  <div style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <AlertCircle size={14} /> {authError}
                  </div>
                )}

                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginBottom: '1rem' }}>
                  {authMode === 'login' ? 'Log In' : 'Sign Up'}
                </button>
              </form>

              <div style={{ textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {authMode === 'login' ? (
                  <span>
                    New to the platform?{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('signup'); setAuthError(''); }} style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                      Sign Up
                    </a>
                  </span>
                ) : (
                  <span>
                    Already registered?{' '}
                    <a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('login'); setAuthError(''); }} style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
                      Log In
                    </a>
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
