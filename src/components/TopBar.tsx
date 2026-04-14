import { Search, Bell, ShoppingBasket, ChevronDown } from 'lucide-react';

export default function TopBar() {
  return (
    <header className="fixed top-0 right-0 left-0 md:left-64 z-40 h-16 bg-surface/80 backdrop-blur-md flex justify-between items-center px-6 border-b border-outline-variant/10">
      <div className="flex-1 max-w-xl">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-on-surface-variant/60" />
          <input
            type="text"
            placeholder="Search brands, dishes, or cuisines..."
            className="w-full pl-10 pr-4 py-2 bg-surface-container-highest border-none rounded-md text-sm focus:ring-2 focus:ring-primary/20 focus:bg-surface-container-lowest transition-all outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-4 ml-6">
        <div className="hidden sm:flex flex-col items-end mr-2">
          <span className="text-[10px] text-on-surface-variant leading-none font-bold uppercase tracking-wider">Delivering To</span>
          <span className="text-xs text-primary font-bold flex items-center gap-1">
            Home, Seattle <ChevronDown className="h-3 w-3" />
          </span>
        </div>
        
        <button className="p-2 text-on-surface hover:bg-surface-variant/50 rounded-full transition-colors relative">
          <Bell className="h-5 w-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-error rounded-full border-2 border-surface"></span>
        </button>
        
        <button className="p-2 text-on-surface hover:bg-surface-variant/50 rounded-full transition-colors">
          <ShoppingBasket className="h-5 w-5" />
        </button>
        
        <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-primary/20">
          <img
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDe-CIgWgs-8eDKGngp2kpdGVje2VMh3LmI5UlS8Utfm6DtNho6OKbZnSn-WTowtiAtpfhiHe48OMgMW_4S566_Q0fMqxSStA1TG-1w0wXBhR8DwbQOwa8KSVWVpH4xv0aoIneGxx7vMh69JWbRLIJ3Kv_zCuTFUGRbFEywcjdtCt-eMFqj3gYarMGUty2KPdpsAJNuM7LNJ5XUAYViEpDyu5YY4uJdNtCyi7150_QmoyjrPv01evdm5Xean3GiP5dC1io7fii7g40"
            alt="User"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </header>
  );
}
