'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { getSocket } from '@/lib/socket';
import { 
  Calendar, 
  Clock, 
  Search, 
  Filter, 
  Plus,
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  ChevronRight,
  User,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

export default function PatientAppointments() {
  const { user, appointments, availability } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showBooking, setShowBooking] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot] = useState('');

  const slots = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];

  const myAppointments = appointments.filter(a => a.patientId === user?.id);

  const filteredAppointments = myAppointments.filter(apt => {
    const matchesSearch = apt.doctorName?.toLowerCase().includes(searchTerm.toLowerCase()) || apt.type?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || apt.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleBook = () => {
    if (!selectedDate || !selectedSlot) return;
    
    const socket = getSocket();
    socket.emit('book-appointment', {
      patientId: user?.id,
      patientName: user?.name,
      doctorId: 'dr-smith', // Default doctor for demo
      doctorName: 'Dr. Sarah Smith',
      date: selectedDate,
      slot: selectedSlot,
      type: 'General Checkup',
      status: 'pending'
    });
    
    setShowBooking(false);
    setSelectedSlot('');
  };

  const cancelAppointment = (id: string) => {
    const socket = getSocket();
    socket.emit('update-appointment-status', { id, status: 'cancelled' });
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">My Appointments</h1>
          <p className="text-muted-foreground mt-1">Manage your upcoming and past appointments</p>
        </div>
        <button 
          onClick={() => setShowBooking(true)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-primary/10 flex items-center gap-2"
        >
          <Plus size={20} />
          Book Appointment
        </button>
      </div>

      <div className="bg-card p-4 rounded-3xl shadow-sm border border-border/50 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <input 
            type="text" 
            placeholder="Search by doctor or type..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-muted border-none rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
          />
        </div>
        <div className="flex items-center gap-2 min-w-[200px]">
          <Filter className="text-muted-foreground" size={20} />
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="flex-1 bg-muted border-none rounded-2xl py-3 px-4 focus:ring-2 focus:ring-primary outline-none font-medium text-foreground cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredAppointments.length > 0 ? filteredAppointments.map((apt, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            key={i} 
            className="bg-card p-6 rounded-3xl border border-border/50 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Calendar size={28} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{apt.type}</h3>
                  <div className="flex items-center gap-2 text-muted-foreground mt-1">
                    <User size={16} />
                    <span className="font-medium">{apt.doctorName || 'Dr. Sarah Smith'}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col md:flex-row items-start md:items-center gap-6 md:gap-12">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-foreground/80">
                    <Calendar size={16} className="text-muted-foreground" />
                    <span className="font-medium">{format(new Date(apt.date), 'MMMM dd, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-foreground/80">
                    <Clock size={16} className="text-muted-foreground" />
                    <span className="font-medium">{apt.slot}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                  <span className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 ${
                    apt.status === 'confirmed' ? 'bg-primary/10 text-primary' : 
                    apt.status === 'pending' ? 'bg-accent text-accent-foreground' : 
                    apt.status === 'completed' ? 'bg-primary/10 text-primary' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    {apt.status === 'confirmed' && <CheckCircle2 size={16} />}
                    {apt.status === 'pending' && <AlertCircle size={16} />}
                    {apt.status === 'cancelled' && <XCircle size={16} />}
                    {apt.status.toUpperCase()}
                  </span>

                  {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                    <button 
                      onClick={() => cancelAppointment(apt.id)}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors"
                      title="Cancel Appointment"
                    >
                      <XCircle size={20} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )) : (
          <div className="bg-card p-12 rounded-3xl border border-border/50 text-center">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar size={32} className="text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No appointments found</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              {searchTerm || filterStatus !== 'all' 
                ? "Try adjusting your search or filters to find what you're looking for."
                : "You don't have any appointments scheduled yet."}
            </p>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {showBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowBooking(false)}
              className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-card rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-border/50 flex items-center justify-between bg-muted/50">
                <div>
                  <h2 className="text-xl font-black text-foreground">Book Appointment</h2>
                  <p className="text-sm text-muted-foreground mt-1">Schedule a visit with Dr. Sarah Smith</p>
                </div>
                <button 
                  onClick={() => setShowBooking(false)}
                  className="p-2 text-muted-foreground hover:bg-card rounded-xl transition-colors shadow-sm"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-foreground mb-2">Select Date</label>
                  <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={format(new Date(), 'yyyy-MM-dd')}
                    className="w-full bg-muted border-none rounded-2xl px-4 py-3 focus:ring-2 focus:ring-primary outline-none font-medium text-foreground"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-foreground mb-3">Available Time Slots</label>
                  <div className="grid grid-cols-3 gap-3">
                    {slots.map((slot) => {
                      const isBooked = !availability[selectedDate]?.includes(slot) && availability[selectedDate] !== undefined;
                      return (
                        <button
                          key={slot}
                          disabled={isBooked}
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-3 rounded-2xl text-sm font-bold transition-all ${
                            isBooked 
                              ? 'bg-muted text-muted-foreground/30 cursor-not-allowed'
                              : selectedSlot === slot 
                                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/10 scale-105' 
                                : 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button 
                  onClick={handleBook}
                  disabled={!selectedDate || !selectedSlot}
                  className="w-full bg-foreground hover:bg-foreground/90 disabled:bg-muted disabled:text-muted-foreground/50 text-card py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
                >
                  Confirm Booking
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
