import { Activity, Lightbulb, UserSearch, ArrowLeftRight, ChevronRight, Brain, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';
import { db, doc, updateDoc, handleFirestoreError, OperationType } from '../firebase';

export default function NutritionScreen() {
  const { user, userData } = useFirebase();

  const macros = [
    { label: 'Protein', value: `${userData?.macros?.protein || 0}g`, goal: '75%', color: 'text-primary', offset: 213 - (213 * (userData?.macros?.protein || 0) / 100) },
    { label: 'Carbs', value: `${userData?.macros?.carbs || 0}g`, goal: '52%', color: 'text-secondary', offset: 213 - (213 * (userData?.macros?.carbs || 0) / 200) },
    { label: 'Fats', value: `${userData?.macros?.fats || 0}g`, goal: '35%', color: 'text-tertiary', offset: 213 - (213 * (userData?.macros?.fats || 0) / 80) },
  ];

  const logMeal = async (cals: number, p: number, c: number, f: number) => {
    if (!user || !userData) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        currentCalories: (userData.currentCalories || 0) + cals,
        macros: {
          protein: (userData.macros?.protein || 0) + p,
          carbs: (userData.macros?.carbs || 0) + c,
          fats: (userData.macros?.fats || 0) + f
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const swaps = [
    {
      standard: { name: 'Fries', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAq8N0SQ_PB5pB4Kj0Oo7AGURY0e5KOD8jwv_EFTXQN1OcQy7k6wOvvA-fonuwC-epDoID8pAwZo5ufnDibjLT1Weic-81sxmttEZoOnW1tLkOdvMmL_W9VM9UjzXgtLE5fBxkvLTKANYMvSjx4AZmKMRcyk66xvBHaokMr9T-S1bAV35JTsjkdaolrQFEASq-8SKHhzdOj6p6DuRv1SZNjGXLCquMzmu1xnrwtt9DJRtaXW5-zDvTIPmZCF15b39ZM1hCOYXa8AvY' },
      better: { name: 'Broccolini', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBdusDVAQCPQBiGYN4L8kuCHFw-2Q04pHS9jdp0_aRlW6nKpSTMDgcBg-iXtJ_VzAsGMUXQ_xwX9ouOa1JQDYvTXGAHagXMmNZrZJMUm4AzdQNfoCMYHx9-Zad5kt3gY61FoVibIPVfuxQcTb1XuB-WyCamFTY__X2vP2NPkl-RISNfbRZD8RcieCOBSlNgMGueh52AhHCsJD1dL2XxxShq8KAdXC03Zv9bj-rpn6FAHefAI0HHTq-uZ9co-o3EDcEM_JAuuMf_Ed0' }
    },
    {
      standard: { name: 'Cola', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC59r5FhGX7EemyIalQNOr5NXj2mxkdpf-KOcr5YGkxbaSk-qDHhtctdvJfisrLrmx2RV2QXfhCsohRIOg_GO7Mxh1a_K0fS4CSx6ceX5Nv6O6nSZqYqpcWP0zduAZpW3Xd9fojtaw8k0Y_LghD5kTnA0SIY2gK9ryVxOG82uLdiPYwuCUODKvIGLFbzDa5-_9W8ZRHE56vCsljgh8S1wAsGqbyCqPBJuu5pBU-fhQ3CJGCuicILBEu-rMJKcaf3S8r-0jZOXMCqjg' },
      better: { name: 'Kombucha', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHpQtfortPeP12HHFa1SACX-4Glf3iDfOVbu5SAxALUHi51NHbso2bvnEszSYULXyc9XTOjOX9DqWf1HLfkbtLvv4to5P1d_gvd-BMi5yFrSBfu8o1Sis0OLb8lzN8Wmos-waXFOZVtsFHJ-eljVfkfZIFTlEBJFk1ZATpz52mPk5yssE5pan1KtLpBoMKwsFKISk4iV-S4U_-hOfIPazufx5RvsmQCrwIQ9zBEyNqCo9C2wQeYPao7P9PDqcB3WVS4SxJUPnzc6w' }
    }
  ];

  const calorieProgress = Math.min(((userData?.currentCalories || 0) / (userData?.dailyCalorieGoal || 2000)) * 100, 100);

  return (
    <div className="space-y-10 pb-12">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl md:text-5xl font-black text-on-surface tracking-tighter mb-2">Nutrition Intelligence</h1>
          <p className="text-on-surface-variant font-medium">Personalized insights for your culinary journey.</p>
        </div>
        <button 
          onClick={() => logMeal(450, 25, 40, 15)}
          className="bg-primary text-on-primary px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:scale-105 transition-transform shadow-lg shadow-primary/20"
        >
          <Plus className="h-5 w-5" />
          Log Meal
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Calorie Progress & Macros */}
        <div className="md:col-span-8 space-y-6">
          <section className="bg-surface-container-lowest rounded-xl p-8 shadow-sm">
            <div className="flex justify-between items-end mb-6">
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">Daily Fueling</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black text-primary">{userData?.currentCalories || 0}</span>
                  <span className="text-on-surface-variant font-medium">/ {userData?.dailyCalorieGoal || 2000} kcal</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-secondary font-bold">{Math.round(calorieProgress)}% Reached</span>
              </div>
            </div>
            <div className="w-full h-4 bg-surface-container-high rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${calorieProgress}%` }}
                className="h-full bg-gradient-to-r from-primary to-primary-dim rounded-full"
              />
            </div>

            {/* Macro Visualization */}
            <div className="grid grid-cols-3 gap-8 mt-10">
              {macros.map((m) => (
                <div key={m.label} className="flex flex-col items-center">
                  <div className="relative w-20 h-20 flex items-center justify-center mb-3">
                    <svg className="w-full h-full -rotate-90">
                      <circle className="text-surface-container" cx="40" cy="40" fill="transparent" r="34" stroke="currentColor" strokeWidth="8"></circle>
                      <motion.circle 
                        initial={{ strokeDashoffset: 213 }}
                        animate={{ strokeDashoffset: m.offset }}
                        className={m.color} 
                        cx="40" cy="40" fill="transparent" r="34" stroke="currentColor" strokeDasharray="213" strokeWidth="8"
                      ></motion.circle>
                    </svg>
                    <span className="absolute text-xs font-bold">{m.value}</span>
                  </div>
                  <span className="text-sm font-bold text-on-surface">{m.label}</span>
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">{m.goal} of goal</span>
                </div>
              ))}
            </div>
          </section>

          {/* Swap & Save */}
          <section className="space-y-4">
            <div className="flex justify-between items-center px-2">
              <h2 className="text-2xl font-bold text-on-surface">Swap & Save</h2>
              <button className="text-primary font-bold text-sm flex items-center gap-1">
                View All <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {swaps.map((swap, i) => (
                <div key={i} className="bg-surface-container-low p-4 rounded-xl flex gap-4 items-center">
                  <div className="flex-1 relative">
                    <img src={swap.standard.image} alt={swap.standard.name} className="w-full h-24 object-cover rounded-lg opacity-40 grayscale" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 flex flex-col justify-center items-center">
                      <span className="text-[10px] font-black uppercase tracking-tighter text-error bg-on-error px-2 py-0.5 rounded-full mb-1">Standard</span>
                      <span className="text-sm font-bold text-on-surface">{swap.standard.name}</span>
                    </div>
                  </div>
                  <div className="bg-surface-container-highest p-2 rounded-full">
                    <ArrowLeftRight className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 relative border-2 border-primary/20 rounded-xl overflow-hidden">
                    <img src={swap.better.image} alt={swap.better.name} className="w-full h-24 object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/20 flex flex-col justify-center items-center">
                      <span className="text-[10px] font-black uppercase tracking-tighter text-on-primary bg-primary px-2 py-0.5 rounded-full mb-1">Better</span>
                      <span className="text-sm font-bold text-white">{swap.better.name}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="md:col-span-4 space-y-6">
          {/* Smart Nudges */}
          <section className="bg-secondary-container rounded-xl p-6 relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="h-4 w-4 text-secondary fill-secondary" />
                <h3 className="font-black text-on-secondary-container uppercase tracking-widest text-[10px]">Smart Nudges</h3>
              </div>
              <ul className="space-y-4">
                <li className="bg-white/40 backdrop-blur-sm p-4 rounded-xl border-l-4 border-secondary">
                  <p className="text-sm font-bold text-on-secondary-container mb-1">Sodium Alert</p>
                  <p className="text-xs text-on-secondary-container/80 leading-relaxed">You've exceeded your daily sodium goal. Try a low-sodium Poke bowl for dinner.</p>
                </li>
                <li className="bg-white/40 backdrop-blur-sm p-4 rounded-xl border-l-4 border-primary">
                  <p className="text-sm font-bold text-on-secondary-container mb-1">Hydration Lag</p>
                  <p className="text-xs text-on-secondary-container/80 leading-relaxed">Your energy levels might be low. You're 3 glasses behind your water target.</p>
                </li>
              </ul>
            </div>
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-secondary/10 rounded-full blur-2xl"></div>
          </section>

          {/* Personal Food Profile */}
          <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
            <h3 className="font-bold text-on-surface mb-4 flex items-center gap-2">
              <UserSearch className="h-5 w-5 text-primary" />
              Food Profile
            </h3>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold uppercase text-on-surface-variant mb-2 tracking-wider">Top Preferences</p>
                <div className="flex flex-wrap gap-2">
                  {(userData?.dietaryPreferences || ['Plant-Based', 'Low Spice', 'High Protein']).map((p: string) => (
                    <span key={p} className="px-3 py-1 bg-surface-container-high rounded-full text-[10px] font-bold text-on-surface">{p}</span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-on-surface-variant mb-2 tracking-wider">Ordering Habits</p>
                <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-lg">
                  <span className="text-xs font-bold">Lunch Window</span>
                  <span className="text-xs text-primary font-bold">12:30 PM - 1:15 PM</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-lg mt-2">
                  <span className="text-xs font-bold">Avg. Cal / Meal</span>
                  <span className="text-xs text-primary font-bold">{Math.round((userData?.currentCalories || 0) / 3)} kcal</span>
                </div>
              </div>
            </div>
            <button className="w-full mt-6 py-2 border border-outline-variant rounded-lg text-xs font-bold text-on-surface-variant hover:bg-surface-container-low transition-colors">
              Edit Diet Goals
            </button>
          </section>
        </div>
      </div>

      {/* Health Assistant CTA */}
      <section className="mt-10 bg-primary rounded-2xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
        <div className="relative z-10">
          <h2 className="text-white text-3xl font-black mb-2 italic">Need a custom plan?</h2>
          <p className="text-on-primary/80 max-w-md font-medium">
            Ask BiteAssistant to generate a weekly group-friendly menu based on your collective nutritional needs.
          </p>
        </div>
        <div className="flex gap-4 relative z-10">
          <button className="px-8 py-4 bg-white text-primary font-black rounded-xl hover:scale-105 transition-transform shadow-xl shadow-black/10 flex items-center gap-2">
            <Brain className="h-5 w-5" />
            Launch BiteAssistant
          </button>
        </div>
        <div className="absolute right-0 top-0 w-64 h-64 bg-primary-dim rounded-full translate-x-1/2 -translate-y-1/2 opacity-50"></div>
      </section>
    </div>
  );
}
