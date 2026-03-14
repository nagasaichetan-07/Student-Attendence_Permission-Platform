import { useState, useEffect } from 'react';
import { Student } from '../types';
import { Calendar, Users, FileText, BarChart3, LogOut, Plus } from 'lucide-react';
import { HostEventForm } from './HostEventForm';
import { ParticipateEvents } from './ParticipateEvents';
import { EventPasses } from './EventPasses';
import { AttendanceView } from './AttendanceView';
import { storageUtils } from '../utils/storage';

interface StudentDashboardProps {
  student: Student;
  onLogout: () => void;
}

type Tab = 'overview' | 'host' | 'participate' | 'passes' | 'attendance';

export function StudentDashboard({ student: initialStudent, onLogout }: StudentDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [student, setStudent] = useState(initialStudent);

  useEffect(() => {
    const unsub = storageUtils.subscribeToStudents((students) => {
      const updatedStudent = students.find(s => s.admissionNo === initialStudent.admissionNo);
      if (updatedStudent) {
        setStudent(updatedStudent);
      }
    });
    return () => unsub();
  }, [initialStudent.admissionNo]);

  const renderContent = () => {
    switch (activeTab) {
      case 'host':
        return <HostEventForm student={student} onSuccess={() => setActiveTab('overview')} />;
      case 'participate':
        return <ParticipateEvents student={student} />;
      case 'passes':
        return <EventPasses student={student} />;
      case 'attendance':
        return <AttendanceView student={student} />;
      default:
        return (
          <div className="college-animate-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
            <div className="college-dash-card" style={{ '--card-accent': '#1e3a5f' } as React.CSSProperties} onClick={() => setActiveTab('host')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div className="college-dash-icon" style={{ background: '#eef2ff', color: '#1e3a5f' }}>
                  <Calendar size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)' }}>Host Event</h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)' }}>Organize & manage events</p>
                </div>
              </div>
              <button className="college-btn college-btn-primary college-btn-full college-btn-sm">
                <Plus size={16} />
                Create Event
              </button>
            </div>

            <div className="college-dash-card" style={{ '--card-accent': '#16a34a' } as React.CSSProperties} onClick={() => setActiveTab('participate')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div className="college-dash-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
                  <Users size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)' }}>Participate</h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)' }}>Join approved events</p>
                </div>
              </div>
              <button className="college-btn college-btn-success college-btn-full college-btn-sm">
                Browse Events
              </button>
            </div>

            <div className="college-dash-card" style={{ '--card-accent': '#7c3aed' } as React.CSSProperties} onClick={() => setActiveTab('passes')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div className="college-dash-icon" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                  <FileText size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)' }}>Event Passes</h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)' }}>View approved passes</p>
                </div>
              </div>
              <button className="college-btn college-btn-outline college-btn-full college-btn-sm" style={{ borderColor: '#7c3aed', color: '#7c3aed' }}>
                View Passes
              </button>
            </div>

            <div className="college-dash-card" style={{ '--card-accent': 'var(--college-gold)' } as React.CSSProperties} onClick={() => setActiveTab('attendance')}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div className="college-dash-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
                  <BarChart3 size={24} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)' }}>Attendance</h3>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)' }}>Current: {student.attendance.toFixed(1)}%</p>
                </div>
              </div>
              <button className="college-btn college-btn-gold college-btn-full college-btn-sm">
                View Details
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="college-page-bg">
      <header className="college-header">
        <div className="college-header-inner">
          <div className="college-header-brand">
            <img src="/college-logo-horizontal.png" alt="VNRVJIET Logo" className="college-logo" />
            <div>
              <div className="college-header-title">College Event Permission System</div>
              <div className="college-header-subtitle">Student Portal</div>
            </div>
          </div>
          <button onClick={onLogout} className="college-btn college-btn-ghost">
            <LogOut size={16} />
            Logout
          </button>
        </div>
        <div className="college-header-gold-bar"></div>
      </header>

      <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '1.5rem' }}>
        <div className="college-info-bar" style={{ marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>{student.name}</h2>
            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8125rem', opacity: 0.85, flexWrap: 'wrap' }}>
              <span>Admission No: {student.admissionNo}</span>
              <span>Department: {student.department}</span>
              <span>Year: {student.year}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '0.75rem', opacity: 0.75, marginBottom: '0.25rem' }}>Overall Attendance</p>
            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--college-gold-light)' }}>{student.attendance.toFixed(1)}%</p>
          </div>
        </div>

        {activeTab !== 'overview' && (
          <button
            onClick={() => setActiveTab('overview')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--college-navy)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', background: 'none', border: 'none', padding: '0.5rem 0', marginBottom: '1rem' }}
          >
            ← Back to Dashboard
          </button>
        )}

        {renderContent()}
      </div>
    </div>
  );
}
