import { ShoppingBasket, Lock, Sparkles, Leaf, AlertTriangle, Info, ChevronRight, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';
import { useEffect, useState } from 'react';
import { db, doc, onSnapshot, updateDoc, handleFirestoreError, OperationType, collection, query, where } from '../firebase';

export default function GroupOrdersScreen() {
  const { user, userData } = useFirebase();
  const [activeOrder, setActiveOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // For demo, find the most recent active group order the user is part of
    const q = query(collection(db, 'groupOrders'), where('status', '==', 'active'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Find order where user is a participant
      const myOrder = orders.find((o: any) => o.participants.some((p: any) => p.uid === user.uid));
      setActiveOrder(myOrder || null);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'groupOrders');
    });

    return () => unsubscribe();
  }, [user]);

  const addItemToCart = async () => {
    if (!activeOrder || !user) return;
    
    const newItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'Margherita Pizza',
      description: 'Extra basil, thin crust',
      price: 18.50,
      quantity: 1,
      image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBSAws16oRT-DF0IFE8uY_eFmTTeZhDaHbhU73bk3JsaIOsKP-YEZZNMQGyu9u8uXXkDPFp6AvqLdkukDpiXkbT_P4BAt7av8B0StM-JvsEt_ft9uvJD4nIQIezojVg1oCjt1KfPgYebOlARwshJ9aRU7YbraqkbaJVkii3Q4_wCkIMTXxYiyN4-mOQXugCQQE-Ym3dOT50N1mu7OGyQgK4Dc6Dggv30VyrlS-s_e08bj5bAR6GHE6Ut4GI1nR-MI6T785l92pxaoI'
    };

    const updatedParticipants = activeOrder.participants.map((p: any) => {
      if (p.uid === user.uid) {
        return { ...p, items: [...(p.items || []), newItem] };
      }
      return p;
    });

    try {
      await updateDoc(doc(db, 'groupOrders', activeOrder.id), {
        participants: updatedParticipants
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `groupOrders/${activeOrder.id}`);
    }
  };

  const lockOrder = async () => {
    if (!activeOrder) return;
    try {
      await updateDoc(doc(db, 'groupOrders', activeOrder.id), {
        status: 'locked'
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `groupOrders/${activeOrder.id}`);
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!activeOrder) {
    return (
      <div className="h-96 flex flex-col items-center justify-center text-center space-y-4">
        <div className="bg-surface-container-low p-6 rounded-full">
          <ShoppingBasket className="h-12 w-12 text-on-surface-variant/30" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-on-surface">No Active Group Order</h3>
          <p className="text-on-surface-variant">Start a new group order from the Explore screen to collaborate with friends.</p>
        </div>
      </div>
    );
  }

  const totalAmount = activeOrder.participants.reduce((acc: number, p: any) => {
    return acc + (p.items || []).reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
  }, 0);

  return (
    <div className="space-y-8 pb-12">
      {/* Collaborative Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <nav className="flex items-center gap-2 text-on-surface-variant text-sm font-medium mb-4">
            <span>Group Orders</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-primary font-bold italic">Session #{activeOrder.sessionCode}</span>
          </nav>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-on-surface">{activeOrder.restaurantName}</h2>
          <div className="flex items-center gap-4 pt-2">
            <div className="flex -space-x-3">
              {activeOrder.participants.map((p: any) => (
                <img 
                  key={p.uid}
                  src={p.photoURL || `https://i.pravatar.cc/150?u=${p.uid}`}
                  alt={p.name}
                  className="w-10 h-10 rounded-full border-4 border-surface object-cover"
                />
              ))}
            </div>
            <span className="text-on-surface-variant font-medium text-sm px-3 py-1 bg-surface-container rounded-full">
              {activeOrder.participants.length} participants active
            </span>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={lockOrder}
            disabled={activeOrder.status === 'locked'}
            className="px-6 py-3 bg-surface-container-highest text-on-surface font-bold rounded-xl hover:bg-surface-variant transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {activeOrder.status === 'locked' ? 'Order Locked' : 'Lock Order'}
          </button>
          <button className="px-8 py-3 bg-gradient-to-r from-primary to-primary-dim text-on-primary font-bold rounded-xl shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
            Checkout (${totalAmount.toFixed(2)})
          </button>
        </div>
      </header>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Real-time Group Cart */}
        <section className="lg:col-span-8 bg-surface-container-low rounded-3xl p-6 md:p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold flex items-center gap-3">
              <ShoppingBasket className="h-6 w-6 text-primary" />
              Group Cart
            </h3>
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-on-surface-variant animate-pulse">Live Syncing...</span>
              <button 
                onClick={addItemToCart}
                className="p-2 bg-primary text-on-primary rounded-full hover:scale-110 transition-transform"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          <div className="space-y-8">
            {activeOrder.participants.map((p: any) => (
              <div key={p.uid} className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-on-surface-variant opacity-80 pl-2">
                  <span className={`w-2 h-2 rounded-full ${p.uid === user?.uid ? 'bg-primary' : 'bg-tertiary'}`}></span>
                  {p.name} {p.uid === user?.uid ? '(You)' : ''} added:
                </div>
                {(p.items || []).length > 0 ? p.items.map((item: any) => (
                  <motion.div 
                    key={item.id}
                    whileHover={{ x: 4 }}
                    className={`bg-surface-container-lowest p-4 rounded-xl flex items-center gap-4 transition-all ${p.uid === user?.uid ? 'border-2 border-primary/10' : ''}`}
                  >
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-20 h-20 rounded-lg object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1">
                      <h4 className="font-bold text-lg">{item.name}</h4>
                      <p className="text-sm text-on-surface-variant italic">{item.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary text-lg">${item.price.toFixed(2)}</p>
                      <p className="text-xs text-on-surface-variant">{item.quantity}x Unit{item.quantity > 1 ? 's' : ''}</p>
                    </div>
                  </motion.div>
                )) : (
                  <p className="text-xs text-on-surface-variant italic pl-6">No items added yet.</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Sidebar Panels */}
        <div className="lg:col-span-4 space-y-6">
          {/* AI Optimization Panel */}
          <section className="bg-primary text-on-primary rounded-3xl p-6 relative overflow-hidden shadow-xl shadow-primary/10">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4 bg-on-primary/10 w-fit px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest">
                <Sparkles className="h-3 w-3 fill-on-primary" />
                Bite Optimizer
              </div>
              <h3 className="text-xl font-bold mb-2">Save $12.00 on this order!</h3>
              <p className="text-sm opacity-80 mb-6 leading-relaxed">
                We noticed you're ordering multiple Italian mains. Switch to the <span className="font-bold">'Family Combo'</span> to get a free appetizer and a discount.
              </p>
              <button className="w-full py-3 bg-on-primary text-primary font-bold rounded-xl hover:bg-white transition-colors">
                Apply Deal
              </button>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-primary-dim rounded-full blur-3xl opacity-50"></div>
          </section>

          {/* Group Preferences */}
          <section className="bg-surface-container-low rounded-3xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <ShoppingBasket className="h-5 w-5 text-secondary" />
              Group Constraints
            </h3>
            <div className="space-y-4">
              <div className="bg-surface-container-lowest p-4 rounded-xl flex items-start gap-3">
                <Leaf className="h-5 w-5 text-tertiary mt-0.5 fill-tertiary" />
                <div>
                  <p className="font-bold text-sm">Dietary Match</p>
                  <p className="text-xs text-on-surface-variant leading-tight">3 participants are Vegetarian. We've highlighted compatible menu items.</p>
                </div>
              </div>
              <div className="bg-surface-container-lowest p-4 rounded-xl flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-error mt-0.5 fill-error" />
                <div>
                  <p className="font-bold text-sm">Allergy Alert</p>
                  <p className="text-xs text-on-surface-variant leading-tight">1 Gluten Allergy (Julia). Avoid ordering the "Garlic Bread" for the table.</p>
                </div>
              </div>
            </div>
          </section>

          {/* Shared Costs Summary */}
          <section className="bg-surface-container-high rounded-3xl p-6">
            <h3 className="font-bold text-on-surface-variant text-[10px] uppercase tracking-wider mb-4">Cost Breakdown</h3>
            <div className="space-y-2 mb-6">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span className="font-medium">${totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Delivery & Fees</span>
                <span className="font-medium">$4.50</span>
              </div>
              <div className="flex justify-between text-sm text-primary font-bold">
                <span>Potential Savings</span>
                <span>-$12.00</span>
              </div>
            </div>
            <div className="pt-4 border-t border-outline-variant/20 flex justify-between items-end">
              <div>
                <p className="text-[10px] opacity-60 font-bold uppercase tracking-wider">Estimated Per Person</p>
                <p className="text-2xl font-black">${activeOrder.participants.length > 0 ? ((totalAmount + 4.50 - 12.00) / activeOrder.participants.length).toFixed(2) : '0.00'}</p>
              </div>
              <Info className="h-5 w-5 text-on-surface-variant" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
