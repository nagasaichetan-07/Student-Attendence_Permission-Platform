import { useState, useEffect } from 'react';
import { Student, Event, ParticipationRequest } from '../types';
import { storageUtils } from '../utils/storage';
import { X, CheckCircle, AlertCircle, Scan } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toast } from 'sonner@2.0.3';

interface QRScannerProps {
  student: Student;
  onClose: () => void;
}

export function QRScanner({ student, onClose }: QRScannerProps) {
  const [scanResult, setScanResult] = useState<{
    type: 'success' | 'error';
    message: string;
    details?: string;
  } | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [participantsToScan, setParticipantsToScan] = useState<Array<ParticipationRequest & { eventName: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadParticipants();
  }, []);

  const loadParticipants = async () => {
    setLoading(true);
    const [events, participations] = await Promise.all([
      storageUtils.getEvents(),
      storageUtils.getParticipations(),
    ]);

    const hostedEvents = events.filter(
      e => e.hostAdmissionNo === student.admissionNo && e.status === 'approved'
    );
    
    const participants = hostedEvents.flatMap(event => {
      const eventParticipants = participations.filter(
        p => p.eventId === event.id && p.status === 'approved'
      );
      return eventParticipants.map(p => ({ ...p, eventName: event.name }));
    });

    setParticipantsToScan(participants);
    setLoading(false);
  };

  const processQRCode = async (data: string) => {
    try {
      const qrData = JSON.parse(data);
      const { participationId, studentAdmissionNo } = qrData;
      
      const participations = await storageUtils.getParticipations();
      const participation = participations.find(p => p.id === participationId);
      
      if (!participation) {
        setScanResult({
          type: 'error',
          message: 'Invalid QR Code',
          details: 'Participation not found',
        });
        return;
      }
      
      const events = await storageUtils.getEvents();
      const event = events.find(e => e.id === participation.eventId);
      
      if (!event) {
        setScanResult({
          type: 'error',
          message: 'Event not found',
          details: 'This event no longer exists',
        });
        return;
      }
      
      if (event.hostAdmissionNo !== student.admissionNo) {
        setScanResult({
          type: 'error',
          message: 'Unauthorized',
          details: 'You are not the host of this event',
        });
        return;
      }
      
      if (!participation.entryScanned) {
        await storageUtils.updateParticipation(participationId, {
          entryScanned: true,
        });
        setScanResult({
          type: 'success',
          message: 'Entry Recorded',
          details: `${qrData.studentName} checked in to ${event.name}`,
        });
      } else if (!participation.exitScanned) {
        await storageUtils.updateParticipation(participationId, {
          exitScanned: true,
        });
        
        await storageUtils.updateStudentAttendance(studentAdmissionNo, 1);
        
        setScanResult({
          type: 'success',
          message: 'Exit Recorded',
          details: `${qrData.studentName} checked out. 1% attendance added!`,
        });
      } else {
        setScanResult({
          type: 'error',
          message: 'Already Processed',
          details: 'This pass has already been used for entry and exit',
        });
      }

      // Reload participants to reflect updated scan status
      await loadParticipants();
    } catch (error) {
      setScanResult({
        type: 'error',
        message: 'Invalid QR Code',
        details: 'Unable to parse QR code data',
      });
    }
  };

  const handleManualScan = () => {
    if (manualInput.trim()) {
      processQRCode(manualInput);
      setManualInput('');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', zIndex: 50 }}>
      <div className="college-card" style={{ maxWidth: '56rem', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ position: 'sticky', top: 0, background: 'white', borderBottom: '1px solid var(--college-border)', padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 10 }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--college-text)' }}>QR Code Scanner</h2>
          <button onClick={onClose} style={{ padding: '0.5rem', borderRadius: '8px', cursor: 'pointer', background: 'none', border: 'none' }}>
            <X size={24} />
          </button>
        </div>

        <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {scanResult && (
            <div style={{
              padding: '1rem',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.75rem',
              ...(scanResult.type === 'success'
                ? { background: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' }
                : { background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' })
            }}>
              {scanResult.type === 'success' ? <CheckCircle size={24} style={{ flexShrink: 0 }} /> : <AlertCircle size={24} style={{ flexShrink: 0 }} />}
              <div>
                <h4 style={{ fontWeight: 600 }}>{scanResult.message}</h4>
                {scanResult.details && <p style={{ fontSize: '0.875rem', marginTop: '0.25rem', opacity: 0.9 }}>{scanResult.details}</p>}
              </div>
            </div>
          )}

          <div style={{ background: '#eef2ff', border: '1px solid #c7d2fe', padding: '1rem', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--college-navy)', marginBottom: '0.375rem' }}>How to Scan</h3>
            <p style={{ fontSize: '0.8125rem', color: '#3730a3' }}>
              Click on a participant's QR code or enter QR data manually.
              First scan records entry, second scan records exit and adds 1% attendance.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '0.75rem' }}>Manual QR Input</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Paste QR code data here"
                className="college-input"
                style={{ flex: 1 }}
                onKeyPress={(e) => e.key === 'Enter' && handleManualScan()}
              />
              <button onClick={handleManualScan} className="college-btn college-btn-primary college-btn-sm">
                <Scan size={18} />
                Scan
              </button>
            </div>
          </div>

          {loading ? (
            <div className="college-empty-state">
              <p style={{ fontWeight: 500 }}>Loading participants...</p>
            </div>
          ) : participantsToScan.length > 0 ? (
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--college-text)', marginBottom: '0.75rem' }}>Participants to Scan</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                {participantsToScan.map((participant) => {
                  const qrData = JSON.stringify({
                    participationId: participant.id,
                    eventId: participant.eventId,
                    studentAdmissionNo: participant.studentAdmissionNo,
                    studentName: participant.studentName,
                  });
                  
                  return (
                    <div
                      key={participant.id}
                      className="college-card"
                      style={{ padding: '1rem', cursor: 'pointer', textAlign: 'center' }}
                      onClick={() => processQRCode(qrData)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
                        <QRCodeSVG value={qrData} size={120} />
                      </div>
                      <p style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--college-text)' }}>{participant.studentName}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--college-text-muted)' }}>{participant.studentAdmissionNo}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--college-navy)', fontWeight: 500, marginTop: '0.25rem' }}>{participant.eventName}</p>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                        <span className={`college-badge ${participant.entryScanned ? 'college-badge-approved' : 'college-badge-pending'}`}>
                          {participant.entryScanned ? '✓ Entry' : 'Entry'}
                        </span>
                        <span className={`college-badge ${participant.exitScanned ? 'college-badge-approved' : 'college-badge-pending'}`}>
                          {participant.exitScanned ? '✓ Exit' : 'Exit'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="college-empty-state">
              <Scan size={48} style={{ margin: '0 auto', marginBottom: '1rem', opacity: 0.3 }} />
              <p style={{ fontWeight: 500 }}>No participants to scan yet.</p>
              <p style={{ fontSize: '0.8125rem', marginTop: '0.5rem' }}>
                Participants will appear here once they're approved for your events.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}