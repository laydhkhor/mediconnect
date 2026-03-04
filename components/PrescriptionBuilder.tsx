'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { getSocket } from '@/lib/socket';
import { getMedicalSuggestion } from '@/lib/gemini';
import { 
  Sparkles, 
  Loader2, 
  Plus, 
  Trash2, 
  Send, 
  CheckCircle2, 
  AlertTriangle,
  FileText,
  User,
  Pill,
  X,
  Search,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';

export default function PrescriptionBuilder() {
  const { user, appointments } = useAppStore();
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', duration: '' }]);
  const [notes, setNotes] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Search Bar States
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchBox, setShowSearchBox] = useState(true);

  const confirmedPatients = Array.from(new Set(appointments.filter(a => a.status === 'confirmed' || a.status === 'completed').map(a => JSON.stringify({ id: a.patientId, name: a.patientName })))).map(s => JSON.parse(s));

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const result = await getMedicalSuggestion(searchQuery);
      setSearchResult(result || '');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSendPrescription = () => {
    if (!selectedPatient || medicines.some(m => !m.name)) return;
    setIsSending(true);
    const socket = getSocket();
    socket.emit('create-prescription', {
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      medicines,
      notes,
      doctorId: user?.id,
      doctorName: user?.name,
      date: new Date().toISOString()
    });
    
    setTimeout(() => {
      setIsSending(false);
      setShowSuccess(true);
      setShowPreview(false);
      resetForm();
    }, 1000);
  };

  const resetForm = () => {
    setSelectedPatient(null);
    setMedicines([{ name: '', dosage: '', duration: '' }]);
    setNotes('');
  };

  return (
    <div className="min-h-full bg-muted/30 p-4 md:p-8 lg:p-12">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold tracking-wider uppercase">
              <Sparkles size={14} />
              AI Driven
            </div>
            <h1 className="text-4xl font-black text-foreground tracking-tight">Prescription Builder</h1>
            <p className="text-muted-foreground max-w-xl">
              Create and send advanced digital prescriptions with AI-powered suggestions for medications and advice.
            </p>
          </div>
        </div>

        {/* AI Search Bar */}
        <div className="bg-card rounded-[2.5rem] border border-border shadow-xl shadow-foreground/5 overflow-hidden">
          <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <label className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                <Search size={16} className="text-primary" />
                AI Medical Assistant
              </label>
              <button 
                onClick={() => setShowSearchBox(!showSearchBox)}
                className="p-2 hover:bg-muted rounded-full transition-colors"
              >
                {showSearchBox ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
            </div>

            <AnimatePresence>
              {showSearchBox && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-6 overflow-hidden"
                >
                  <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="relative flex-1">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search for medicines, diseases, or medical advice..."
                        className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-medium text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                    <button 
                      type="submit"
                      disabled={isSearching || !searchQuery.trim()}
                      className="bg-primary text-primary-foreground px-8 py-4 rounded-2xl font-black hover:bg-primary/90 transition-all disabled:opacity-50 shadow-lg shadow-primary/10 flex items-center gap-2"
                    >
                      {isSearching ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                      Search
                    </button>
                  </form>

                  {searchResult && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-6 bg-muted/50 rounded-3xl border border-border relative"
                    >
                      <button 
                        onClick={() => setSearchResult('')}
                        className="absolute top-4 right-4 p-1 hover:bg-muted rounded-full text-muted-foreground"
                      >
                        <X size={16} />
                      </button>
                      <div className="prose prose-sm max-w-none text-foreground markdown-body">
                        <ReactMarkdown>{searchResult}</ReactMarkdown>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Builder Form */}
        <div className="bg-card rounded-[2.5rem] border border-border shadow-xl shadow-foreground/5 p-8 md:p-12 space-y-12">
          <AnimatePresence mode="wait">
            {!showPreview ? (
              <motion.div 
                key="form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-12 max-w-4xl mx-auto"
              >
                {/* Step 1: Patient Selection */}
                <div className="space-y-4">
                  <label className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                    <User size={16} className="text-primary" />
                    1. Select Patient
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {confirmedPatients.map(p => (
                      <button 
                        key={p.id}
                        onClick={() => setSelectedPatient(p)}
                        className={`p-4 rounded-2xl text-left border-2 transition-all flex items-center gap-3 ${
                          selectedPatient?.id === p.id 
                            ? 'bg-primary/5 border-primary shadow-lg shadow-primary/10' 
                            : 'bg-muted/30 border-border hover:border-primary/20'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black flex-shrink-0 ${
                          selectedPatient?.id === p.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                        }`}>
                          {p.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className={`font-bold truncate ${selectedPatient?.id === p.id ? 'text-primary' : 'text-foreground'}`}>{p.name}</p>
                          <p className="text-[10px] text-muted-foreground">ID: #{p.id.slice(-4)}</p>
                        </div>
                      </button>
                    ))}
                    {confirmedPatients.length === 0 && (
                      <div className="col-span-full p-4 bg-muted rounded-2xl border border-border text-center text-muted-foreground text-sm">
                        No confirmed patients found.
                      </div>
                    )}
                  </div>
                </div>

                {/* Step 2: Medications */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                      <Pill size={16} className="text-primary" />
                      2. Medications
                    </label>
                    <button 
                      onClick={() => setMedicines([...medicines, { name: '', dosage: '', duration: '' }])}
                      className="text-primary text-xs font-black flex items-center gap-1 hover:underline"
                    >
                      <Plus size={14} /> ADD MEDICINE
                    </button>
                  </div>

                  <div className="space-y-4">
                    {medicines.map((med, i) => (
                      <motion.div 
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        key={i} 
                        className="grid grid-cols-1 md:grid-cols-12 gap-3 p-6 bg-muted rounded-[2rem] border border-border relative group"
                      >
                        <div className="md:col-span-5">
                          <input 
                            type="text" 
                            placeholder="Medicine Name"
                            value={med.name}
                            onChange={(e) => {
                              const newMeds = [...medicines];
                              newMeds[i].name = e.target.value;
                              setMedicines(newMeds);
                            }}
                            className="w-full p-3 bg-card border border-border rounded-xl text-sm font-bold text-foreground placeholder:text-muted-foreground"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <input 
                            type="text" 
                            placeholder="Dosage"
                            value={med.dosage}
                            onChange={(e) => {
                              const newMeds = [...medicines];
                              newMeds[i].dosage = e.target.value;
                              setMedicines(newMeds);
                            }}
                            className="w-full p-3 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <input 
                            type="text" 
                            placeholder="Duration"
                            value={med.duration}
                            onChange={(e) => {
                              const newMeds = [...medicines];
                              newMeds[i].duration = e.target.value;
                              setMedicines(newMeds);
                            }}
                            className="w-full p-3 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground"
                          />
                        </div>
                        <div className="md:col-span-1 flex items-center justify-center">
                          {medicines.length > 1 && (
                            <button 
                              onClick={() => setMedicines(medicines.filter((_, idx) => idx !== i))}
                              className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Step 3: Clinical Notes & Advice */}
                <div className="space-y-4">
                  <label className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                    <FileText size={16} className="text-primary" />
                    3. Clinical Notes & Advice
                  </label>
                  <textarea 
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Additional instructions, dietary advice, follow-up schedule..."
                    className="w-full p-5 bg-muted border border-border rounded-3xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none resize-none h-40 text-sm text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                {/* Footer Actions */}
                <div className="pt-10 border-t border-border flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="flex items-center gap-3 text-amber-600 bg-amber-50 px-4 py-2 rounded-xl">
                    <AlertTriangle size={18} />
                    <span className="text-xs font-bold uppercase tracking-widest">Verify AI Suggestions</span>
                  </div>
                  <div className="flex gap-4 w-full md:w-auto">
                    <button 
                      onClick={resetForm}
                      className="flex-1 md:flex-none px-8 py-5 rounded-3xl font-black text-lg border-2 border-border text-muted-foreground hover:bg-muted transition-all"
                    >
                      Reset
                    </button>
                    <button 
                      onClick={() => setShowPreview(true)}
                      disabled={!selectedPatient || medicines.some(m => !m.name)}
                      className="flex-1 md:flex-none bg-foreground text-card px-12 py-5 rounded-3xl font-black text-lg hover:bg-foreground/90 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl shadow-foreground/10"
                    >
                      <FileText size={24} />
                      Preview
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="preview"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12 max-w-3xl mx-auto"
              >
                <div className="bg-muted/30 border-2 border-dashed border-border rounded-[3rem] p-8 md:p-12 space-y-10 relative overflow-hidden">
                  {/* Watermark/Background Decoration */}
                  <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                    <FileText size={300} />
                  </div>

                  {/* Prescription Header */}
                  <div className="flex flex-col md:flex-row justify-between items-start gap-6 pb-8 border-b border-border/50">
                    <div className="space-y-1">
                      <h3 className="text-2xl font-black text-foreground">Dr. {user?.name}</h3>
                      <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">Medical Practitioner</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground">{format(new Date(), 'MMMM dd, yyyy')}</p>
                      <p className="text-xs text-muted-foreground uppercase tracking-tighter font-black">Prescription Date</p>
                    </div>
                  </div>

                  {/* Patient Info */}
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Patient Information</p>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center font-black text-xl">
                        {selectedPatient?.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xl font-black text-foreground">{selectedPatient?.name}</p>
                        <p className="text-xs text-muted-foreground font-medium">Patient ID: #{selectedPatient?.id.slice(-8)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Medications List */}
                  <div className="space-y-6">
                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Prescribed Medications</p>
                    <div className="space-y-4">
                      {medicines.map((med, i) => (
                        <div key={i} className="flex items-start justify-between gap-4 p-4 bg-card rounded-2xl border border-border/50">
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                              <Pill size={16} />
                            </div>
                            <div>
                              <p className="font-black text-foreground">{med.name}</p>
                              <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">{med.dosage}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-black text-primary">{med.duration}</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold">Duration</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Advice Section */}
                  {notes && (
                    <div className="space-y-4">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Clinical Notes & Advice</p>
                      <div className="p-6 bg-card rounded-3xl border border-border/50 text-sm leading-relaxed text-foreground/80 italic">
                        &quot;{notes}&quot;
                      </div>
                    </div>
                  )}

                  {/* Footer Disclaimer */}
                  <div className="pt-8 border-t border-border/50 text-center">
                    <p className="text-[10px] text-muted-foreground font-medium max-w-md mx-auto leading-relaxed">
                      This is a digitally generated prescription. Please verify all medications and dosages with your pharmacist or physician before use.
                    </p>
                  </div>
                </div>

                {/* Preview Actions */}
                <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                  <button 
                    onClick={() => setShowPreview(false)}
                    className="w-full md:w-auto px-10 py-5 rounded-3xl font-black text-lg border-2 border-border text-muted-foreground hover:bg-muted transition-all"
                  >
                    Back to Edit
                  </button>
                  <button 
                    onClick={handleSendPrescription}
                    disabled={isSending}
                    className="w-full md:w-auto bg-primary text-primary-foreground px-16 py-5 rounded-3xl font-black text-lg hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-xl shadow-primary/10"
                  >
                    {isSending ? (
                      <>
                        <Loader2 className="animate-spin" size={24} />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={24} />
                        Confirm & Send
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccess && (
          <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-card w-full max-w-sm rounded-[3rem] shadow-2xl p-10 text-center space-y-6"
            >
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 size={40} />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black text-foreground">Sent Successfully!</h2>
                <p className="text-muted-foreground">The prescription has been sent to the patient and added to their records.</p>
              </div>
              <button 
                onClick={() => setShowSuccess(false)}
                className="w-full bg-foreground text-card py-4 rounded-2xl font-black hover:bg-foreground/90 transition-all"
              >
                Done
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
