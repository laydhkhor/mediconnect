'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { getSocket } from '@/lib/socket';
import { 
  Calendar, 
  Clock, 
  FileText, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight,
  Stethoscope,
  TrendingUp,
  User,
  Bot,
  Settings,
  Activity,
  Heart,
  ShieldAlert
} from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

export default function PatientDashboard() {
  const { user, appointments, setAppointments, prescriptions, setPrescriptions, addNotification, availability, setAvailability, setActiveTab } = useAppStore();
  const [showBooking, setShowBooking] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot] = useState('');

  const slots = ["09:00", "10:00", "11:00", "14:00", "15:00"];

  useEffect(() => {
    const socket = getSocket();
    socket.emit('join-room', 'patient-room');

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

  const handleBook = () => {
    if (!selectedSlot) return;
    const socket = getSocket();
    socket.emit('book-appointment', {
      patientId: user?.id,
      patientName: user?.name,
      date: selectedDate,
      slot: selectedSlot,
      type: 'Consultation'
    });
    setShowBooking(false);
    setSelectedSlot('');
  };

  const myAppointments = appointments.filter(a => a.patientId === user?.id);
  const myPrescriptions = prescriptions.filter(p => p.patientId === user?.id);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 font-ui">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline font-bold text-foreground">Hello, {user?.name}</h1>
          <p className="text-muted-foreground">Your health overview for today</p>
        </div>
        <button 
          onClick={() => setShowBooking(true)}
          className="bg-primary text-primary-foreground px-6 py-3 rounded-md font-medium flex items-center gap-2 hover:bg-primary/90 transition-all shadow-sm"
        >
          <Plus size={20} />
          Book Appointment
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-md flex items-center justify-center">
            <Calendar size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Upcoming</p>
            <p className="text-2xl font-bold text-foreground">{myAppointments.filter(a => a.status === 'confirmed').length}</p>
          </div>
        </div>
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-secondary text-secondary-foreground rounded-md flex items-center justify-center">
            <FileText size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Prescriptions</p>
            <p className="text-2xl font-bold text-foreground">{myPrescriptions.length}</p>
          </div>
        </div>
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-accent/10 text-accent-foreground rounded-md flex items-center justify-center">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium">Health Score</p>
            <p className="text-2xl font-bold text-foreground">A+</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Appointments */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="text-xl font-headline font-semibold text-foreground">Recent Appointments</h2>
              <button 
                onClick={() => setActiveTab('appointments')}
                className="text-primary text-sm font-medium hover:underline"
              >
                View All
              </button>
            </div>
            <div className="divide-y divide-border">
              {myAppointments.length > 0 ? myAppointments.map((apt, i) => (
                <div key={i} className="p-6 flex items-center justify-between hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-secondary rounded-md flex items-center justify-center text-secondary-foreground">
                      <Clock size={20} />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{apt.type}</p>
                      <p className="text-sm text-muted-foreground">{format(new Date(apt.date), 'MMM dd, yyyy')} at {apt.slot}</p>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    apt.status === 'confirmed' ? 'bg-primary/10 text-primary' : 
                    apt.status === 'pending' ? 'bg-accent/10 text-accent-foreground' : 'bg-muted text-muted-foreground'
                  }`}>
                    {apt.status.toUpperCase()}
                  </div>
                </div>
              )) : (
                <div className="p-12 text-center text-muted-foreground">
                  <Calendar size={48} className="mx-auto mb-4 opacity-20" />
                  <p>No appointments scheduled</p>
                </div>
              )}
            </div>
          </div>

          {/* Prescriptions */}
          <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border/50 flex items-center justify-between">
              <h2 className="text-xl font-headline font-semibold text-foreground">Latest Prescriptions</h2>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {myPrescriptions.map((p, i) => (
                <div 
                  key={i} 
                  onClick={() => setActiveTab('prescriptions')}
                  className="p-4 bg-muted/30 rounded-md border border-border hover:border-primary/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-8 h-8 bg-card rounded-md flex items-center justify-center text-primary shadow-sm">
                      <FileText size={16} />
                    </div>
                    <span className="text-xs text-muted-foreground">{format(new Date(p.date), 'MMM dd')}</span>
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">{p.diagnosis || 'General Checkup'}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{p.notes}</p>
                  <div className="flex items-center text-primary text-xs font-bold group-hover:translate-x-1 transition-transform">
                    VIEW DETAILS <ChevronRight size={14} />
                  </div>
                </div>
              ))}
              {myPrescriptions.length === 0 && (
                <div className="col-span-full py-8 text-center text-muted-foreground">
                  <p>No prescriptions found</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Doctor Info */}
        <div className="space-y-6">
          <div className="bg-primary text-primary-foreground rounded-lg p-6 shadow-md relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-primary-foreground/20 rounded-md backdrop-blur-md flex items-center justify-center">
                  <Stethoscope size={32} />
                </div>
                <div>
                  <h3 className="text-lg font-headline font-bold">Dr. Sarah Mitchell</h3>
                  <p className="text-primary-foreground/80 text-sm">General Physician</p>
                </div>
              </div>
              <div className="space-y-3 mb-6">
                <div className="flex flex-col gap-2 text-sm text-primary-foreground/90">
                  <div className="flex items-center gap-3">
                    <Clock size={16} />
                    <span className="font-bold">Availability:</span>
                  </div>
                  <div className="pl-7 space-y-1">
                    {Object.entries(availability).map(([day, hours]) => (
                      <div key={day} className="flex justify-between text-xs opacity-80">
                        <span>{day}</span>
                        <span>{hours}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-sm text-primary-foreground/90">
                  <CheckCircle2 size={16} />
                  <span>12+ Years Experience</span>
                </div>
              </div>
              <button className="w-full bg-primary-foreground text-primary font-bold py-3 rounded-md hover:bg-primary-foreground/90 transition-colors">
                View Profile
              </button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary-foreground/10 rounded-full blur-3xl animate-blob" />
          </div>

          <div className="bg-foreground text-card rounded-3xl p-6">
            <h3 className="font-bold mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => setShowBooking(true)}
                className="p-4 bg-card/10 rounded-2xl flex flex-col items-center gap-2 hover:bg-card/20 transition-all"
              >
                <Calendar size={20} />
                <span className="text-xs font-medium">Book New</span>
              </button>
              <button 
                onClick={() => setActiveTab('prescriptions')}
                className="p-4 bg-card/10 rounded-2xl flex flex-col items-center gap-2 hover:bg-card/20 transition-all"
              >
                <FileText size={20} />
                <span className="text-xs font-medium">Prescriptions</span>
              </button>
              <button 
                onClick={() => setActiveTab('ai-assistant')}
                className="p-4 bg-card/10 rounded-2xl flex flex-col items-center gap-2 hover:bg-card/20 transition-all"
              >
                <Bot size={20} />
                <span className="text-xs font-medium">AI Help</span>
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className="p-4 bg-card/10 rounded-2xl flex flex-col items-center gap-2 hover:bg-card/20 transition-all"
              >
                <Settings size={20} />
                <span className="text-xs font-medium">Settings</span>
              </button>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border shadow-sm p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <ShieldAlert size={18} className="text-primary" />
              Medical Profile
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-border/50">
                <span className="text-sm text-muted-foreground">Blood Group</span>
                <span className="text-sm font-bold text-foreground">{user?.bloodGroup || 'Not set'}</span>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Allergies</span>
                <p className="text-sm text-foreground">{user?.allergies || 'None reported'}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Chronic Conditions</span>
                <p className="text-sm text-foreground">{user?.chronicConditions || 'None reported'}</p>
              </div>
              {user?.emergencyName && (
                <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/10">
                  <p className="text-xs font-bold text-primary uppercase tracking-widest flex items-center gap-2 mb-2">
                    <Heart size={12} /> Emergency Contact
                  </p>
                  <p className="text-sm font-bold text-foreground">{user.emergencyName}</p>
                  <p className="text-xs text-muted-foreground">{user.emergencyRelation} • {user.emergencyPhone}</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border shadow-sm p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <AlertCircle size={18} className="text-accent-foreground" />
              Health Tips
            </h3>
            <div className="space-y-4">
              <div className="p-3 bg-muted/50 rounded-md text-sm text-muted-foreground">
                Stay hydrated! Aim for at least 8 glasses of water today.
              </div>
              <div className="p-3 bg-muted/50 rounded-md text-sm text-muted-foreground">
                A 15-minute walk after lunch can improve digestion.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBooking && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card w-full max-w-md rounded-lg shadow-lg border border-border overflow-hidden"
          >
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h2 className="text-xl font-headline font-bold text-foreground">Book Appointment</h2>
              <button onClick={() => setShowBooking(false)} className="p-2 hover:bg-muted rounded-md transition-colors text-muted-foreground">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Select Date</label>
                <input 
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  className="w-full p-3 bg-input/50 border border-input rounded-md focus:ring-2 focus:ring-ring outline-none text-foreground"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Available Slots</label>
                <div className="grid grid-cols-3 gap-2">
                  {slots.map(slot => (
                    <button 
                      key={slot}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2 rounded-md text-sm font-medium transition-all ${
                        selectedSlot === slot 
                          ? 'bg-primary text-primary-foreground shadow-sm' 
                          : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
              <button 
                onClick={handleBook}
                disabled={!selectedSlot}
                className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-md hover:bg-primary/90 transition-all disabled:opacity-50 shadow-sm"
              >
                Confirm Booking
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function X({ size }: { size: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
}
