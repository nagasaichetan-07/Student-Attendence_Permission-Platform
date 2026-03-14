import { useState, useEffect } from 'react';
import { Student, Event, ParticipationRequest } from '../types';
import { storageUtils } from '../utils/storage';
import { Calendar, User, CheckCircle, Clock, XCircle } from 'lucide-react';

interface ParticipateEventsProps {
  student: Student;
}

export function ParticipateEvents({ student }: ParticipateEventsProps) {
  const [approvedEvents, setApprovedEvents] = useState<Event[]>([]);
  const [myParticipations, setMyParticipations] = useState<ParticipationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let eventsLoaded = false;
    let partsLoaded = false;

    const unsubEvents = storageUtils.subscribeToEvents((allEvents) => {
      setApprovedEvents(allEvents.filter(e => e.status === 'approved'));
      eventsLoaded = true;
      if (eventsLoaded && partsLoaded) setLoading(false);
    });

    const unsubParts = storageUtils.subscribeToParticipations((allParticipations) => {
      setMyParticipations(allParticipations.filter(p => p.studentAdmissionNo === student.admissionNo));
      partsLoaded = true;
      if (eventsLoaded && partsLoaded) setLoading(false);
    });

    return () => {
      unsubEvents();
      unsubParts();
    };
  }, [student.admissionNo]);

  const handleParticipate = async (event: Event) => {
    const newParticipation: ParticipationRequest = {
      id: `part_${Date.now()}`,
      eventId: event.id,
      studentAdmissionNo: student.admissionNo,
      studentName: student.name,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    
    await storageUtils.addParticipation(newParticipation);
  };

  const getParticipationStatus = (eventId: string) => {
    return myParticipations.find(p => p.eventId === eventId);
  };

  if (loading) {
    return (
      <div className="college-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <p style={{ fontWeight: 500, color: 'var(--college-text-muted)' }}>Loading events...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="college-card college-animate-in" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '1rem' }}>
          Available Events
        </h2>
        
        {approvedEvents.length === 0 ? (
          <div className="college-empty-state">
            <Calendar size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.3 }} />
            <p style={{ fontWeight: 500 }}>No approved events available at the moment.</p>
            <p style={{ fontSize: '0.8125rem', marginTop: '0.5rem' }}>Check back later for new events!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {approvedEvents.map((event) => {
              const participation = getParticipationStatus(event.id);
              
              return (
                <div key={event.id} className="college-card" style={{ transition: 'all 0.2s' }}>
                  <div style={{ padding: '1.25rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '0.375rem' }}>
                      {event.name}
                    </h3>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--college-text-muted)', marginBottom: '0.75rem' }}>
                      {event.details}
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--college-text-muted)', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <User size={14} />
                        <span>Hosted by: {event.hostName} ({event.hostBranch})</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={14} />
                        <span>Faculty: {event.concernedFaculty}</span>
                      </div>
                    </div>

                    {!participation ? (
                      <button onClick={() => handleParticipate(event)} className="college-btn college-btn-success college-btn-full college-btn-sm">
                        Request to Participate
                      </button>
                    ) : (
                      <div style={{
                        padding: '0.5rem',
                        borderRadius: '8px',
                        textAlign: 'center',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.375rem',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        ...(participation.status === 'approved'
                          ? { background: '#dcfce7', color: '#166534' }
                          : participation.status === 'rejected'
                          ? { background: '#fee2e2', color: '#991b1b' }
                          : { background: '#fef3c7', color: '#92400e' })
                      }}>
                        {participation.status === 'approved' && <><CheckCircle size={16} /><span>Participation Approved</span></>}
                        {participation.status === 'rejected' && <><XCircle size={16} /><span>Request Rejected</span></>}
                        {participation.status === 'pending' && <><Clock size={16} /><span>Awaiting Approval</span></>}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="college-card" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '1rem' }}>
          My Participation Requests
        </h2>

        {myParticipations.length === 0 ? (
          <div className="college-empty-state" style={{ padding: '2rem 1rem' }}>
            <p style={{ fontWeight: 500 }}>You haven't requested to participate in any events yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {myParticipations.map((participation) => {
              const event = approvedEvents.find(e => e.id === participation.eventId);
              if (!event) return null;
              
              return (
                <div key={participation.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.875rem 1rem', border: '1px solid var(--college-border)', borderRadius: '8px' }}>
                  <div>
                    <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--college-text)' }}>{event.name}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--college-text-muted)' }}>
                      Requested on {new Date(participation.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`college-badge ${
                    participation.status === 'approved' ? 'college-badge-approved' :
                    participation.status === 'rejected' ? 'college-badge-rejected' :
                    'college-badge-pending'
                  }`}>
                    {participation.status.charAt(0).toUpperCase() + participation.status.slice(1)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
