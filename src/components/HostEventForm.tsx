import { useState } from 'react';
import { Student, Event } from '../types';
import { storageUtils } from '../utils/storage';
import { Upload, CheckCircle } from 'lucide-react';
import { faculty } from '../data/mockData';

interface HostEventFormProps {
  student: Student;
  onSuccess: () => void;
}

export function HostEventForm({ student, onSuccess }: HostEventFormProps) {
  const [formData, setFormData] = useState({
    eventName: '',
    details: '',
    concernedFaculty: '',
    proofAttachment: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    
    const newEvent: Event = {
      id: `event_${Date.now()}`,
      name: formData.eventName,
      details: formData.details,
      hostAdmissionNo: student.admissionNo,
      hostName: student.name,
      hostBranch: student.department,
      hostRollNo: student.admissionNo,
      concernedFaculty: formData.concernedFaculty,
      proofAttachment: formData.proofAttachment,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    
    await storageUtils.addEvent(newEvent);
    setSubmitting(false);
    setSubmitted(true);
    
    setTimeout(() => {
      onSuccess();
    }, 2000);
  };

  if (submitted) {
    return (
      <div className="college-card college-animate-in" style={{ padding: '3rem 2rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
          <div style={{ background: '#dcfce7', padding: '1rem', borderRadius: '50%' }}>
            <CheckCircle size={48} style={{ color: '#16a34a' }} />
          </div>
        </div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '0.5rem' }}>
          Event Submitted Successfully!
        </h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--college-text-muted)', marginBottom: '0.75rem' }}>
          Your event hosting request has been sent to the faculty for approval.
        </p>
        <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)', opacity: 0.7 }}>
          Redirecting to dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="college-card college-animate-in" style={{ padding: '1.5rem' }}>
      <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '1.5rem' }}>
        Host Event Request
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <label className="college-input-label">Name</label>
            <input type="text" value={student.name} disabled className="college-input" />
          </div>
          <div>
            <label className="college-input-label">Branch</label>
            <input type="text" value={student.department} disabled className="college-input" />
          </div>
          <div>
            <label className="college-input-label">Roll No / Admission No</label>
            <input type="text" value={student.admissionNo} disabled className="college-input" />
          </div>
          <div>
            <label className="college-input-label">Year</label>
            <input type="text" value={student.year} disabled className="college-input" />
          </div>
        </div>

        <div>
          <label className="college-input-label">Event Name *</label>
          <input
            type="text"
            required
            value={formData.eventName}
            onChange={(e) => setFormData({ ...formData, eventName: e.target.value })}
            className="college-input"
            placeholder="Enter event name"
          />
        </div>

        <div>
          <label className="college-input-label">Event Details *</label>
          <textarea
            required
            value={formData.details}
            onChange={(e) => setFormData({ ...formData, details: e.target.value })}
            className="college-textarea"
            placeholder="Describe your event, date, time, venue, etc."
          />
        </div>

        <div>
          <label className="college-input-label">Concerned Faculty *</label>
          <select
            required
            value={formData.concernedFaculty}
            onChange={(e) => setFormData({ ...formData, concernedFaculty: e.target.value })}
            className="college-select"
          >
            <option value="">Select faculty</option>
            {faculty.map((f) => (
              <option key={f.facultyId} value={f.name}>
                {f.name} - {f.department}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="college-input-label">Proof of Attachment (URL)</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="url"
              value={formData.proofAttachment}
              onChange={(e) => setFormData({ ...formData, proofAttachment: e.target.value })}
              className="college-input"
              placeholder="Enter document/image URL"
              style={{ flex: 1 }}
            />
            <button type="button" className="college-btn college-btn-outline college-btn-sm" style={{ flexShrink: 0 }}>
              <Upload size={16} />
              Upload
            </button>
          </div>
        </div>

        <div style={{ paddingTop: '0.5rem' }}>
          <button type="submit" disabled={submitting} className="college-btn college-btn-primary college-btn-full" style={{ padding: '0.875rem', opacity: submitting ? 0.7 : 1 }}>
            {submitting ? 'Submitting...' : 'Submit for Approval'}
          </button>
        </div>
      </form>
    </div>
  );
}
