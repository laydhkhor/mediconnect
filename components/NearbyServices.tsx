'use client';

import { useState, useEffect } from 'react';
import { useAppStore } from '@/lib/store';
import { getSocket } from '@/lib/socket';
import { findNearbyClinics } from '@/lib/gemini';
import { MapPin, Loader2, ExternalLink, Navigation, Phone, Clock, Star, Map as MapIcon, Search, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

export default function NearbyServices() {
  const { user, listedServices, setListedServices } = useAppStore();
  const [clinics, setClinics] = useState<any[]>([]);
  const [clinicText, setClinicText] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const isDoctor = user?.role === 'doctor';

  useEffect(() => {
    const socket = getSocket();
    
    socket.on('services-updated', (services: any[]) => {
      setListedServices(services);
    });

    return () => {
      socket.off('services-updated');
    };
  }, [setListedServices]);

  const handleFindClinics = async () => {
    if (!isDoctor) return;
    setIsSearching(true);
    try {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const result = await findNearbyClinics(pos.coords.latitude, pos.coords.longitude);
        setClinicText(result.text || '');
        // Add a unique ID to each place for easy management
        const placesWithId = (result.places || []).map((p: any, idx: number) => ({
          ...p,
          id: p.maps?.uri || `service-${idx}-${Date.now()}`
        }));
        setClinics(placesWithId);
        setIsSearching(false);
      }, () => {
        alert("Geolocation permission denied. Please enable location access to find services near you.");
        setIsSearching(false);
      });
    } catch (error) {
      console.error(error);
      setIsSearching(false);
    }
  };

  const handleAddService = (service: any) => {
    const socket = getSocket();
    socket.emit('add-service', service);
  };

  const handleRemoveService = (serviceId: string) => {
    const socket = getSocket();
    socket.emit('remove-service', serviceId);
  };

  const displayClinics = isDoctor ? (clinics.length > 0 ? clinics : []) : listedServices;

  return (
    <div className="min-h-full bg-muted/30 p-4 md:p-8 lg:p-12">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold tracking-wider uppercase">
              <MapIcon size={14} />
              {isDoctor ? 'Location Grounding' : 'Curated Services'}
            </div>
            <h1 className="text-4xl font-black text-foreground tracking-tight">Nearby Services</h1>
            <p className="text-muted-foreground max-w-xl">
              {isDoctor 
                ? 'Scan the area to find medical facilities and add them to the patient directory.' 
                : 'View trusted medical facilities recommended by your healthcare provider.'}
            </p>
          </div>
          
          {isDoctor && !clinics.length && !isSearching && (
            <button 
              onClick={handleFindClinics}
              className="bg-primary text-primary-foreground px-8 py-4 rounded-3xl font-black text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/20 flex items-center gap-3"
            >
              <Navigation size={20} />
              Scan My Area
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-8">
            <AnimatePresence mode="wait">
              {isSearching ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-card rounded-[3rem] border border-border p-20 flex flex-col items-center justify-center text-center space-y-6 shadow-xl shadow-foreground/5"
                >
                  <div className="relative">
                    <div className="w-24 h-24 border-4 border-primary/10 border-t-primary rounded-full animate-spin" />
                    <MapPin className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary" size={32} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black text-foreground">Scanning Horizon...</h3>
                    <p className="text-muted-foreground max-w-xs mx-auto">We&apos;re querying local health databases to find the best care options near you.</p>
                  </div>
                </motion.div>
              ) : displayClinics.length > 0 ? (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {displayClinics.map((chunk, i) => (
                      chunk.maps && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.05 }}
                          key={`${chunk.id}-${i}`} 
                          className="group bg-card p-6 rounded-[2rem] border border-border hover:border-primary hover:shadow-2xl hover:shadow-primary/10 transition-all flex flex-col justify-between gap-6"
                        >
                          <div className="space-y-4">
                            <div className="flex items-start justify-between">
                              <div className="w-12 h-12 bg-muted text-primary rounded-2xl flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                <MapPin size={24} />
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <div className="flex items-center gap-1 px-2 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-black uppercase">
                                  <Star size={10} fill="currentColor" />
                                  Top Rated
                                </div>
                                {isDoctor && (
                                  listedServices.find(s => s.id === chunk.id) ? (
                                    <div className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-lg text-[10px] font-black uppercase">
                                      <CheckCircle2 size={10} />
                                      Listed
                                    </div>
                                  ) : null
                                )}
                              </div>
                            </div>
                            <div>
                              <h3 className="text-lg font-black text-foreground group-hover:text-primary transition-colors line-clamp-1">
                                {chunk.maps.title || 'Medical Facility'}
                              </h3>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                                <Clock size={12} />
                                Open Now • 0.8 miles away
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between pt-4 border-t border-border">
                            <div className="flex gap-2">
                              <a 
                                href={chunk.maps.uri} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                              >
                                <MapIcon size={14} />
                              </a>
                              {isDoctor && (
                                listedServices.find(s => s.id === chunk.id) ? (
                                  <button 
                                    onClick={() => handleRemoveService(chunk.id)}
                                    className="w-8 h-8 rounded-full bg-destructive/10 flex items-center justify-center text-destructive hover:bg-destructive/20 transition-colors"
                                    title="Remove from Patient List"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                ) : (
                                  <button 
                                    onClick={() => handleAddService(chunk)}
                                    className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
                                    title="Add to Patient List"
                                  >
                                    <Plus size={14} />
                                  </button>
                                )
                              )}
                            </div>
                            <a 
                              href={chunk.maps.uri} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                            >
                              View on Maps
                              <ExternalLink size={14} />
                            </a>
                          </div>
                        </motion.div>
                      )
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-card rounded-[3rem] border-2 border-dashed border-border p-20 flex flex-col items-center justify-center text-center space-y-6"
                >
                  <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center text-muted-foreground/50">
                    <Navigation size={48} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold text-muted-foreground">
                      {isDoctor ? 'No Active Scan' : 'No Recommended Services'}
                    </h3>
                    <p className="text-muted-foreground max-w-xs mx-auto text-sm leading-relaxed">
                      {isDoctor 
                        ? 'Use the "Scan My Area" button to find medical facilities based on your current GPS coordinates.' 
                        : 'Your doctor has not listed any recommended nearby services yet. Please check back later.'}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar Info Area */}
          <div className="lg:col-span-4 space-y-6">
            {isDoctor && clinicText && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-foreground text-card rounded-[2.5rem] p-8 space-y-6 shadow-2xl shadow-foreground/10"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-muted/20 rounded-2xl flex items-center justify-center">
                    <Search size={20} />
                  </div>
                  <h2 className="text-xl font-black">AI Summary</h2>
                </div>
                <div className="markdown-body prose prose-invert prose-sm max-w-none text-card/80 leading-relaxed">
                  <ReactMarkdown>
                    {clinicText}
                  </ReactMarkdown>
                </div>
                <button 
                  onClick={handleFindClinics}
                  className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-bold hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Navigation size={18} />
                  Update Results
                </button>
              </motion.div>
            )}

            <div className="bg-card rounded-[2.5rem] border border-border p-8 space-y-6">
              <h3 className="font-bold text-foreground">Emergency Contacts</h3>
              <div className="space-y-3">
                {[
                  { label: 'Emergency Services', number: '911', color: 'bg-destructive/10 text-destructive' },
                  { label: 'Poison Control', number: '1-800-222-1222', color: 'bg-amber-50 text-amber-600' },
                  { label: 'Nurse Hotline', number: '1-800-555-0199', color: 'bg-primary/10 text-primary' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-muted border border-border">
                    <span className="text-sm font-bold text-foreground">{item.label}</span>
                    <span className={`px-3 py-1 rounded-lg text-xs font-black ${item.color}`}>{item.number}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
