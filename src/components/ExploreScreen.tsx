import { CloudRain, ArrowRight, Star, Clock, Plus, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';
import { useEffect, useState } from 'react';
import { db, collection, onSnapshot, query, where, addDoc, serverTimestamp, handleFirestoreError, OperationType } from '../firebase';

export default function ExploreScreen() {
  const { user, userData } = useFirebase();
  const [activeGroups, setActiveGroups] = useState<any[]>([]);
  const filters = ['Gluten Free', 'Plant Based', 'High Protein', 'Dairy Free', 'Halal', 'Keto'];
  
  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'groupOrders'), where('status', '==', 'active'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const groups = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setActiveGroups(groups);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'groupOrders');
    });

    return () => unsubscribe();
  }, [user]);

  const startNewGroup = async () => {
    if (!user) return;
    try {
      const sessionCode = Math.floor(1000 + Math.random() * 9000).toString();
      await addDoc(collection(db, 'groupOrders'), {
        sessionCode,
        restaurantName: 'The Green Table', // Default for demo
        status: 'active',
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        participants: [
          {
            uid: user.uid,
            name: user.displayName,
            photoURL: user.photoURL,
            items: []
          }
        ]
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'groupOrders');
    }
  };

  const restaurants = [
    {
      id: '1',
      name: 'The Green Table',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDRBzUwdepiDoDVo6gEEYtRtO4cSfOnoe45M7PX4ahR5C_gNS-DDkpQ3jsNH3DJAbsH3iPUnbpUx1_kcoxsUTyFmTevnLKLgRI-lmoD-H6009P8yFnYuq_imhfOsdpLpdgrH6_XwrQ2t5gY8U37TPwVi2GUoTNWypLirvdYtsUHqt6ExSy1wpJ2LQ1zy2NIvqWzaPlw05VY2sTwnHAG2X-4eFAl6tTGLAFvLjSQtCP_pO-InvstHjsJtdsqmz1NpHImk2Kx6HMUkw8',
      rating: 4.9,
      time: '20-30 min',
      tags: ['Organic', 'Vegan Friendly', 'Low Sodium'],
      badge: 'Healthy Choice'
    },
    {
      id: '2',
      name: 'Sushi Zen Master',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDhP_q5LyMtzhk7Z3LndLh4eCHcrcvgP3NE53wzKBizUYoWAu4RG81-855-_NT2J_lcR8kJcLRYRxsJlELlHusVremsGhzOr3hxDhaxbepx-fvbRnvSYiO2liZr-i1O3VPSbVc02tk7075M5XJcYCDJQBv1yOxfrOQHqlHDtbc_yPxaYqwnEb0xQzXzRbl-A9cOYvOBFvSt0-0IzZARzrdrmdV850IZ-BbB8xLQk8xJN2tVxS4sMHDFf3gXqza1t0IRwxmaVDRdt6k',
      rating: 4.8,
      time: '15-25 min',
      tags: ['Japanese', 'Fresh Catch', 'Protein Rich']
    },
    {
      id: '3',
      name: 'Artisan Crust',
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB_OOz_eGs35Db_omZW2pgJTyHmgMbGdIigNSDCsjPcvQNTF5H9R3vvSQ0pge4e82M4i5bjM1Fe5-CEY4QNrEyzDmQKVSnpqdcEjLWkDiYa2Tly29tH2nRQOnQnxhULhz7yWLu24buJARnzKuXnknq_Rh6C1c3V3-m_BbiTmLA38jZTWoLEcU70xIBkQKOZlnJ_6sid3oF7JLKXmBewT_sjgRkXm-BghssTJ7rd_gMQAEtZrO4aB3ersP8uOMvURn1h1d7QH68w3IE',
      rating: 4.7,
      time: '25-40 min',
      tags: ['Italian', 'Sourdough', 'Keto Options'],
      badge: 'Healthy Choice'
    }
  ];

  return (
    <div className="space-y-10 pb-12">
      {/* Weather Hero */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-xl bg-surface-container-low p-8 flex flex-col md:flex-row items-center gap-8"
      >
        <div className="flex-1 space-y-4 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-surface-container-highest rounded-full text-[10px] font-bold text-primary uppercase tracking-wider">
            <CloudRain className="h-3 w-3" />
            Weather Alert: Raining in Seattle
          </div>
          <h2 className="text-4xl font-headline font-extrabold text-on-surface leading-tight">
            It's raining! How about some warm soup or a hearty stew?
          </h2>
          <p className="text-on-surface-variant max-w-md">
            The perfect weather for a bowl of comforting Ramen or slow-cooked Beef Bourguignon. We've found 12 spots nearby offering fast delivery.
          </p>
          <button className="bg-secondary-container text-on-secondary-container px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:opacity-90 transition-opacity">
            Explore Comfort Food
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="relative w-full md:w-1/2 h-64 md:h-80 -mr-12 -mb-12 rotate-3 hover:rotate-0 transition-transform duration-500">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCq6atcucq7Jr9Bgw_xgZjAkYOZj9rxs7NZZ7hbx6171RAclyrUMq8euOlAcbeUC-dj8AqWTjcmPp7RrVe6N2E8AE26ba330n0rKtlakqFYrktz5hZAZkRjPUS5RsAqim6w049U0Vf9ATFtpHwcBTqh2UYZZHGDrRUqpHN3Shl7CZM9poN0OS1_tgk0jQsn5IhlVY-Z6ZXF6u5R0-3QKzXYhpcimVmUIyTZkbxI_Zn41XPa0oo9rGRUbMVG2YTDN66imFm017z7Qv0"
            alt="Warm Soup"
            className="w-full h-full object-cover rounded-xl shadow-2xl"
            referrerPolicy="no-referrer"
          />
        </div>
      </motion.section>

      {/* Healthier Today & Active Groups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-surface-container-low rounded-xl p-6 space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <h3 className="text-2xl font-headline font-bold text-on-surface">Healthier Today</h3>
              <p className="text-sm text-on-surface-variant">AI-driven choices for your {userData?.dailyCalorieGoal || 2000} kcal goal</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-headline font-black text-primary">
                {(userData?.dailyCalorieGoal || 2000) - (userData?.currentCalories || 0)}
              </span>
              <span className="text-[10px] font-bold text-on-surface-variant block uppercase tracking-wider">kcal remaining</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-surface-container-lowest p-4 rounded-xl flex gap-4 items-center group cursor-pointer hover:bg-white/50 transition-colors">
              <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBqWQBB-7let8QFCbARcjgCcm89Yk6GA5mjI1osVwpLhWjtUTsgFo8eB9Q_LOGJbyKkeqGsext1UUej1bwDRSTlIMpQHaXrTgrfKOpsxFen1l1_eD1ms_ORgolw1ldtRy56J51lkptpsKo4TRkUN0BH66yxMJxDI87cAbW-mMQhUjkHDr-UsbHFqIaPbLGMH0qLjJl5BucXiy40hgnQen7zKm3UpIlIcL0PUvCQiDYmC5Rak4Js0kEPIMiY4rGHe4XKcvtlfi-WFAg" 
                  alt="Grain Bowl" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <h4 className="font-bold text-on-surface">Power Grain Bowl</h4>
                <p className="text-xs text-on-surface-variant">340 kcal • High Protein</p>
                <span className="inline-block mt-2 text-[10px] font-bold text-tertiary uppercase tracking-wider">Top Suggestion</span>
              </div>
            </div>
            <div className="bg-surface-container-lowest p-4 rounded-xl flex gap-4 items-center group cursor-pointer hover:bg-white/50 transition-colors">
              <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuA-OOMPPREwB0giRUVqGATZytkrjFQ8EWrZi6eNsoGF--I-7H9wzvN5kvR7bfyDBUDvI6JyrgI_kzzpgLGYBWKDFIgpqXeAcZqBzjPp7Y0xNh0651TzgD8oEibJOcAwA-5ADuAknbIziTpT98RHIKfLmApmzgu86a59vZsY7Fg3SlYK5W-lev4HeoApwmVwZ8zOqlrCR055xSx7udNUsQ1Z0ayO_XD81rcx10nF5um3ZJaWaETDT311ag6bv27argUEIVmeAGo_M-o" 
                  alt="Salmon" 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <h4 className="font-bold text-on-surface">Lemon Miso Salmon</h4>
                <p className="text-xs text-on-surface-variant">410 kcal • Omega 3s</p>
                <span className="inline-block mt-2 text-[10px] font-bold text-on-surface-variant/60 italic">AI Pick</span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-surface-container rounded-xl p-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-xl font-headline font-bold text-on-surface">Active Group Orders</h3>
            <div className="space-y-3 max-h-48 overflow-y-auto no-scrollbar">
              {activeGroups.length > 0 ? activeGroups.map(group => (
                <div key={group.id} className="bg-surface-container-lowest p-3 rounded-xl flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {group.participants.slice(0, 3).map((p: any, i: number) => (
                        <img 
                          key={i}
                          src={p.photoURL || `https://i.pravatar.cc/150?u=${p.uid}`}
                          alt={p.name}
                          className="w-8 h-8 rounded-full border-2 border-white object-cover"
                        />
                      ))}
                    </div>
                    <div>
                      <p className="text-xs font-bold">{group.restaurantName}</p>
                      <p className="text-[10px] text-on-surface-variant">Code: {group.sessionCode}</p>
                    </div>
                  </div>
                  <button className="text-primary font-bold text-xs hover:underline">Join</button>
                </div>
              )) : (
                <p className="text-xs text-on-surface-variant text-center py-4">No active groups nearby.</p>
              )}
            </div>
          </div>
          <button 
            onClick={startNewGroup}
            className="mt-6 w-full py-3 bg-primary/10 border-2 border-dashed border-primary/30 text-primary rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-primary/20 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Start New Group
          </button>
        </section>
      </div>

      {/* Featured Restaurants */}
      <section className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-2xl font-headline font-bold text-on-surface">Featured Restaurants</h3>
          <button className="text-primary font-bold text-sm flex items-center gap-1">
            View All
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map((res) => (
            <motion.div 
              key={res.id}
              whileHover={{ y: -4 }}
              className="bg-surface-container-low rounded-xl overflow-hidden group cursor-pointer transition-all"
            >
              <div className="relative h-48">
                <img 
                  src={res.image} 
                  alt={res.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                {res.badge && (
                  <div className="absolute top-4 left-4 px-3 py-1 bg-tertiary text-on-tertiary text-[10px] font-bold rounded-full uppercase tracking-tighter">
                    {res.badge}
                  </div>
                )}
                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md flex items-center gap-1">
                  <Star className="h-3 w-3 text-secondary fill-secondary" />
                  <span className="text-xs font-bold">{res.rating}</span>
                </div>
              </div>
              <div className="p-5 space-y-2">
                <div className="flex justify-between items-start">
                  <h4 className="font-headline font-bold text-lg text-on-surface">{res.name}</h4>
                  <div className="flex items-center gap-1 text-[10px] text-on-surface-variant font-medium">
                    <Clock className="h-3 w-3" />
                    {res.time}
                  </div>
                </div>
                <p className="text-sm text-on-surface-variant">{res.tags.join(' • ')}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Dietary Filters */}
      <section className="flex flex-wrap gap-3">
        {filters.map((filter, i) => (
          <button 
            key={filter}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-colors ${
              i === 0 
                ? 'bg-tertiary text-on-tertiary' 
                : 'bg-surface-variant text-on-surface-variant hover:bg-surface-container-highest'
            }`}
          >
            {filter}
          </button>
        ))}
      </section>
    </div>
  );
}
