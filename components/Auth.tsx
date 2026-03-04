'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { LogIn, UserPlus, Stethoscope, Mail, Lock, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PatientSignupForm from './PatientSignupForm';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [email, setEmail] = useState('patient@mediconnect.com');
  const [password, setPassword] = useState('password');
  const { setUser } = useAppStore();

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      // Simple simulation for login
      if (email === 'doctor@mediconnect.com') {
        setUser({ id: 'doc1', name: 'Dr. Sarah Mitchell', role: 'doctor', email, specialization: 'General Physician' });
      } else {
        setUser({ id: 'pat1', name: 'John Doe', role: 'patient', email });
      }
    } else {
      // For sign up, if it's a patient, show the multi-step form
      if (email.includes('doctor')) {
        setUser({ id: 'doc-' + Math.random(), name: 'New Doctor', role: 'doctor', email });
      } else {
        setShowPatientForm(true);
      }
    }
  };

  if (showPatientForm) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4 font-body">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-lg w-full bg-card rounded-[2.5rem] shadow-2xl border border-border p-8 md:p-12"
        >
          <div className="mb-8 flex items-center justify-between">
            <button 
              onClick={() => setShowPatientForm(false)}
              className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground"
            >
              <ChevronLeft size={24} />
            </button>
            <div className="text-right">
              <h2 className="text-2xl font-black text-foreground tracking-tight">Complete Profile</h2>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Patient Registration</p>
            </div>
          </div>
          <PatientSignupForm email={email} onComplete={() => setShowPatientForm(false)} />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 font-body">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-card rounded-xl shadow-sm border border-border p-8"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 text-primary rounded-lg mb-4">
            <Stethoscope size={24} />
          </div>
          <h1 className="text-2xl font-headline font-semibold text-foreground">MediConnect</h1>
          <p className="text-muted-foreground mt-2 font-ui">
            {isLogin ? 'Welcome back to your digital clinic' : 'Start your health journey with us'}
          </p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4 font-ui">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-input/50 border border-input rounded-md focus:ring-2 focus:ring-ring focus:border-transparent outline-none transition-all text-foreground"
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-input/50 border border-input rounded-md focus:ring-2 focus:ring-ring focus:border-transparent outline-none transition-all text-foreground"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2 rounded-md transition-colors shadow-sm"
          >
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center font-ui">
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setShowPatientForm(false);
            }}
            className="text-sm text-primary font-medium hover:underline"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-border text-center font-ui">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-4">Quick Access Demo</p>
          <div className="flex gap-2 justify-center">
            <button 
              onClick={() => { setEmail('patient@mediconnect.com'); setPassword('password'); }}
              className="px-3 py-1 bg-secondary text-secondary-foreground rounded-sm text-xs hover:bg-secondary/80 transition-colors"
            >
              Patient Login
            </button>
            <button 
              onClick={() => { setEmail('doctor@mediconnect.com'); setPassword('password'); }}
              className="px-3 py-1 bg-secondary text-secondary-foreground rounded-sm text-xs hover:bg-secondary/80 transition-colors"
            >
              Doctor Login
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
