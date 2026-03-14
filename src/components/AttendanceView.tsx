import { useState, useEffect } from 'react';
import { Student, ParticipationRequest, Event } from '../types';
import { storageUtils } from '../utils/storage';
import { TrendingUp, Calendar, CheckCircle } from 'lucide-react';

interface AttendanceViewProps {
  student: Student;
}

export function AttendanceView({ student }: AttendanceViewProps) {
  const [completedEvents, setCompletedEvents] = useState<Array<{
    participation: ParticipationRequest;
    event: Event;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [allParticipations, allEvents] = await Promise.all([
        storageUtils.getParticipations(),
        storageUtils.getEvents(),
      ]);
      
      const myCompleted = allParticipations.filter(
        p => p.studentAdmissionNo === student.admissionNo && p.exitScanned
      );
      
      const completed = myCompleted.map(p => ({
        participation: p,
        event: allEvents.find(e => e.id === p.eventId)!,
      })).filter(p => p.event);
      
      setCompletedEvents(completed);
      setLoading(false);
    };
    loadData();
  }, [student.admissionNo]);

  if (loading) {
    return (
      <div className="college-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <p style={{ fontWeight: 500, color: 'var(--college-text-muted)' }}>Loading attendance data...</p>
      </div>
    );
  }

  return (
    <div className="college-animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{
        background: 'linear-gradient(135deg, var(--college-navy), var(--college-navy-light))',
        color: 'white',
        borderRadius: '12px',
        padding: '2rem',
        boxShadow: '0 4px 16px rgba(30, 58, 95, 0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div>
          <p style={{ fontSize: '0.875rem', opacity: 0.8, marginBottom: '0.5rem' }}>Overall Attendance</p>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--college-gold-light)', lineHeight: 1 }}>
            {student.attendance.toFixed(1)}%
          </h1>
          <p style={{ fontSize: '0.875rem', opacity: 0.8, marginTop: '0.5rem' }}>
            {completedEvents.length} events completed
          </p>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.12)', padding: '1rem', borderRadius: '12px' }}>
          <TrendingUp size={48} />
        </div>
      </div>

      <div className="college-card" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '1rem' }}>
          Attendance Breakdown
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div className="college-stat-card" style={{ borderTop: '3px solid var(--college-navy)' }}>
            <div className="college-stat-value">
              {(student.attendance - completedEvents.length).toFixed(1)}%
            </div>
            <div className="college-stat-label">Base Attendance</div>
          </div>
          <div className="college-stat-card" style={{ borderTop: '3px solid #16a34a' }}>
            <div className="college-stat-value" style={{ color: '#16a34a' }}>
              +{completedEvents.length}%
            </div>
            <div className="college-stat-label">Events Bonus</div>
          </div>
          <div className="college-stat-card" style={{ borderTop: '3px solid var(--college-gold)' }}>
            <div className="college-stat-value" style={{ color: 'var(--college-gold-dark)' }}>
              {student.attendance.toFixed(1)}%
            </div>
            <div className="college-stat-label">Total</div>
          </div>
        </div>

        <div style={{ background: '#eef2ff', border: '1px solid #c7d2fe', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
          <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--college-navy)', marginBottom: '0.375rem' }}>How it works</h4>
          <p style={{ fontSize: '0.8125rem', color: '#3730a3' }}>
            Each event you complete (both entry and exit scanned) adds 1% to your overall attendance.
          </p>
        </div>

        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '0.75rem' }}>
          Completed Events
        </h3>

        {completedEvents.length === 0 ? (
          <div className="college-empty-state">
            <Calendar size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.3 }} />
            <p style={{ fontWeight: 500 }}>No completed events yet.</p>
            <p style={{ fontSize: '0.8125rem', marginTop: '0.5rem' }}>
              Attend events and complete entry/exit scans to earn attendance bonuses!
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {completedEvents.map(({ participation, event }) => (
              <div key={participation.id} style={{
                border: '1px solid var(--college-border)',
                borderRadius: '8px',
                padding: '1rem 1.25rem',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
                    <CheckCircle size={18} style={{ color: '#16a34a', flexShrink: 0 }} />
                    <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--college-text)' }}>{event.name}</h4>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: 'var(--college-text-muted)' }}>
                    <span>Host: {event.hostName}</span>
                    <span>•</span>
                    <span>Faculty: {event.concernedFaculty}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <span className="college-badge college-badge-approved">+1% Attendance</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
