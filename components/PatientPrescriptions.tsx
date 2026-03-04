'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  FileText, 
  Search, 
  Filter, 
  Pill,
  Calendar,
  User,
  Download,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';

export default function PatientPrescriptions() {
  const { user, prescriptions } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const myPrescriptions = prescriptions.filter(p => p.patientId === user?.id);

  const filteredPrescriptions = myPrescriptions.filter(rx => {
    const matchesSearch = rx.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          rx.doctorName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || rx.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">My Prescriptions</h1>
          <p className="text-muted-foreground mt-1">View and manage your medical prescriptions</p>
        </div>
      </div>

      <div className="bg-card p-4 rounded-3xl shadow-sm border border-border/50 flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <input 
            type="text" 
            placeholder="Search by diagnosis or doctor..." 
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
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredPrescriptions.length > 0 ? filteredPrescriptions.map((rx, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            key={rx.id} 
            className="bg-card rounded-3xl border border-border/50 shadow-sm hover:shadow-md transition-all overflow-hidden"
          >
            <div 
              className="p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6"
              onClick={() => toggleExpand(rx.id)}
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center flex-shrink-0">
                  <FileText size={28} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">{rx.diagnosis}</h3>
                  <div className="flex items-center gap-2 text-muted-foreground mt-1">
                    <User size={16} />
                    <span className="font-medium">{rx.doctorName || 'Dr. Sarah Smith'}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between md:justify-end gap-6 md:gap-12 w-full md:w-auto">
                <div className="flex items-center gap-2 text-foreground/80">
                  <Calendar size={16} className="text-muted-foreground" />
                  <span className="font-medium">{format(new Date(rx.date), 'MMMM dd, yyyy')}</span>
                </div>

                <div className="flex items-center gap-4">
                  <span className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 ${
                    rx.status === 'active' ? 'bg-primary/10 text-primary' : 
                    'bg-muted text-muted-foreground'
                  }`}>
                    {rx.status.toUpperCase()}
                  </span>
                  <button className="p-2 text-muted-foreground hover:bg-muted rounded-xl transition-colors">
                    {expandedId === rx.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </button>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {expandedId === rx.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-border/50 bg-muted/50"
                >
                  <div className="p-6 space-y-6">
                    <div>
                      <h4 className="text-sm font-bold text-foreground mb-4 uppercase tracking-wider">Medications</h4>
                      <div className="grid gap-3">
                        {rx.medications.map((med: any, idx: number) => (
                          <div key={idx} className="bg-card p-4 rounded-2xl border border-border/50 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
                                <Pill size={20} />
                              </div>
                              <div>
                                <p className="font-bold text-foreground">{med.name}</p>
                                <p className="text-sm text-muted-foreground">{med.dosage} • {med.frequency}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold text-foreground/80">{med.duration}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {rx.notes && (
                      <div>
                        <h4 className="text-sm font-bold text-foreground mb-2 uppercase tracking-wider">Doctor&apos;s Notes</h4>
                        <div className="bg-accent text-accent-foreground p-4 rounded-2xl text-sm leading-relaxed border border-accent/50">
                          {rx.notes}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end pt-4 border-t border-border/50">
                      <button className="flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 hover:bg-primary/10 px-4 py-2 rounded-xl transition-colors">
                        <Download size={16} />
                        Download PDF
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )) : (
          <div className="bg-card p-12 rounded-3xl border border-border/50 text-center">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText size={32} className="text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No prescriptions found</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              {searchTerm || filterStatus !== 'all' 
                ? "Try adjusting your search or filters to find what you're looking for."
                : "You don't have any prescriptions yet."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
