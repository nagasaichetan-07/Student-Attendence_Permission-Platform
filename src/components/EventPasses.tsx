import { useState, useEffect } from 'react';
import { Student, Event, ParticipationRequest } from '../types';
import { storageUtils } from '../utils/storage';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Scan, CheckCircle2 } from 'lucide-react';
import { QRScanner } from './QRScanner';

interface EventPassesProps {
  student: Student;
}

export function EventPasses({ student }: EventPassesProps) {
  const [approvedPasses, setApprovedPasses] = useState<Array<{
    participation: ParticipationRequest;
    event: Event;
  }>>([]);
  const [selectedPass, setSelectedPass] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let allParticipations: ParticipationRequest[] = [];
    let allEvents: Event[] = [];
    let eventsLoaded = false;
    let partsLoaded = false;

    const updatePasses = () => {
      if (!eventsLoaded || !partsLoaded) return;
      
      const myApproved = allParticipations.filter(
        p => p.studentAdmissionNo === student.admissionNo && p.status === 'approved'
      );
      
      const passes = myApproved.map(p => ({
        participation: p,
        event: allEvents.find(e => e.id === p.eventId)!,
      })).filter(p => p.event);
      
      setApprovedPasses(passes);
      setLoading(false);
    };

    const unsubParts = storageUtils.subscribeToParticipations((parts) => {
      allParticipations = parts;
      partsLoaded = true;
      updatePasses();
    });

    const unsubEvents = storageUtils.subscribeToEvents((events) => {
      allEvents = events;
      eventsLoaded = true;
      updatePasses();
    });

    return () => {
      unsubParts();
      unsubEvents();
    };
  }, [student.admissionNo]);

  const handleScan = () => {
    setShowScanner(true);
  };

  const isEventHost = async (eventId: string) => {
    const events = await storageUtils.getEvents();
    const event = events.find(e => e.id === eventId);
    return event?.hostAdmissionNo === student.admissionNo;
  };

  if (showScanner) {
    return <QRScanner student={student} onClose={() => setShowScanner(false)} />;
  }

  if (loading) {
    return (
      <div className="college-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <p style={{ fontWeight: 500, color: 'var(--college-text-muted)' }}>Loading passes...</p>
      </div>
    );
  }

  return (
    <div className="college-animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="college-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--college-text)' }}>My Event Passes</h2>
          <button onClick={handleScan} className="college-btn college-btn-primary college-btn-sm">
            <Scan size={16} />
            Scan QR Code
          </button>
        </div>

        {approvedPasses.length === 0 ? (
          <div className="college-empty-state">
            <p style={{ fontWeight: 500 }}>You don't have any approved event passes yet.</p>
            <p style={{ fontSize: '0.8125rem', marginTop: '0.5rem' }}>Participate in events to get your passes!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
            {approvedPasses.map(({ participation, event }) => (
              <div key={participation.id} className="college-card" style={{ border: '1.5px solid var(--college-border)' }}>
                <div style={{
                  background: 'linear-gradient(135deg, var(--college-navy), var(--college-navy-light))',
                  color: 'white',
                  padding: '1rem 1.25rem'
                }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.125rem' }}>{event.name}</h3>
                  <p style={{ fontSize: '0.75rem', opacity: 0.8 }}>College Event Pass</p>
                </div>
                
                <div style={{ padding: '1rem', display: 'flex', justifyContent: 'center', background: 'white' }}>
                  <QRCodeSVG
                    value={JSON.stringify({
                      participationId: participation.id,
                      eventId: event.id,
                      studentAdmissionNo: student.admissionNo,
                      studentName: student.name,
                    })}
                    size={140}
                    level="H"
                    includeMargin
                  />
                </div>
                
                <div style={{ padding: '0 1.25rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', fontSize: '0.8125rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--college-text-muted)' }}>Student</span>
                      <span style={{ fontWeight: 500, color: 'var(--college-text)' }}>{student.name}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--college-text-muted)' }}>Admission No</span>
                      <span style={{ fontWeight: 500, color: 'var(--college-text)' }}>{student.admissionNo}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--college-text-muted)' }}>Department</span>
                      <span style={{ fontWeight: 500, color: 'var(--college-text)' }}>{student.department}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--college-text-muted)' }}>Host</span>
                      <span style={{ fontWeight: 500, color: 'var(--college-text)' }}>{event.hostName}</span>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--college-border)', paddingTop: '0.75rem', marginTop: '0.25rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '0.375rem' }}>
                      <span style={{ color: 'var(--college-text-muted)' }}>Entry</span>
                      <span style={{ color: participation.entryScanned ? '#16a34a' : '#9ca3af', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        {participation.entryScanned ? <><CheckCircle2 size={14} /> Checked In</> : 'Not Checked In'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                      <span style={{ color: 'var(--college-text-muted)' }}>Exit</span>
                      <span style={{ color: participation.exitScanned ? '#16a34a' : '#9ca3af', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        {participation.exitScanned ? <><CheckCircle2 size={14} /> Checked Out</> : 'Not Checked Out'}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedPass(selectedPass === participation.id ? null : participation.id)}
                    className="college-btn college-btn-outline college-btn-sm college-btn-full"
                    style={{ marginTop: '0.5rem' }}
                  >
                    <Download size={14} />
                    Download Pass
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
