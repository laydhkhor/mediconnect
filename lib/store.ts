import { create } from 'zustand';

interface User {
  id: string;
  name: string;
  role: 'doctor' | 'patient';
  email: string;
  specialization?: string;
  [key: string]: any;
}

interface AppState {
  user: User | null;
  setUser: (user: User | null) => void;
  appointments: any[];
  setAppointments: (appointments: any[]) => void;
  prescriptions: any[];
  setPrescriptions: (prescriptions: any[]) => void;
  availability: Record<string, string>;
  setAvailability: (availability: Record<string, string>) => void;
  notifications: string[];
  addNotification: (msg: string) => void;
  clearNotifications: () => void;
  listedServices: any[];
  setListedServices: (services: any[]) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  appointments: [],
  setAppointments: (appointments) => set({ appointments }),
  prescriptions: [],
  setPrescriptions: (prescriptions) => set({ prescriptions }),
  availability: {
    'Monday': '09:00 - 17:00',
    'Tuesday': '09:00 - 17:00',
    'Wednesday': '09:00 - 17:00',
    'Thursday': '09:00 - 17:00',
    'Friday': '09:00 - 17:00',
  },
  setAvailability: (availability) => set({ availability }),
  notifications: [],
  addNotification: (msg) => set((state) => ({ notifications: [msg, ...state.notifications] })),
  clearNotifications: () => set({ notifications: [] }),
  listedServices: [],
  setListedServices: (services) => set({ listedServices: services }),
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
