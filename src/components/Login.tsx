import { useState } from 'react';
import { User } from '../types';
import { students, faculty } from '../data/mockData';
import { LogIn, ArrowLeft } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [loginType, setLoginType] = useState<'select' | 'student' | 'faculty'>('select');
  const [credentials, setCredentials] = useState({ id: '', password: '' });
  const [error, setError] = useState('');

  const handleLogin = () => {
    setError('');
    
    if (loginType === 'student') {
      const student = students.find(
        s => s.admissionNo.toLowerCase() === credentials.id.toLowerCase() && s.password === credentials.password
      );
      
      if (student) {
        onLogin({ type: 'student', data: student });
      } else {
        setError('Invalid admission number or password');
      }
    } else if (loginType === 'faculty') {
      const facultyMember = faculty.find(
        f => f.facultyId === credentials.id && f.password === credentials.password
      );
      
      if (facultyMember) {
        onLogin({ type: 'faculty', data: facultyMember });
      } else {
        setError('Invalid faculty ID or password');
      }
    }
  };

  if (loginType === 'select') {
    return (
      <div className="college-login-bg">
        <div className="college-login-card college-animate-in">
          <div className="college-login-header">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
              <img src="/college-logo-horizontal.png" alt="VNRVJIET Logo" className="college-logo large" />
            </div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>
              College Event Permission System
            </h1>
            <p style={{ fontSize: '0.8125rem', opacity: 0.8 }}>
              Attendance & Event Management Portal
            </p>
          </div>

          <div className="college-login-body">
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, textAlign: 'center', marginBottom: '0.25rem', color: 'var(--college-text)' }}>
              Welcome
            </h2>
            <p style={{ fontSize: '0.875rem', textAlign: 'center', color: 'var(--college-text-muted)', marginBottom: '1.5rem' }}>
              Select your role to continue
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                onClick={() => setLoginType('student')}
                className="college-btn college-btn-primary college-btn-full"
                style={{ padding: '0.875rem' }}
              >
                <LogIn size={18} />
                Student Login
              </button>
              
              <button
                onClick={() => setLoginType('faculty')}
                className="college-btn college-btn-outline college-btn-full"
                style={{ padding: '0.875rem' }}
              >
                <LogIn size={18} />
                Faculty Login
              </button>
            </div>

            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--college-text-muted)', marginTop: '1.5rem' }}>
              For demonstration purposes only
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="college-login-bg">
      <div className="college-login-card college-animate-in">
        <div className="college-login-header">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <img src="/college-logo-horizontal.png" alt="VNRVJIET Logo" className="college-logo large" />
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>
            College Event Permission System
          </h1>
          <p style={{ fontSize: '0.8125rem', opacity: 0.8 }}>
            {loginType === 'student' ? 'Student Portal' : 'Faculty Portal'}
          </p>
        </div>

        <div className="college-login-body">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
            <button
              onClick={() => {
                setLoginType('select');
                setCredentials({ id: '', password: '' });
                setError('');
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--college-navy)', fontSize: '0.875rem', fontWeight: 500, cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
            >
              <ArrowLeft size={16} />
              Back
            </button>
            <h2 style={{ flex: 1, textAlign: 'center', fontSize: '1.125rem', fontWeight: 700, color: 'var(--college-text)', paddingRight: '2.5rem' }}>
              {loginType === 'student' ? 'Student Login' : 'Faculty Login'}
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="college-input-label">
                {loginType === 'student' ? 'Admission Number' : 'Faculty ID'}
              </label>
              <input
                type="text"
                value={credentials.id}
                onChange={(e) => setCredentials({ ...credentials, id: e.target.value })}
                className="college-input"
                placeholder={loginType === 'student' ? 'Enter admission number' : 'Enter faculty ID'}
              />
            </div>

            <div>
              <label className="college-input-label">Password</label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                className="college-input"
                placeholder="Enter password"
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>

            {error && (
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.8125rem', fontWeight: 500 }}>
                {error}
              </div>
            )}

            <button
              onClick={handleLogin}
              className="college-btn college-btn-primary college-btn-full"
              style={{ padding: '0.875rem', marginTop: '0.25rem' }}
            >
              <LogIn size={18} />
              Sign In
            </button>
          </div>

          <div style={{ marginTop: '1.25rem', padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid var(--college-border)' }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--college-text-muted)', marginBottom: '0.5rem' }}>
              Demo Credentials
            </p>
            {loginType === 'student' ? (
              <p style={{ fontSize: '0.75rem', color: 'var(--college-text-muted)' }}>
                ID: <span style={{ fontWeight: 600, color: 'var(--college-navy)' }}>24071A05E9</span><br />
                Password: <span style={{ fontWeight: 600, color: 'var(--college-navy)' }}>vnrvjiet</span>
              </p>
            ) : (
              <p style={{ fontSize: '0.75rem', color: 'var(--college-text-muted)' }}>
                ID: <span style={{ fontWeight: 600, color: 'var(--college-navy)' }}>101</span><br />
                Password: <span style={{ fontWeight: 600, color: 'var(--college-navy)' }}>vnrvjiet</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
