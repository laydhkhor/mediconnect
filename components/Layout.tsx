'use client';

import { useAppStore } from '@/lib/store';
import { 
  LayoutDashboard, 
  Calendar, 
  FileText, 
  Settings, 
  LogOut, 
  Bell,
  Search,
  Menu,
  X,
  MapPin,
  ChevronLeft,
  ChevronRight,
  UserCircle,
  ChevronDown,
  Home
} from 'lucide-react';
import { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useRouter, useSearchParams } from 'next/navigation';
import NearbyServices from './NearbyServices';
import PatientAIAssistant from './PatientAIAssistant';
import DoctorAppointments from './DoctorAppointments';
import PrescriptionBuilder from './PrescriptionBuilder';
import DoctorSettings from './DoctorSettings';
import PatientSettings from './PatientSettings';
import PatientAppointments from './PatientAppointments';
import PatientPrescriptions from './PatientPrescriptions';
import { Bot, ClipboardList, PenTool } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-muted/30 flex items-center justify-center">Loading...</div>}>
      <LayoutContent>{children}</LayoutContent>
    </Suspense>
  );
}

function LayoutContent({ children }: { children: React.ReactNode }) {
  const { user, setUser, notifications, clearNotifications, activeTab, setActiveTab } = useAppStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  const { appointments, prescriptions, listedServices } = useAppStore();

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams, setActiveTab, activeTab]);

  useEffect(() => {
    const currentTab = searchParams.get('tab');
    if (activeTab === 'dashboard') {
      if (currentTab) router.push('/');
    } else if (activeTab !== currentTab) {
      router.push(`/?tab=${activeTab}`);
    }
  }, [activeTab, router, searchParams]);

  const filteredResults = {
    appointments: appointments.filter(a => 
      a.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.doctorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.type?.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 3),
    prescriptions: prescriptions.filter(p => 
      p.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.medications?.some((m: any) => m.name.toLowerCase().includes(searchQuery.toLowerCase()))
    ).slice(0, 3),
    services: listedServices.filter(s => 
      s.maps?.title?.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 3)
  };

  const hasResults = filteredResults.appointments.length > 0 || 
                     filteredResults.prescriptions.length > 0 || 
                     filteredResults.services.length > 0;

  useEffect(() => {
    setShowSearchResults(searchQuery.length > 1);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('.search-container')) {
        setShowSearchResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getBreadcrumbs = () => {
    const activeItem = navItems.find(item => item.id === activeTab);
    return [
      { label: 'Home', icon: Home },
      { label: activeItem?.label || 'Dashboard' }
    ];
  };

  const navItems = user?.role === 'doctor' ? [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
    { icon: ClipboardList, label: 'Appointments', id: 'doctor-appointments' },
    { icon: PenTool, label: 'Prescription Builder', id: 'prescription-builder' },
    { icon: MapPin, label: 'Nearby Services', id: 'nearby' },
    { icon: Settings, label: 'Settings', id: 'doctor-settings' },
  ] : [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
    { icon: Calendar, label: 'Appointments', id: 'appointments' },
    { icon: FileText, label: 'Prescriptions', id: 'prescriptions' },
    { icon: Bot, label: 'AI Assistant', id: 'ai-assistant' },
    { icon: MapPin, label: 'Nearby Services', id: 'nearby' },
    { icon: Settings, label: 'Settings', id: 'settings' },
  ];

  if (!user) return <>{children}</>;

  return (
    <div className="min-h-screen bg-muted/30 flex">
      {/* Sidebar - Desktop */}
      <aside className={`hidden lg:flex flex-col bg-card border-r border-border sticky top-0 h-screen transition-all duration-300 ${isSidebarCollapsed ? 'w-24' : 'w-72'}`}>
        <div className={`flex items-center gap-3 mb-6 px-6 pt-8 ${isSidebarCollapsed ? 'justify-center px-0' : ''}`}>
          <div className="w-10 h-10 bg-primary rounded-xl flex-shrink-0 flex items-center justify-center text-primary-foreground">
            <Calendar size={24} />
          </div>
          {!isSidebarCollapsed && <span className="text-xl font-bold text-foreground truncate">MediConnect</span>}
        </div>
        <div className="h-[1px] bg-border/50 mx-6 mb-8" />

        <nav className="flex-1 space-y-2 px-4">
          {navItems.map((item, i) => (
            <button 
              key={i}
              onClick={() => setActiveTab(item.id)}
              title={isSidebarCollapsed ? item.label : ''}
              className={`w-full flex items-center gap-3 py-3 rounded-2xl transition-all ${isSidebarCollapsed ? 'justify-center px-0' : 'px-4'} ${
                activeTab === item.id 
                  ? 'bg-primary/10 text-primary font-bold' 
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <item.icon size={20} className="flex-shrink-0" />
              {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="px-4 pb-8 space-y-4">
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="w-full flex items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-muted hover:text-foreground rounded-2xl transition-all font-medium"
          >
            {isSidebarCollapsed ? <ChevronRight size={20} className="mx-auto" /> : (
              <>
                <ChevronLeft size={20} />
                <span>Collapse</span>
              </>
            )}
          </button>
          
          <div className={`pt-6 border-t border-border/50 ${isSidebarCollapsed ? 'flex flex-col items-center' : ''}`}>
            {!isSidebarCollapsed && (
              <div className="flex items-center gap-3 px-2 mb-6">
                <div className="w-10 h-10 bg-slate-100 rounded-full flex-shrink-0 flex items-center justify-center text-slate-600 font-bold">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user.role.toUpperCase()}</p>
                </div>
              </div>
            )}
            <button 
              onClick={() => setUser(null)}
              title={isSidebarCollapsed ? 'Sign Out' : ''}
              className={`w-full flex items-center gap-3 py-3 text-red-500 hover:bg-red-50 rounded-2xl transition-all font-medium ${isSidebarCollapsed ? 'justify-center px-0' : 'px-4'}`}
            >
              <LogOut size={20} className="flex-shrink-0" />
              {!isSidebarCollapsed && <span>Sign Out</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-40 px-4 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-muted-foreground hover:bg-muted rounded-xl transition-colors"
            >
              <Menu size={24} />
            </button>

            {/* Breadcrumbs */}
            <nav className="hidden sm:flex items-center gap-2 text-sm">
              {getBreadcrumbs().map((crumb, i, arr) => (
                <div key={i} className="flex items-center gap-2">
                  {i > 0 && <span className="text-border">/</span>}
                  <div className={`flex items-center gap-1.5 ${i === arr.length - 1 ? 'text-foreground font-bold' : 'text-muted-foreground'}`}>
                    {crumb.icon && <crumb.icon size={14} />}
                    <span>{crumb.label}</span>
                  </div>
                </div>
              ))}
            </nav>
          </div>

          <div className="hidden md:flex items-center flex-1 max-w-md mx-8 relative search-container">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input 
                type="text" 
                placeholder="Search appointments, prescriptions..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.length > 1 && setShowSearchResults(true)}
                className="w-full pl-10 pr-4 py-2 bg-muted/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none"
              />
            </div>

            <AnimatePresence>
              {showSearchResults && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-card rounded-3xl shadow-2xl border border-border overflow-hidden z-50 p-2"
                >
                  {hasResults ? (
                    <div className="max-h-[400px] overflow-y-auto">
                      {filteredResults.appointments.length > 0 && (
                        <div className="p-2">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-3 mb-2">Appointments</p>
                          {filteredResults.appointments.map((a, i) => (
                            <button 
                              key={i}
                              onClick={() => { setActiveTab(user?.role === 'doctor' ? 'doctor-appointments' : 'appointments'); setSearchQuery(''); }}
                              className="w-full text-left p-3 hover:bg-muted rounded-2xl transition-colors flex items-center gap-3"
                            >
                              <div className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                                <Calendar size={14} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-foreground">{user?.role === 'doctor' ? a.patientName : a.doctorName}</p>
                                <p className="text-[10px] text-muted-foreground">{a.date} • {a.slot}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {filteredResults.prescriptions.length > 0 && (
                        <div className="p-2 border-t border-border/50">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-3 mb-2 mt-2">Prescriptions</p>
                          {filteredResults.prescriptions.map((p, i) => (
                            <button 
                              key={i}
                              onClick={() => { setActiveTab(user?.role === 'doctor' ? 'prescription-builder' : 'prescriptions'); setSearchQuery(''); }}
                              className="w-full text-left p-3 hover:bg-muted rounded-2xl transition-colors flex items-center gap-3"
                            >
                              <div className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center">
                                <FileText size={14} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-foreground">{p.diagnosis}</p>
                                <p className="text-[10px] text-muted-foreground">{p.medications?.length} Medications</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {filteredResults.services.length > 0 && (
                        <div className="p-2 border-t border-border/50">
                          <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-3 mb-2 mt-2">Services</p>
                          {filteredResults.services.map((s, i) => (
                            <button 
                              key={i}
                              onClick={() => { setActiveTab('nearby'); setSearchQuery(''); }}
                              className="w-full text-left p-3 hover:bg-muted rounded-2xl transition-colors flex items-center gap-3"
                            >
                              <div className="w-8 h-8 bg-accent text-accent-foreground rounded-lg flex items-center justify-center">
                                <MapPin size={14} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-foreground">{s.maps?.title}</p>
                                <p className="text-[10px] text-muted-foreground">Recommended Service</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-8 text-center text-muted-foreground text-sm">
                      No results found for &quot;{searchQuery}&quot;
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <div className="relative">
              <button 
                onClick={() => { setShowNotifications(!showNotifications); setIsUserModalOpen(false); }}
                className="p-2.5 text-muted-foreground hover:bg-muted rounded-xl transition-all relative"
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-card" />
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-80 bg-card rounded-3xl shadow-2xl border border-border overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-border/50 flex items-center justify-between">
                      <span className="font-bold text-foreground">Notifications</span>
                      <button onClick={clearNotifications} className="text-xs text-primary font-bold hover:underline">Clear All</button>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length > 0 ? notifications.map((n, i) => (
                        <div key={i} className="p-4 hover:bg-muted border-b border-border/50 last:border-0 transition-colors">
                          <p className="text-sm text-foreground/80">{n}</p>
                          <p className="text-[10px] text-muted-foreground mt-1 uppercase font-bold">Just now</p>
                        </div>
                      )) : (
                        <div className="p-8 text-center text-muted-foreground text-sm">
                          No new notifications
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <div className="h-8 w-[1px] bg-border mx-2 hidden lg:block" />
            
            {/* User Modal Trigger */}
            <div className="relative">
              <button 
                onClick={() => { setIsUserModalOpen(!isUserModalOpen); setShowNotifications(false); }}
                className="flex items-center gap-2 p-1.5 hover:bg-muted rounded-2xl transition-all"
              >
                <div className="w-9 h-9 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-bold">
                  {user.name.charAt(0)}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-bold text-foreground truncate max-w-[100px]">{user.name}</p>
                  <p className="text-[10px] text-muted-foreground uppercase font-black tracking-tighter">Account</p>
                </div>
                <ChevronDown size={14} className={`text-muted-foreground transition-transform ${isUserModalOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {isUserModalOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-64 bg-card rounded-[2rem] shadow-2xl border border-border overflow-hidden z-50 p-2"
                  >
                    <div className="p-4 border-b border-border/50">
                      <p className="text-sm font-black text-foreground">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    </div>
                    <div className="p-2 space-y-1">
                      <button 
                        onClick={() => { setActiveTab(user.role === 'doctor' ? 'doctor-settings' : 'settings'); setIsUserModalOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:bg-muted rounded-xl transition-all font-bold"
                      >
                        <UserCircle size={18} />
                        Update Profile
                      </button>
                      <button 
                        onClick={() => { setActiveTab(user.role === 'doctor' ? 'doctor-settings' : 'settings'); setIsUserModalOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-muted-foreground hover:bg-muted rounded-xl transition-all font-bold"
                      >
                        <Settings size={18} />
                        Settings
                      </button>
                      <div className="h-[1px] bg-border/50 my-1" />
                      <button 
                        onClick={() => setUser(null)}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-destructive hover:bg-destructive/10 rounded-xl transition-all font-bold"
                      >
                        <LogOut size={18} />
                        Logout
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1">
          {activeTab === 'nearby' ? <NearbyServices /> : 
           activeTab === 'ai-assistant' ? <PatientAIAssistant /> : 
           activeTab === 'doctor-appointments' ? <DoctorAppointments /> :
           activeTab === 'appointments' ? <PatientAppointments /> :
           activeTab === 'prescription-builder' ? <PrescriptionBuilder /> :
           activeTab === 'prescriptions' ? <PatientPrescriptions /> :
           activeTab === 'doctor-settings' ? <DoctorSettings /> :
           activeTab === 'settings' ? <PatientSettings /> :
           children}
        </div>
      </main>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 lg:hidden"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              className="fixed inset-y-0 left-0 w-72 bg-card z-50 lg:hidden p-6 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
                    <Calendar size={24} />
                  </div>
                  <span className="text-xl font-bold text-foreground">MediConnect</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-muted-foreground hover:bg-muted rounded-xl">
                  <X size={24} />
                </button>
              </div>
              <div className="h-[1px] bg-border/50 mb-8" />

              <div className="mb-6">
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                  <input 
                    type="text" 
                    placeholder="Search..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-muted/50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                {showSearchResults && (
                  <div className="mt-2 max-h-48 overflow-y-auto bg-card border border-border/50 rounded-2xl shadow-lg p-2 space-y-1">
                    {hasResults ? (
                      <>
                        {filteredResults.appointments.map((a, i) => (
                          <button 
                            key={i}
                            onClick={() => { setActiveTab(user?.role === 'doctor' ? 'doctor-appointments' : 'appointments'); setSearchQuery(''); setIsMobileMenuOpen(false); }}
                            className="w-full text-left p-2 hover:bg-muted rounded-xl transition-colors text-xs font-bold text-foreground/80"
                          >
                            Appt: {user?.role === 'doctor' ? a.patientName : a.doctorName}
                          </button>
                        ))}
                        {filteredResults.prescriptions.map((p, i) => (
                          <button 
                            key={i}
                            onClick={() => { setActiveTab(user?.role === 'doctor' ? 'prescription-builder' : 'prescriptions'); setSearchQuery(''); setIsMobileMenuOpen(false); }}
                            className="w-full text-left p-2 hover:bg-muted rounded-xl transition-colors text-xs font-bold text-foreground/80"
                          >
                            Rx: {p.diagnosis}
                          </button>
                        ))}
                      </>
                    ) : (
                      <p className="p-2 text-xs text-muted-foreground text-center">No results</p>
                    )}
                  </div>
                )}
              </div>

              <nav className="flex-1 space-y-2">
                {navItems.map((item, i) => (
                  <button 
                    key={i}
                    onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${
                      activeTab === item.id 
                        ? 'bg-primary/10 text-primary font-bold' 
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    <item.icon size={20} />
                    {item.label}
                  </button>
                ))}
              </nav>

              <div className="pt-6 border-t border-border/50">
                <button 
                  onClick={() => { setUser(null); setIsMobileMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-destructive hover:bg-destructive/10 rounded-2xl transition-all font-medium"
                >
                  <LogOut size={20} />
                  Sign Out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
