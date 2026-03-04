'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Activity, 
  Phone, 
  ChevronRight, 
  ChevronLeft, 
  Check,
  Calendar,
  Heart,
  AlertCircle
} from 'lucide-react';
import { useAppStore } from '@/lib/store';

interface PatientSignupFormProps {
  email: string;
  onComplete: () => void;
}

export default function PatientSignupForm({ email, onComplete }: PatientSignupFormProps) {
  const { setUser } = useAppStore();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    gender: '',
    phone: '',
    bloodGroup: '',
    allergies: '',
    chronicConditions: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: ''
  });

  const totalSteps = 3;

  const handleNext = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, we would save this to a database
    setUser({ 
      id: 'pat-' + Math.random().toString(36).substr(2, 9), 
      name: formData.name, 
      role: 'patient', 
      email,
      ...formData 
    });
    onComplete();
  };

  const updateFormData = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => updateFormData('name', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <input 
                    type="date" 
                    value={formData.dob}
                    onChange={(e) => updateFormData('dob', e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Gender</label>
                <select 
                  value={formData.gender}
                  onChange={(e) => updateFormData('gender', e.target.value)}
                  className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  required
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input 
                  type="tel" 
                  value={formData.phone}
                  onChange={(e) => updateFormData('phone', e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  placeholder="+1 (555) 000-0000"
                  required
                />
              </div>
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Blood Group</label>
              <select 
                value={formData.bloodGroup}
                onChange={(e) => updateFormData('bloodGroup', e.target.value)}
                className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <AlertCircle size={16} className="text-amber-500" />
                Allergies
              </label>
              <textarea 
                value={formData.allergies}
                onChange={(e) => updateFormData('allergies', e.target.value)}
                className="w-full p-4 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none h-24 resize-none"
                placeholder="List any allergies (e.g., Peanuts, Penicillin)"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Activity size={16} className="text-primary" />
                Chronic Conditions
              </label>
              <textarea 
                value={formData.chronicConditions}
                onChange={(e) => updateFormData('chronicConditions', e.target.value)}
                className="w-full p-4 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none h-24 resize-none"
                placeholder="e.g., Diabetes, Hypertension"
              />
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 mb-4">
              <p className="text-xs text-primary font-bold uppercase tracking-widest flex items-center gap-2">
                <Heart size={14} /> Emergency Contact
              </p>
              <p className="text-sm text-muted-foreground mt-1">Who should we contact in case of an emergency?</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-foreground">Contact Name</label>
              <input 
                type="text" 
                value={formData.emergencyName}
                onChange={(e) => updateFormData('emergencyName', e.target.value)}
                className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                placeholder="Full Name"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Relationship</label>
                <input 
                  type="text" 
                  value={formData.emergencyRelation}
                  onChange={(e) => updateFormData('emergencyRelation', e.target.value)}
                  className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  placeholder="e.g., Spouse, Parent"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Phone Number</label>
                <input 
                  type="tel" 
                  value={formData.emergencyPhone}
                  onChange={(e) => updateFormData('emergencyPhone', e.target.value)}
                  className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:ring-2 focus:ring-primary outline-none"
                  placeholder="Phone Number"
                  required
                />
              </div>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-8">
      {/* Progress Bar */}
      <div className="flex items-center justify-between px-2">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
              step >= s ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>
              {step > s ? <Check size={14} /> : s}
            </div>
            {s < 3 && (
              <div className={`w-12 h-1 bg-muted mx-2 rounded-full overflow-hidden`}>
                <div className={`h-full bg-primary transition-all duration-500 ${step > s ? 'w-full' : 'w-0'}`} />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mb-4">
        <p className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">Step {step} of {totalSteps}</p>
        <h3 className="text-xl font-black text-foreground">
          {step === 1 ? 'Personal Details' : step === 2 ? 'Medical History' : 'Emergency Contact'}
        </h3>
      </div>

      <div className="min-h-[350px]">
        <AnimatePresence mode="wait">
          {renderStep()}
        </AnimatePresence>
      </div>

      <div className="flex gap-4 pt-4">
        {step > 1 && (
          <button 
            onClick={handleBack}
            className="flex-1 px-6 py-3 border border-border rounded-xl font-bold text-muted-foreground hover:bg-muted transition-all flex items-center justify-center gap-2"
          >
            <ChevronLeft size={20} /> Back
          </button>
        )}
        <button 
          onClick={step === totalSteps ? handleSubmit : handleNext}
          className="flex-[2] bg-primary text-primary-foreground px-6 py-3 rounded-xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/10"
        >
          {step === totalSteps ? 'Complete Setup' : 'Continue'}
          {step !== totalSteps && <ChevronRight size={20} />}
        </button>
      </div>
    </div>
  );
}
