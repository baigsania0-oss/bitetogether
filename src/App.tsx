/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ExploreScreen from './components/ExploreScreen';
import GroupOrdersScreen from './components/GroupOrdersScreen';
import NutritionScreen from './components/NutritionScreen';
import FinalizeScreen from './components/FinalizeScreen';
import { Screen } from './types';
import { UtensilsCrossed, Users, Heart, Activity, Settings, ShoppingBasket, LogIn } from 'lucide-react';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { signInWithPopup, googleProvider, auth } from './firebase';

function AppContent() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('explore');
  const { user, loading } = useFirebase();

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-surface-container-low p-10 rounded-3xl shadow-2xl text-center space-y-8">
          <div>
            <h1 className="text-4xl font-black text-primary italic mb-2">BiteTogether</h1>
            <p className="text-on-surface-variant font-medium">The Digital Bistro awaits you.</p>
          </div>
          <div className="relative h-48 rounded-2xl overflow-hidden">
            <img 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRBzUwdepiDoDVo6gEEYtRtO4cSfOnoe45M7PX4ahR5C_gNS-DDkpQ3jsNH3DJAbsH3iPUnbpUx1_kcoxsUTyFmTevnLKLgRI-lmoD-H6009P8yFnYuq_imhfOsdpLpdgrH6_XwrQ2t5gY8U37TPwVi2GUoTNWypLirvdYtsUHqt6ExSy1wpJ2LQ1zy2NIvqWzaPlw05VY2sTwnHAG2X-4eFAl6tTGLAFvLjSQtCP_pO-InvstHjsJtdsqmz1NpHImk2Kx6HMUkw8" 
              alt="Bistro" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <button 
            onClick={() => signInWithPopup(auth, googleProvider)}
            className="w-full py-4 bg-primary text-on-primary rounded-xl font-bold flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20"
          >
            <LogIn className="h-5 w-5" />
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'explore':
        return <ExploreScreen />;
      case 'group-orders':
        return <GroupOrdersScreen />;
      case 'nutrition':
        return <NutritionScreen />;
      case 'finalize':
        return <FinalizeScreen />;
      default:
        return <ExploreScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <Sidebar currentScreen={currentScreen} setScreen={setCurrentScreen} />
      <TopBar />
      
      <main className="md:ml-64 pt-20 px-4 md:px-10 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {renderScreen()}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-surface/90 backdrop-blur-md flex items-center justify-around px-4 z-50 border-t border-outline-variant/10">
        <button 
          onClick={() => setCurrentScreen('explore')}
          className={`flex flex-col items-center gap-1 ${currentScreen === 'explore' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <UtensilsCrossed className="h-5 w-5" />
          <span className="text-[10px] font-bold">Explore</span>
        </button>
        <button 
          onClick={() => setCurrentScreen('group-orders')}
          className={`flex flex-col items-center gap-1 ${currentScreen === 'group-orders' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <Users className="h-5 w-5" />
          <span className="text-[10px] font-bold">Groups</span>
        </button>
        <button 
          onClick={() => setCurrentScreen('nutrition')}
          className={`flex flex-col items-center gap-1 ${currentScreen === 'nutrition' ? 'text-primary' : 'text-on-surface-variant'}`}
        >
          <Activity className="h-5 w-5" />
          <span className="text-[10px] font-bold">Health</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-on-surface-variant">
          <Heart className="h-5 w-5" />
          <span className="text-[10px] font-bold">Saved</span>
        </button>
        <button className="flex flex-col items-center gap-1 text-on-surface-variant">
          <Settings className="h-5 w-5" />
          <span className="text-[10px] font-bold">Profile</span>
        </button>
      </nav>

      {/* Quick Action Button for Group Orders (if on explore) */}
      {currentScreen === 'explore' && (
        <button 
          onClick={() => setCurrentScreen('finalize')}
          className="fixed bottom-20 right-6 md:right-10 w-14 h-14 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40"
        >
          <ShoppingBasket className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <AppContent />
    </FirebaseProvider>
  );
}
