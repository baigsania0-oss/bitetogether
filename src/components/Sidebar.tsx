import { UtensilsCrossed, Users, Heart, Activity, Settings, PlusCircle, LogOut } from 'lucide-react';
import { Screen } from '../types';
import { motion } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';
import { auth } from '../firebase';

interface SidebarProps {
  currentScreen: Screen;
  setScreen: (screen: Screen) => void;
}

export default function Sidebar({ currentScreen, setScreen }: SidebarProps) {
  const { user, userData } = useFirebase();
  
  const navItems = [
    { id: 'explore' as Screen, label: 'Explore', icon: UtensilsCrossed },
    { id: 'group-orders' as Screen, label: 'Group Orders', icon: Users },
    { id: 'favorites' as Screen, label: 'Favorites', icon: Heart },
    { id: 'nutrition' as Screen, label: 'Nutrition', icon: Activity },
    { id: 'settings' as Screen, label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden md:flex h-screen w-64 fixed left-0 top-0 bg-surface-container-low flex-col py-8 gap-4 shadow-xl shadow-primary/5 z-40">
      <div className="px-6 mb-8">
        <h1 className="text-xl font-extrabold text-primary italic tracking-tight">BiteTogether</h1>
        <p className="text-xs text-on-surface-variant opacity-70">The Digital Bistro</p>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentScreen === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`w-full flex items-center px-6 py-3 transition-all duration-300 group ${
                isActive
                  ? 'bg-surface-variant text-primary font-bold rounded-r-full'
                  : 'text-on-surface-variant hover:pl-8 hover:bg-surface-variant/30'
              }`}
            >
              <Icon className={`mr-3 h-5 w-5 ${isActive ? 'text-primary' : 'text-on-surface-variant/70'}`} />
              {item.label}
            </button>
          );
        })}
        
        <button
          onClick={() => auth.signOut()}
          className="w-full flex items-center px-6 py-3 text-error hover:pl-8 hover:bg-error/5 transition-all duration-300"
        >
          <LogOut className="mr-3 h-5 w-5" />
          Logout
        </button>
      </nav>

      <div className="px-6 mt-auto">
        <button className="w-full py-4 bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded-xl font-bold text-sm tracking-wide shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2">
          <PlusCircle className="h-4 w-4" />
          Start Group Order
        </button>

        <div className="mt-6 flex items-center gap-3 py-4 border-t border-outline-variant/10">
          <img
            src={user?.photoURL || "https://i.pravatar.cc/150?u=default"}
            alt={user?.displayName || "User"}
            className="w-10 h-10 rounded-full object-cover border-2 border-primary/20"
            referrerPolicy="no-referrer"
          />
          <div className="overflow-hidden">
            <p className="text-sm font-bold truncate text-on-surface">{user?.displayName || "Guest"}</p>
            <p className="text-xs text-on-surface-variant opacity-60 truncate">
              {userData?.currentCalories || 0} / {userData?.dailyCalorieGoal || 2000} kcal
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
