import { useState, useEffect } from 'react';
import { Faculty, Event, ParticipationRequest } from '../types';
import { storageUtils } from '../utils/storage';
import { LogOut, Calendar, Users, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface FacultyDashboardProps {
  faculty: Faculty;
  onLogout: () => void;
}

type Tab = 'events' | 'participations';

export function FacultyDashboard({ faculty, onLogout }: FacultyDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('events');
  const [events, setEvents] = useState<Event[]>([]);
  const [participations, setParticipations] = useState<ParticipationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let eventsLoaded = false;
    let partsLoaded = false;

    const checkLoading = () => {
      if (eventsLoaded && partsLoaded) setLoading(false);
    };

    const unsubEvents = storageUtils.subscribeToEvents((evts) => {
      setEvents(evts);
      eventsLoaded = true;
      checkLoading();
    });

    const unsubParts = storageUtils.subscribeToParticipations((parts) => {
      setParticipations(parts);
      partsLoaded = true;
      checkLoading();
    });

    return () => {
      unsubEvents();
      unsubParts();
    };
  }, []);

  const handleEventApproval = async (eventId: string, status: 'approved' | 'rejected') => {
    await storageUtils.updateEvent(eventId, { status });
    
    if (status === 'approved') {
      toast.success('Event approved successfully!');
    } else {
      toast.error('Event rejected.');
    }
  };

  const handleParticipationApproval = async (participationId: string, status: 'approved' | 'rejected') => {
    await storageUtils.updateParticipation(participationId, { status });
    
    if (status === 'approved') {
      toast.success('Participation request approved!');
    } else {
      toast.error('Participation request rejected.');
    }
  };

  const pendingEvents = events.filter(e => e.status === 'pending');
  const approvedEvents = events.filter(e => e.status === 'approved');
  const rejectedEvents = events.filter(e => e.status === 'rejected');

  const pendingParticipations = participations.filter(p => p.status === 'pending');
  const approvedParticipations = participations.filter(p => p.status === 'approved');

  return (
    <div className="college-page-bg">
      <header className="college-header">
        <div className="college-header-inner">
          <div className="college-header-brand">
            <img src="/college-logo-horizontal.png" alt="VNRVJIET Logo" className="college-logo" />
            <div>
              <div className="college-header-title">College Event Permission System</div>
              <div className="college-header-subtitle">Faculty Portal</div>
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
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>{faculty.name}</h2>
            <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.8125rem', opacity: 0.85, flexWrap: 'wrap' }}>
              <span>Faculty ID: {faculty.facultyId}</span>
              <span>Department: {faculty.department}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div className="college-stat-card" style={{ minWidth: '100px' }}>
              <div className="college-stat-value" style={{ color: '#d97706' }}>{pendingEvents.length + pendingParticipations.length}</div>
              <div className="college-stat-label">Pending</div>
            </div>
            <div className="college-stat-card" style={{ minWidth: '100px' }}>
              <div className="college-stat-value" style={{ color: '#16a34a' }}>{approvedEvents.length + approvedParticipations.length}</div>
              <div className="college-stat-label">Approved</div>
            </div>
          </div>
        </div>

        <div className="college-card">
          <div className="college-tabs">
            <button onClick={() => setActiveTab('events')} className={`college-tab ${activeTab === 'events' ? 'active' : ''}`}>
              <Calendar size={18} />
              Event Hosting Requests
              {pendingEvents.length > 0 && <span className="college-badge-count">{pendingEvents.length}</span>}
            </button>
            <button onClick={() => setActiveTab('participations')} className={`college-tab ${activeTab === 'participations' ? 'active' : ''}`}>
              <Users size={18} />
              Participation Requests
              {pendingParticipations.length > 0 && <span className="college-badge-count">{pendingParticipations.length}</span>}
            </button>
          </div>

          <div style={{ padding: '1.5rem' }}>
            {loading ? (
              <div className="college-empty-state">
                <p style={{ fontWeight: 500 }}>Loading data from server...</p>
              </div>
            ) : activeTab === 'events' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {pendingEvents.length > 0 && (
                  <div>
                    <div className="college-section-title">
                      <Clock size={18} style={{ color: '#d97706' }} />
                      Pending Approvals
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {pendingEvents.map((event) => (
                        <div key={event.id} className="college-card college-animate-in" style={{ border: '1.5px solid #fef3c7', background: '#fffef5' }}>
                          <div style={{ padding: '1.25rem' }}>
                            <div style={{ marginBottom: '0.75rem' }}>
                              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '0.5rem' }}>{event.name}</h4>
                              <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)', marginBottom: '0.75rem' }}>{event.details}</p>
                              
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', fontSize: '0.8125rem' }}>
                                <div>
                                  <span style={{ color: 'var(--college-text-muted)', fontSize: '0.75rem' }}>Host</span>
                                  <p style={{ fontWeight: 500, color: 'var(--college-text)' }}>{event.hostName}</p>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--college-text-muted)', fontSize: '0.75rem' }}>Department</span>
                                  <p style={{ fontWeight: 500, color: 'var(--college-text)' }}>{event.hostBranch}</p>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--college-text-muted)', fontSize: '0.75rem' }}>Roll No</span>
                                  <p style={{ fontWeight: 500, color: 'var(--college-text)' }}>{event.hostRollNo}</p>
                                </div>
                                <div>
                                  <span style={{ color: 'var(--college-text-muted)', fontSize: '0.75rem' }}>Faculty</span>
                                  <p style={{ fontWeight: 500, color: 'var(--college-text)' }}>{event.concernedFaculty}</p>
                                </div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                              <button onClick={() => handleEventApproval(event.id, 'approved')} className="college-btn college-btn-success college-btn-sm" style={{ flex: 1 }}>
                                <CheckCircle size={16} />
                                Approve
                              </button>
                              <button onClick={() => handleEventApproval(event.id, 'rejected')} className="college-btn college-btn-danger college-btn-sm" style={{ flex: 1 }}>
                                <XCircle size={16} />
                                Reject
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {approvedEvents.length > 0 && (
                  <div>
                    <div className="college-section-title">
                      <CheckCircle size={18} style={{ color: '#16a34a' }} />
                      Approved Events
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {approvedEvents.map((event) => (
                        <div key={event.id} className="college-card" style={{ border: '1px solid #dcfce7', background: '#f8fef5' }}>
                          <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                              <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--college-text)' }}>{event.name}</h4>
                              <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)' }}>Host: {event.hostName} ({event.hostBranch})</p>
                            </div>
                            <span className="college-badge college-badge-approved">Approved</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {rejectedEvents.length > 0 && (
                  <div>
                    <div className="college-section-title">
                      <XCircle size={18} style={{ color: '#dc2626' }} />
                      Rejected Events
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {rejectedEvents.map((event) => (
                        <div key={event.id} className="college-card" style={{ border: '1px solid #fee2e2', background: '#fef5f5' }}>
                          <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                              <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--college-text)' }}>{event.name}</h4>
                              <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)' }}>Host: {event.hostName} ({event.hostBranch})</p>
                            </div>
                            <span className="college-badge college-badge-rejected">Rejected</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {events.length === 0 && (
                  <div className="college-empty-state">
                    <Calendar size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.3 }} />
                    <p style={{ fontWeight: 500 }}>No event hosting requests yet.</p>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {pendingParticipations.length > 0 && (
                  <div>
                    <div className="college-section-title">
                      <Clock size={18} style={{ color: '#d97706' }} />
                      Pending Approvals
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {pendingParticipations.map((participation) => {
                        const event = events.find(e => e.id === participation.eventId);
                        if (!event) return null;
                        
                        return (
                          <div key={participation.id} className="college-card college-animate-in" style={{ border: '1.5px solid #fef3c7', background: '#fffef5' }}>
                            <div style={{ padding: '1.25rem' }}>
                              <div style={{ marginBottom: '0.75rem' }}>
                                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '0.25rem' }}>{participation.studentName}</h4>
                                <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)' }}>
                                  wants to participate in: <span style={{ fontWeight: 600, color: 'var(--college-text)' }}>{event.name}</span>
                                </p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--college-text-muted)', marginTop: '0.5rem' }}>
                                  Admission No: {participation.studentAdmissionNo}
                                </p>
                              </div>

                              <div style={{ display: 'flex', gap: '0.75rem' }}>
                                <button onClick={() => handleParticipationApproval(participation.id, 'approved')} className="college-btn college-btn-success college-btn-sm" style={{ flex: 1 }}>
                                  <CheckCircle size={16} />
                                  Approve
                                </button>
                                <button onClick={() => handleParticipationApproval(participation.id, 'rejected')} className="college-btn college-btn-danger college-btn-sm" style={{ flex: 1 }}>
                                  <XCircle size={16} />
                                  Reject
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {approvedParticipations.length > 0 && (
                  <div>
                    <div className="college-section-title">
                      <CheckCircle size={18} style={{ color: '#16a34a' }} />
                      Approved Participations
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {approvedParticipations.map((participation) => {
                        const event = events.find(e => e.id === participation.eventId);
                        if (!event) return null;
                        
                        return (
                          <div key={participation.id} className="college-card" style={{ border: '1px solid #dcfce7', background: '#f8fef5' }}>
                            <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <div>
                                <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--college-text)' }}>{participation.studentName}</h4>
                                <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)' }}>Event: {event.name}</p>
                                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.75rem' }}>
                                  <span style={{ color: participation.entryScanned ? '#16a34a' : '#9ca3af' }}>
                                    {participation.entryScanned ? '✓ Entry Scanned' : 'Entry Pending'}
                                  </span>
                                  <span style={{ color: participation.exitScanned ? '#16a34a' : '#9ca3af' }}>
                                    {participation.exitScanned ? '✓ Exit Scanned' : 'Exit Pending'}
                                  </span>
                                </div>
                              </div>
                              <span className="college-badge college-badge-approved">Approved</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {participations.length === 0 && (
                  <div className="college-empty-state">
                    <Users size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.3 }} />
                    <p style={{ fontWeight: 500 }}>No participation requests yet.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}