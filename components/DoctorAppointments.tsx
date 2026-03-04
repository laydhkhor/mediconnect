'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { getSocket } from '@/lib/socket';
import { 
  Calendar, 
  Clock, 
  Search, 
  Filter, 
  Edit2, 
  CheckCircle2, 
  XCircle, 
  MoreVertical,
  ChevronRight,
  User,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

export default function DoctorAppointments() {
  const { appointments } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingAppointment, setEditingAppointment] = useState<any>(null);
  const [newDate, setNewDate] = useState('');
  const [newSlot, setNewSlot] = useState('');

  const slots = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = apt.patientName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || apt.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleUpdateSchedule = () => {
    if (!editingAppointment || !newDate || !newSlot) return;
    const socket = getSocket();
    socket.emit('update-appointment-schedule', {
      id: editingAppointment.id,
      date: newDate,
      slot: newSlot
    });
    setEditingAppointment(null);
  };

  const updateStatus = (id: string, status: string) => {
    const socket = getSocket();
    socket.emit('update-appointment-status', { id, status });
  };

  return (
    <div className="min-h-full bg-muted/30 p-4 md:p-8 lg:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-foreground tracking-tight">Manage Appointments</h1>
            <p className="text-muted-foreground">View, update, and schedule patient consultations.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input 
                type="text" 
                placeholder="Search patients..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-3 bg-card border border-border rounded-2xl text-sm focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none w-64 transition-all"
              />
            </div>
            <div className="relative">
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="appearance-none pl-4 pr-10 py-3 bg-card border border-border rounded-2xl text-sm focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={16} />
            </div>
          </div>
        </div>

        {/* Appointments List */}
        <div className="bg-card rounded-[2.5rem] border border-border shadow-xl shadow-foreground/5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b border-border/50">
                  <th className="px-8 py-5 text-xs font-black text-muted-foreground uppercase tracking-widest">Patient</th>
                  <th className="px-8 py-5 text-xs font-black text-muted-foreground uppercase tracking-widest">Date & Time</th>
                  <th className="px-8 py-5 text-xs font-black text-muted-foreground uppercase tracking-widest">Type</th>
                  <th className="px-8 py-5 text-xs font-black text-muted-foreground uppercase tracking-widest">Status</th>
                  <th className="px-8 py-5 text-xs font-black text-muted-foreground uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filteredAppointments.length > 0 ? filteredAppointments.map((apt, i) => (
                  <tr key={apt.id} className="group hover:bg-muted/50 transition-colors">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-muted rounded-2xl flex items-center justify-center text-muted-foreground font-black text-lg">
                          {apt.patientName.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-foreground">{apt.patientName}</p>
                          <p className="text-xs text-muted-foreground">ID: #{apt.patientId.slice(-4)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-bold text-foreground/80">
                          <Calendar size={14} className="text-primary" />
                          {format(new Date(apt.date), 'MMM dd, yyyy')}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock size={14} />
                          {apt.slot}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="px-3 py-1 bg-muted text-muted-foreground rounded-lg text-xs font-bold uppercase tracking-wider">
                        {apt.type}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest ${
                        apt.status === 'confirmed' ? 'bg-primary/10 text-primary' :
                        apt.status === 'pending' ? 'bg-accent text-accent-foreground' :
                        apt.status === 'completed' ? 'bg-primary/10 text-primary' :
                        'bg-destructive/10 text-destructive'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${
                          apt.status === 'confirmed' ? 'bg-primary' :
                          apt.status === 'pending' ? 'bg-accent-foreground' :
                          apt.status === 'completed' ? 'bg-primary' :
                          'bg-destructive'
                        }`} />
                        {apt.status}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {apt.status === 'pending' && (
                          <button 
                            onClick={() => updateStatus(apt.id, 'confirmed')}
                            className="p-2 bg-primary/10 text-primary rounded-xl hover:bg-primary hover:text-primary-foreground transition-all"
                            title="Approve"
                          >
                            <CheckCircle2 size={18} />
                          </button>
                        )}
                        <button 
                          onClick={() => {
                            setEditingAppointment(apt);
                            setNewDate(apt.date);
                            setNewSlot(apt.slot);
                          }}
                          className="p-2 bg-muted text-muted-foreground rounded-xl hover:bg-foreground hover:text-card transition-all"
                          title="Reschedule"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => updateStatus(apt.id, 'cancelled')}
                          className="p-2 bg-destructive/10 text-destructive rounded-xl hover:bg-destructive hover:text-destructive-foreground transition-all"
                          title="Cancel"
                        >
                          <XCircle size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center justify-center space-y-4 opacity-20">
                        <Calendar size={64} className="text-muted-foreground" />
                        <p className="text-xl font-black text-foreground">No appointments found</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Reschedule Modal */}
      <AnimatePresence>
        {editingAppointment && (
          <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-card w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-border/50 flex items-center justify-between bg-foreground text-card">
                <div>
                  <h2 className="text-2xl font-black">Reschedule</h2>
                  <p className="text-card/60 text-sm">Patient: {editingAppointment.patientName}</p>
                </div>
                <button onClick={() => setEditingAppointment(null)} className="p-2 hover:bg-card/10 rounded-2xl transition-colors">
                  <X size={24} />
                </button>
              </div>
              <div className="p-8 space-y-8">
                <div className="space-y-4">
                  <label className="text-sm font-black text-foreground uppercase tracking-widest">Select New Date</label>
                  <input 
                    type="date" 
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    min={format(new Date(), 'yyyy-MM-dd')}
                    className="w-full p-5 bg-muted border border-border rounded-3xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none text-lg font-bold text-foreground"
                  />
                </div>
                <div className="space-y-4">
                  <label className="text-sm font-black text-foreground uppercase tracking-widest">Select New Slot</label>
                  <div className="grid grid-cols-3 gap-3">
                    {slots.map(slot => (
                      <button 
                        key={slot}
                        onClick={() => setNewSlot(slot)}
                        className={`py-4 rounded-2xl text-sm font-black transition-all border-2 ${
                          newSlot === slot 
                            ? 'bg-primary border-primary text-primary-foreground shadow-xl shadow-primary/10' 
                            : 'bg-card border-border text-muted-foreground hover:border-primary/20 hover:text-primary'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
                <button 
                  onClick={handleUpdateSchedule}
                  className="w-full bg-foreground text-card py-5 rounded-3xl font-black text-lg hover:bg-primary hover:text-primary-foreground transition-all shadow-xl shadow-foreground/10"
                >
                  Update Schedule
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
