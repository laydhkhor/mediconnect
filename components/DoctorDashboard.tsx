'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { getSocket } from '@/lib/socket';
import { 
  Calendar, 
  Clock, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Users, 
  Plus, 
  Settings,
  ChevronRight,
  ClipboardList,
  Search
} from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

export default function DoctorDashboard() {
  const { user, appointments, setAppointments, prescriptions, setPrescriptions, addNotification, availability, setAvailability, setActiveTab } = useAppStore();
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  
  // Prescription Form State
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', duration: '' }]);
  const [notes, setNotes] = useState('');

  // Schedule Form State
  const [tempAvailability, setTempAvailability] = useState<Record<string, string>>(availability);

  useEffect(() => {
    const socket = getSocket();
    socket.emit('join-room', 'doctor-room');

    socket.on('appointment-updated', (data) => setAppointments(data));
    socket.on('prescription-updated', (data) => setPrescriptions(data));
    socket.on('new-notification', (data) => addNotification(data.message));
    socket.on('availability-updated', (data) => setAvailability(data));

    return () => {
      socket.off('appointment-updated');
      socket.off('prescription-updated');
      socket.off('new-notification');
      socket.off('availability-updated');
    };
  }, [setAppointments, setPrescriptions, addNotification, setAvailability]);

  const updateStatus = (id: string, status: string) => {
    const socket = getSocket();
    socket.emit('update-appointment-status', { id, status });
  };

  const handleUpdateSchedule = () => {
    const socket = getSocket();
    socket.emit('update-availability', tempAvailability);
    setShowScheduleModal(false);
  };

  const handleCreatePrescription = () => {
    if (!selectedAppointment) return;
    const socket = getSocket();
    socket.emit('create-prescription', {
      patientId: selectedAppointment.patientId,
      patientName: selectedAppointment.patientName,
      appointmentId: selectedAppointment.id,
      diagnosis,
      medicines,
      notes,
      doctorId: user?.id,
      doctorName: user?.name
    });
    
    // Auto-complete appointment
    updateStatus(selectedAppointment.id, 'completed');
    
    setShowPrescriptionModal(false);
    resetForm();
  };

  const resetForm = () => {
    setDiagnosis('');
    setMedicines([{ name: '', dosage: '', duration: '' }]);
    setNotes('');
    setSelectedAppointment(null);
  };

  const pendingAppointments = appointments.filter(a => a.status === 'pending');
  const confirmedAppointments = appointments.filter(a => a.status === 'confirmed');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome, {user?.name}</h1>
          <p className="text-muted-foreground">You have {pendingAppointments.length} new appointment requests</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setActiveTab('doctor-settings')}
            className="p-3 bg-card border border-border rounded-2xl text-muted-foreground hover:bg-muted transition-all shadow-sm"
          >
            <Settings size={20} />
          </button>
          <button 
            onClick={() => { setTempAvailability(availability); setShowScheduleModal(true); }}
            className="bg-primary text-primary-foreground px-6 py-3 rounded-2xl font-medium flex items-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/10"
          >
            <Calendar size={20} />
            Manage Schedule
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card p-6 rounded-3xl border border-border/50 shadow-sm">
          <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4">
            <Users size={20} />
          </div>
          <p className="text-sm text-muted-foreground font-medium">Total Patients</p>
          <p className="text-2xl font-bold text-foreground">1,284</p>
        </div>
        <div className="bg-card p-6 rounded-3xl border border-border/50 shadow-sm">
          <div className="w-10 h-10 bg-accent text-accent-foreground rounded-xl flex items-center justify-center mb-4">
            <Clock size={20} />
          </div>
          <p className="text-sm text-muted-foreground font-medium">Pending</p>
          <p className="text-2xl font-bold text-foreground">{pendingAppointments.length}</p>
        </div>
        <div className="bg-card p-6 rounded-3xl border border-border/50 shadow-sm">
          <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4">
            <CheckCircle2 size={20} />
          </div>
          <p className="text-sm text-muted-foreground font-medium">Completed</p>
          <p className="text-2xl font-bold text-foreground">{appointments.filter(a => a.status === 'completed').length}</p>
        </div>
        <div className="bg-card p-6 rounded-3xl border border-border/50 shadow-sm">
          <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-4">
            <TrendingUp size={20} />
          </div>
          <p className="text-sm text-muted-foreground font-medium">Revenue</p>
          <p className="text-2xl font-bold text-foreground">$4,250</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Appointment Management */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-3xl border border-border/50 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border/50 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Appointment Requests</h2>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input type="text" placeholder="Search patients..." className="pl-9 pr-4 py-2 bg-muted border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
            <div className="divide-y divide-border/50">
              {pendingAppointments.length > 0 ? pendingAppointments.map((apt, i) => (
                <div key={i} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-muted transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-muted rounded-2xl flex items-center justify-center text-muted-foreground font-bold">
                      {apt.patientName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-foreground">{apt.patientName}</p>
                      <p className="text-sm text-muted-foreground">{format(new Date(apt.date), 'MMM dd')} at {apt.slot} • {apt.type}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => updateStatus(apt.id, 'cancelled')}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-all"
                    >
                      <XCircle size={20} />
                    </button>
                    <button 
                      onClick={() => updateStatus(apt.id, 'confirmed')}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-bold hover:bg-primary/90 transition-all shadow-md shadow-primary/10"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              )) : (
                <div className="p-12 text-center text-muted-foreground">
                  <ClipboardList size={48} className="mx-auto mb-4 opacity-20" />
                  <p>No pending requests</p>
                </div>
              )}
            </div>
          </div>

          {/* Confirmed Appointments */}
          <div className="bg-card rounded-3xl border border-border/50 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border/50">
              <h2 className="text-xl font-semibold text-foreground">Today&apos;s Schedule</h2>
            </div>
            <div className="divide-y divide-border/50">
              {confirmedAppointments.map((apt, i) => (
                <div key={i} className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-center w-16">
                      <p className="text-xs font-bold text-primary uppercase">{apt.slot}</p>
                    </div>
                    <div className="h-10 w-[1px] bg-border/50" />
                    <div>
                      <p className="font-bold text-foreground">{apt.patientName}</p>
                      <p className="text-xs text-muted-foreground">Regular Checkup</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setSelectedAppointment(apt); setShowPrescriptionModal(true); }}
                    className="flex items-center gap-2 text-primary text-sm font-bold hover:bg-primary/10 px-4 py-2 rounded-xl transition-all"
                  >
                    <Plus size={16} />
                    Prescribe
                  </button>
                </div>
              ))}
              {confirmedAppointments.length === 0 && (
                <div className="p-12 text-center text-muted-foreground">
                  <p>No appointments for today</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-card rounded-3xl border border-border/50 shadow-sm p-6">
            <h3 className="font-bold text-foreground mb-6 flex items-center gap-2">
              <Clock size={20} className="text-primary" />
              Availability
            </h3>
            <div className="space-y-4">
              {Object.entries(availability).map(([day, hours]) => (
                <div key={day} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">{day}</span>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-lg font-bold">{hours}</span>
                </div>
              ))}
            </div>
            <button 
              onClick={() => { setTempAvailability(availability); setShowScheduleModal(true); }}
              className="w-full mt-6 py-3 border border-border rounded-xl text-sm font-bold text-muted-foreground hover:bg-muted transition-all"
            >
              Edit Schedule
            </button>
          </div>

          <div className="bg-foreground text-card rounded-3xl p-6">
            <h3 className="font-bold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setActiveTab('doctor-appointments')}
                className="p-4 bg-card/10 rounded-2xl flex flex-col items-center gap-2 hover:bg-card/20 transition-all"
              >
                <Users size={20} />
                <span className="text-xs font-medium">Patients</span>
              </button>
              <button 
                onClick={() => setActiveTab('prescription-builder')}
                className="p-4 bg-card/10 rounded-2xl flex flex-col items-center gap-2 hover:bg-card/20 transition-all"
              >
                <FileText size={20} />
                <span className="text-xs font-medium">Reports</span>
              </button>
              <button 
                onClick={() => setActiveTab('doctor-settings')}
                className="p-4 bg-card/10 rounded-2xl flex flex-col items-center gap-2 hover:bg-card/20 transition-all"
              >
                <Settings size={20} />
                <span className="text-xs font-medium">Settings</span>
              </button>
              <button 
                onClick={() => setActiveTab('prescription-builder')}
                className="p-4 bg-card/10 rounded-2xl flex flex-col items-center gap-2 hover:bg-card/20 transition-all"
              >
                <Plus size={20} />
                <span className="text-xs font-medium">Add New</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Prescription Modal */}
      {showPrescriptionModal && (
        <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-border/50 flex items-center justify-between bg-primary text-primary-foreground">
              <div>
                <h2 className="text-xl font-bold">Create Prescription</h2>
                <p className="text-primary-foreground/80 text-sm">Patient: {selectedAppointment?.patientName}</p>
              </div>
              <button onClick={() => setShowPrescriptionModal(false)} className="p-2 hover:bg-primary/90 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div>
                <label className="block text-sm font-bold text-foreground mb-2">Diagnosis</label>
                <input 
                  type="text" 
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Seasonal Flu"
                  className="w-full p-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-foreground">Medicines</label>
                  <button 
                    onClick={() => setMedicines([...medicines, { name: '', dosage: '', duration: '' }])}
                    className="text-primary text-xs font-bold flex items-center gap-1"
                  >
                    <Plus size={14} /> ADD MEDICINE
                  </button>
                </div>
                {medicines.map((med, i) => (
                  <div key={i} className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-muted rounded-2xl border border-border/50 relative group">
                    <input 
                      type="text" 
                      placeholder="Medicine Name"
                      value={med.name}
                      onChange={(e) => {
                        const newMeds = [...medicines];
                        newMeds[i].name = e.target.value;
                        setMedicines(newMeds);
                      }}
                      className="p-2 bg-card border border-border rounded-lg text-sm"
                    />
                    <input 
                      type="text" 
                      placeholder="Dosage (e.g. 1-0-1)"
                      value={med.dosage}
                      onChange={(e) => {
                        const newMeds = [...medicines];
                        newMeds[i].dosage = e.target.value;
                        setMedicines(newMeds);
                      }}
                      className="p-2 bg-card border border-border rounded-lg text-sm"
                    />
                    <input 
                      type="text" 
                      placeholder="Duration (e.g. 5 days)"
                      value={med.duration}
                      onChange={(e) => {
                        const newMeds = [...medicines];
                        newMeds[i].duration = e.target.value;
                        setMedicines(newMeds);
                      }}
                      className="p-2 bg-card border border-border rounded-lg text-sm"
                    />
                    {medicines.length > 1 && (
                      <button 
                        onClick={() => setMedicines(medicines.filter((_, idx) => idx !== i))}
                        className="absolute -right-2 -top-2 w-6 h-6 bg-destructive/10 text-destructive rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-bold text-foreground mb-2">Additional Notes</label>
                <textarea 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Instructions, diet, etc."
                  rows={3}
                  className="w-full p-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none resize-none"
                />
              </div>
            </div>

            <div className="p-6 border-t border-border/50 bg-muted">
              <button 
                onClick={handleCreatePrescription}
                className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/10"
              >
                Issue Prescription
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-border/50 flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">Manage Schedule</h2>
              <button onClick={() => setShowScheduleModal(false)} className="p-2 hover:bg-muted rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {Object.entries(tempAvailability).map(([day, hours]) => (
                <div key={day} className="space-y-2">
                  <label className="text-sm font-bold text-foreground">{day}</label>
                  <input 
                    type="text" 
                    value={hours}
                    onChange={(e) => setTempAvailability({ ...tempAvailability, [day]: e.target.value })}
                    placeholder="e.g. 09:00 - 17:00"
                    className="w-full p-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
              ))}
              <button 
                onClick={handleUpdateSchedule}
                className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-2xl hover:bg-primary/90 transition-all shadow-lg shadow-primary/10 mt-4"
              >
                Save Changes
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function TrendingUp({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>;
}

function X({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
}
