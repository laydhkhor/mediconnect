'use client';

import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { 
  User, 
  Mail, 
  Lock, 
  Bell, 
  Shield, 
  Globe, 
  Camera,
  Save,
  CheckCircle2,
  Stethoscope,
  Briefcase,
  MapPin,
  Clock,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function DoctorSettings() {
  const { user, setUser } = useAppStore();
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    specialization: user?.specialization || 'General Physician',
    experience: '12 Years',
    location: 'New York, USA',
    bio: 'Dedicated medical professional with extensive experience in clinical practice and patient care.'
  });

  const [securityData, setSecurityData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    twoFactor: true
  });

  const [regionData, setRegionData] = useState({
    language: 'English (US)',
    timezone: '(GMT-05:00) Eastern Time',
    dateFormat: 'MM/DD/YYYY'
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      if (activeTab === 'profile' && user) {
        setUser({ ...user, name: formData.name, email: formData.email, specialization: formData.specialization });
      }
      setIsSaving(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const tabs = [
    { id: 'profile', icon: User, label: 'Profile Information' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'security', icon: Shield, label: 'Security & Privacy' },
    { id: 'language', icon: Globe, label: 'Language & Region' },
    { id: 'danger', icon: AlertTriangle, label: 'Danger Zone' },
  ];

  return (
    <div className="min-h-full bg-muted/30 p-4 md:p-8 lg:p-12">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-foreground tracking-tight">Settings</h1>
            <p className="text-muted-foreground">Manage your professional profile and account preferences.</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-foreground text-card px-8 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-primary hover:text-primary-foreground transition-all shadow-xl shadow-foreground/10 disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-4 space-y-4">
            {tabs.map((tab) => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-bold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-card text-foreground shadow-lg shadow-foreground/5 border border-border' 
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                }`}
              >
                <tab.icon size={20} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Main Settings Form */}
          <div className="lg:col-span-8 space-y-8">
            <AnimatePresence mode="wait">
              {activeTab === 'profile' && (
                <motion.div 
                  key="profile"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-card rounded-[2.5rem] border border-border shadow-xl shadow-foreground/5 p-8 md:p-10 space-y-10"
                >
                  {/* Profile Photo */}
                  <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="relative group">
                      <div className="w-32 h-32 bg-muted rounded-[2.5rem] flex items-center justify-center text-muted-foreground border-4 border-card shadow-xl">
                        <User size={64} />
                      </div>
                      <button className="absolute -bottom-2 -right-2 p-3 bg-foreground text-card rounded-2xl shadow-xl hover:bg-primary hover:text-primary-foreground transition-all">
                        <Camera size={20} />
                      </button>
                    </div>
                    <div className="text-center md:text-left space-y-1">
                      <h3 className="text-xl font-black text-foreground">Profile Photo</h3>
                      <p className="text-sm text-muted-foreground">JPG, GIF or PNG. Max size of 2MB.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                        <input 
                          type="text" 
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                        <input 
                          type="email" 
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Specialization</label>
                      <div className="relative">
                        <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                        <input 
                          type="text" 
                          value={formData.specialization}
                          onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Experience</label>
                      <div className="relative">
                        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                        <input 
                          type="text" 
                          value={formData.experience}
                          onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Location</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                      <input 
                        type="text" 
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Professional Bio</label>
                    <textarea 
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      rows={4}
                      className="w-full p-5 bg-muted border border-border rounded-3xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-medium text-foreground transition-all resize-none"
                    />
                  </div>
                </motion.div>
              )}

              {activeTab === 'security' && (
                <motion.div 
                  key="security"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-card rounded-[2.5rem] border border-border shadow-xl shadow-foreground/5 p-8 md:p-10 space-y-10"
                >
                  <div className="space-y-6">
                    <h3 className="text-xl font-black text-foreground">Change Password</h3>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Current Password</label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                          <input 
                            type="password" 
                            value={securityData.currentPassword}
                            onChange={(e) => setSecurityData({ ...securityData, currentPassword: e.target.value })}
                            className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">New Password</label>
                          <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                            <input 
                              type="password" 
                              value={securityData.newPassword}
                              onChange={(e) => setSecurityData({ ...securityData, newPassword: e.target.value })}
                              className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Confirm New Password</label>
                          <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                            <input 
                              type="password" 
                              value={securityData.confirmPassword}
                              onChange={(e) => setSecurityData({ ...securityData, confirmPassword: e.target.value })}
                              className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-10 border-t border-border space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-black text-foreground">Two-Factor Authentication</h3>
                        <p className="text-sm text-muted-foreground">Add an extra layer of security to your account.</p>
                      </div>
                      <button 
                        onClick={() => setSecurityData({ ...securityData, twoFactor: !securityData.twoFactor })}
                        className={`w-14 h-8 rounded-full transition-all relative ${securityData.twoFactor ? 'bg-primary' : 'bg-muted'}`}
                      >
                        <div className={`absolute top-1 w-6 h-6 bg-card rounded-full transition-all ${securityData.twoFactor ? 'left-7' : 'left-1'}`} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'language' && (
                <motion.div 
                  key="language"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-card rounded-[2.5rem] border border-border shadow-xl shadow-foreground/5 p-8 md:p-10 space-y-10"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Preferred Language</label>
                      <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                        <select 
                          value={regionData.language}
                          onChange={(e) => setRegionData({ ...regionData, language: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all appearance-none"
                        >
                          <option>English (US)</option>
                          <option>Spanish</option>
                          <option>French</option>
                          <option>German</option>
                          <option>Chinese</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Timezone</label>
                      <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50" size={18} />
                        <select 
                          value={regionData.timezone}
                          onChange={(e) => setRegionData({ ...regionData, timezone: e.target.value })}
                          className="w-full pl-12 pr-4 py-4 bg-muted border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none font-bold text-foreground transition-all appearance-none"
                        >
                          <option>(GMT-05:00) Eastern Time</option>
                          <option>(GMT-08:00) Pacific Time</option>
                          <option>(GMT+00:00) UTC</option>
                          <option>(GMT+01:00) Central European Time</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">Date Format</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'].map((format) => (
                        <button 
                          key={format}
                          onClick={() => setRegionData({ ...regionData, dateFormat: format })}
                          className={`p-4 rounded-2xl font-bold text-sm transition-all border-2 ${
                            regionData.dateFormat === format 
                              ? 'bg-primary/10 border-primary text-primary' 
                              : 'bg-card border-border text-muted-foreground hover:border-primary/20'
                          }`}
                        >
                          {format}
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'notifications' && (
                <motion.div 
                  key="notifications"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-card rounded-[2.5rem] border border-border shadow-xl shadow-foreground/5 p-8 md:p-10 flex flex-col items-center justify-center text-center py-20 space-y-4"
                >
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center text-muted-foreground/50">
                    <Bell size={40} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-foreground">Notification Settings</h3>
                    <p className="text-muted-foreground max-w-xs">Configure how you want to receive alerts for appointments and messages.</p>
                  </div>
                  <button className="px-8 py-3 bg-foreground text-card rounded-xl font-bold hover:bg-primary hover:text-primary-foreground transition-all">
                    Configure Alerts
                  </button>
                </motion.div>
              )}

              {activeTab === 'danger' && (
                <motion.div 
                  key="danger"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-card rounded-[2.5rem] border border-destructive/20 shadow-xl shadow-destructive/5 p-8 md:p-10 space-y-8"
                >
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-destructive">Danger Zone</h3>
                    <p className="text-muted-foreground">Irreversible actions for your account. Please proceed with extreme caution.</p>
                  </div>

                  <div className="p-8 rounded-[2rem] bg-destructive/5 border border-destructive/10 space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-destructive/10 text-destructive rounded-2xl flex items-center justify-center flex-shrink-0">
                        <Trash2 size={24} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-black text-foreground">Delete Account</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          Once you delete your account, there is no going back. All your data, including appointments, prescriptions, and profile information will be permanently removed.
                        </p>
                      </div>
                    </div>
                    
                    {!showDeleteConfirm ? (
                      <button 
                        onClick={() => setShowDeleteConfirm(true)}
                        className="w-full py-4 bg-destructive text-destructive-foreground rounded-2xl font-black hover:bg-destructive/90 transition-all shadow-lg shadow-destructive/20"
                      >
                        Delete My Account
                      </button>
                    ) : (
                      <div className="space-y-4 pt-4 border-t border-destructive/10">
                        <p className="text-center font-bold text-destructive">Are you absolutely sure?</p>
                        <div className="flex gap-4">
                          <button 
                            onClick={() => setShowDeleteConfirm(false)}
                            className="flex-1 py-4 bg-card text-foreground border border-border rounded-2xl font-bold hover:bg-muted transition-all"
                          >
                            Cancel
                          </button>
                          <button 
                            onClick={() => setUser(null)}
                            className="flex-1 py-4 bg-destructive text-destructive-foreground rounded-2xl font-black hover:bg-destructive/90 transition-all shadow-lg shadow-destructive/20"
                          >
                            Yes, Delete Everything
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold z-[100]"
          >
            <CheckCircle2 size={20} />
            Settings updated successfully!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Loader2({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={`animate-spin ${className}`}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
  );
}
