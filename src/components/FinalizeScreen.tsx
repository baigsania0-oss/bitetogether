import { Sparkles, CheckCircle, ArrowRight, ShieldCheck, Apple, CreditCard, QrCode, Zap, Leaf, ShoppingBasket } from 'lucide-react';
import { motion } from 'motion/react';
import { useFirebase } from '../context/FirebaseContext';
import { useEffect, useState } from 'react';
import { db, doc, onSnapshot, updateDoc, handleFirestoreError, OperationType, collection, query, where } from '../firebase';

export default function FinalizeScreen() {
  const { user, userData } = useFirebase();
  const [activeOrder, setActiveOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'groupOrders'), where('status', 'in', ['active', 'locked']));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const myOrder = orders.find((o: any) => o.participants.some((p: any) => p.uid === user.uid));
      setActiveOrder(myOrder || null);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'groupOrders');
    });

    return () => unsubscribe();
  }, [user]);

  const completeOrder = async () => {
    if (!activeOrder || !user || !userData) return;
    
    try {
      // Update order status
      await updateDoc(doc(db, 'groupOrders', activeOrder.id), {
        status: 'completed'
      });

      // Update user calories (demo: add 600 kcal)
      await updateDoc(doc(db, 'users', user.uid), {
        currentCalories: (userData.currentCalories || 0) + 600
      });

      alert('Order completed! 600 kcal added to your daily log.');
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
          <h3 className="text-2xl font-bold text-on-surface">No Order to Finalize</h3>
          <p className="text-on-surface-variant">Join or start a group order to see the final summary here.</p>
        </div>
      </div>
    );
  }

  const totalAmount = activeOrder.participants.reduce((acc: number, p: any) => {
    return acc + (p.items || []).reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);
  }, 0);

  return (
    <div className="space-y-8 pb-12">
      <header className="mb-10 mt-6">
        <div className="inline-flex items-center gap-2 bg-secondary-container text-on-secondary-container px-4 py-2 rounded-full mb-4">
          <Sparkles className="h-3 w-3 fill-on-secondary-container" />
          <span className="text-[10px] font-bold tracking-wide uppercase">AI Optimized</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-on-surface mb-2">Finalize Your Table</h1>
        <p className="text-on-surface-variant max-w-xl">
          Your group order for <span className="font-bold text-primary">{activeOrder.restaurantName}</span> is ready. We've applied healthy swaps to ensure your bistro experience is as nourishing as it is delicious.
        </p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Left Column */}
        <div className="xl:col-span-8 space-y-8">
          {/* Order Summary */}
          <section className="bg-surface-container-low rounded-xl p-6 md:p-8">
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-2xl font-bold tracking-tight">Order Summary</h2>
              <span className="text-on-surface-variant text-sm font-medium">{activeOrder.participants.length} People • {activeOrder.participants.reduce((acc: number, p: any) => acc + (p.items || []).length, 0)} Items</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeOrder.participants.map((p: any) => (
                <div key={p.uid} className={`bg-surface-container-lowest p-5 rounded-md shadow-sm border-l-4 ${p.uid === user?.uid ? 'border-primary' : 'border-secondary'}`}>
                  <div className="flex items-center gap-3 mb-4">
                    <img src={p.photoURL || `https://i.pravatar.cc/150?u=${p.uid}`} alt={p.name} className="h-10 w-10 rounded-full" />
                    <div>
                      <p className="font-bold text-on-surface">{p.name}'s Selection</p>
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                        {(p.items || []).length} Items • ${(p.items || []).reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {(p.items || []).map((item: any) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.name}</span>
                        <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    {p.uid === user?.uid && (p.items || []).length > 0 && (
                      <div className="flex items-center gap-2 text-[10px] text-primary font-bold bg-primary/10 px-2 py-1 rounded-full w-fit uppercase tracking-wider">
                        <CheckCircle className="h-3 w-3" />
                        Healthy Swap: Multi-grain base
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bill Split */}
          <section className="bg-surface-container-low rounded-xl p-6 md:p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
              <h2 className="text-2xl font-bold tracking-tight">Intelligent Bill Split</h2>
              <div className="bg-surface-container-highest p-1 rounded-full flex gap-1">
                <button className="px-6 py-2 rounded-full bg-surface-container-lowest text-primary font-bold text-sm shadow-sm">By Item</button>
                <button className="px-6 py-2 rounded-full text-on-surface-variant font-medium text-sm hover:bg-surface-container-low transition-colors">Equal Split</button>
              </div>
            </div>
            
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-4">Shared Items</p>
                <div className="bg-surface-container-lowest rounded-md p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-tertiary-container/20 p-2 rounded-lg">
                      <Zap className="h-5 w-5 text-tertiary fill-tertiary" />
                    </div>
                    <div>
                      <p className="font-bold text-on-surface">Large Sparking Water (Shared)</p>
                      <p className="text-xs text-on-surface-variant">Split by all participants</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">$12.00</p>
                    <p className="text-xs text-primary font-bold">${(12 / activeOrder.participants.length).toFixed(2)} each</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Reimbursement Flow</p>
                  <div className="bg-surface/50 p-6 rounded-md border border-outline-variant/15 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-2 text-primary">
                      <ShieldCheck className="h-5 w-5" />
                      <span className="font-bold text-sm">Secure Transaction</span>
                    </div>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Payments are processed individually. The primary payer will be the restaurant, and everyone else will settle their share through the app instantly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="xl:col-span-4 sticky top-24 space-y-6">
          <div className="bg-surface-container-low rounded-xl p-6 shadow-xl shadow-primary/5">
            <div className="bg-surface-container-lowest rounded-md p-5 mb-6 text-center">
              <CheckCircle className={`h-10 w-10 mx-auto mb-2 ${activeOrder.status === 'locked' ? 'text-primary' : 'text-on-surface-variant/30'}`} />
              <h3 className="font-bold text-xl mb-1">{activeOrder.status === 'locked' ? 'Table Locked' : 'Table Active'}</h3>
              <p className="text-xs text-on-surface-variant px-4">
                {activeOrder.status === 'locked' ? 'Your order is optimized and ready for checkout!' : 'Waiting for participants to lock their choices...'}
              </p>
            </div>
            
            <div className="space-y-3 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Subtotal</span>
                <span className="font-medium">${totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Service Fee</span>
                <span className="font-medium">$12.00</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-on-surface-variant">Delivery</span>
                <span className="font-medium text-primary font-bold">FREE</span>
              </div>
              <div className="pt-3 border-t border-outline-variant/15 flex justify-between items-end">
                <span className="font-bold text-lg">Total Due</span>
                <span className="font-black text-2xl text-on-surface">${(totalAmount + 12).toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-4">
              <button 
                onClick={completeOrder}
                className="w-full h-14 bg-gradient-to-r from-primary to-primary-dim text-on-primary rounded-xl font-bold flex items-center justify-center gap-3 hover:opacity-90 transition-opacity"
              >
                <CreditCard className="h-5 w-5" />
                Complete Order & Pay
              </button>
              <div className="flex items-center gap-4">
                <div className="h-px bg-outline-variant/20 flex-1"></div>
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">or other methods</span>
                <div className="h-px bg-outline-variant/20 flex-1"></div>
              </div>
              <button className="w-full h-12 bg-surface-container-highest text-on-surface font-bold rounded-xl flex items-center justify-center gap-3 hover:bg-surface-container-high transition-colors">
                <QrCode className="h-5 w-5" />
                UPI & Net Banking
              </button>
            </div>
            <p className="text-[10px] text-center text-on-surface-variant mt-6 px-8 leading-normal">
              By clicking checkout, you agree to BiteTogether's Terms of Service and Privacy Policy.
            </p>
          </div>

          <div className="bg-secondary-container rounded-xl p-6 relative overflow-hidden group">
            <div className="relative z-10">
              <h4 className="font-bold text-on-secondary-container mb-2 flex items-center gap-2">
                <Zap className="h-4 w-4 text-secondary fill-secondary" />
                Smart Savings
              </h4>
              <p className="text-xs text-on-secondary-container opacity-80 leading-relaxed">
                We saved the group <span className="font-bold">420 calories</span> and <span className="font-bold">$8.50</span> today by suggesting bundle-swaps and seasonal substitutes.
              </p>
            </div>
            <div className="absolute -bottom-4 -right-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
              <Leaf className="h-24 w-24 text-on-secondary-container" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
