import {CheckCircle2, X} from 'lucide-react';
import {MotionConfig} from 'motion/react';
import {useState} from 'react';
import {PACKAGES} from './data/packages';
import {useRoteraStore} from './state/useRoteraStore';
import type {CartItem, CategoryId} from './types/rotera';
import {AuthPage} from './components/AuthPage';
import {CartDrawer} from './components/CartDrawer';
import {CatalogSection} from './components/CatalogSection';
import {CheckoutModal, type CheckoutSession} from './components/CheckoutModal';
import {Footer} from './components/Footer';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {NotificationDrawer} from './components/NotificationDrawer';
import {OrdersModal} from './components/OrdersModal';
import {ProductDetailModal, type DetailTarget} from './components/ProductDetailModal';
import {ReferenceModal} from './components/ReferenceModal';
import {SupportCenterModal, type SupportTab} from './components/SupportCenterModal';

export function App() {
  const store = useRoteraStore();
  const {user, cart, wishlist, orders, notifications, supportChats} = store.state;

  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [detailTarget, setDetailTarget] = useState<DetailTarget>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutSession, setCheckoutSession] = useState<CheckoutSession | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  const [refOpen, setRefOpen] = useState(false);
  const [refTab, setRefTab] = useState<'size' | 'color' | 'terms'>('size');

  const [supportOpen, setSupportOpen] = useState(false);
  const [supportTab, setSupportTab] = useState<SupportTab>('return');
  const [supportOrderId, setSupportOrderId] = useState<string | undefined>(undefined);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 4500);
  };

  if (!user) {
    return (
      <MotionConfig reducedMotion="user">
        <AuthPage
          onLoginEmail={store.loginWithEmail}
          onRegister={store.registerAccount}
          onLoginGoogle={store.loginWithGoogle}
        />
      </MotionConfig>
    );
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const handleAddToCart = (item: Omit<CartItem, 'id' | 'quantity'>, qty: number) => {
    store.addToCart(item, qty);
    showToast(`${item.name} ditambahkan ke keranjang.`);
  };

  const handleDirectCheckout = (item: Omit<CartItem, 'id' | 'quantity'>, qty: number) => {
    const directItem: CartItem = {
      ...item,
      id: `direct-${item.refId}-${Date.now()}`,
      quantity: qty,
    };
    setCheckoutSession({source: 'direct', items: [directItem]});
  };

  const scrollToCatalog = (category?: CategoryId) => {
    if (category) setSelectedCategory(category);
    document.getElementById('katalog')?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-canvas text-navy">
        <Header
          user={user}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q.trim()) {
              document.getElementById('katalog')?.scrollIntoView({behavior: 'smooth'});
            }
          }}
          cartCount={cartCount}
          unreadNotifications={unreadNotifications}
          onOpenCart={() => setCartOpen(true)}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenSupport={() => {
            setSupportTab('return');
            setSupportOrderId(undefined);
            setSupportOpen(true);
          }}
          onOpenReference={(tab = 'size') => {
            setRefTab(tab);
            setRefOpen(true);
          }}
          onOpenOrders={() => setOrdersOpen(true)}
          onSelectPaketan={() => scrollToCatalog('paketan')}
          onLogout={store.logout}
        />

        <main className="flex-1">
          <HeroSection
            featuredPackage={PACKAGES[0]}
            onExploreCatalog={() => scrollToCatalog('all')}
            onOpenPackage={(pkg) => setDetailTarget({kind: 'package', pkg})}
            onOpenReference={(tab) => {
              setRefTab(tab);
              setRefOpen(true);
            }}
          />

          <CatalogSection
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            wishlist={wishlist}
            onToggleWishlist={store.toggleWishlist}
            onSelectProduct={(product) => setDetailTarget({kind: 'product', product})}
            onSelectPackage={(pkg) => setDetailTarget({kind: 'package', pkg})}
          />
        </main>

        <Footer
          onOpenReference={(tab) => {
            setRefTab(tab);
            setRefOpen(true);
          }}
          onOpenSupport={(tab) => {
            setSupportTab(tab);
            setSupportOrderId(undefined);
            setSupportOpen(true);
          }}
          onResetDemo={() => {
            store.resetDemoData();
            showToast('Data demo berhasil direset ke kondisi awal.');
          }}
        />

        <ProductDetailModal
          target={detailTarget}
          onClose={() => setDetailTarget(null)}
          onOpenSizeGuide={() => {
            setRefTab('size');
            setRefOpen(true);
          }}
          onAddToCart={handleAddToCart}
          onDirectCheckout={handleDirectCheckout}
        />

        <CartDrawer
          open={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={store.updateCartQuantity}
          onRemove={store.removeFromCart}
          onCheckout={() => setCheckoutSession({source: 'cart', items: cart})}
        />

        <CheckoutModal
          session={checkoutSession}
          user={user}
          onClose={() => setCheckoutSession(null)}
          onCreateOrder={store.placeOrder}
          onConfirmPayment={store.confirmPayment}
          onOpenOrders={() => setOrdersOpen(true)}
          onOpenSupport={() => {
            setSupportTab('return');
            setSupportOrderId(undefined);
            setSupportOpen(true);
          }}
          onNotifyToast={showToast}
        />

        <NotificationDrawer
          open={notificationsOpen}
          notifications={notifications}
          onClose={() => setNotificationsOpen(false)}
          onMarkAllRead={store.markAllNotificationsRead}
        />

        <OrdersModal
          open={ordersOpen}
          orders={orders}
          onClose={() => setOrdersOpen(false)}
          onResumePayment={(order) =>
            setCheckoutSession({source: 'direct', items: order.items, resumeOrder: order})
          }
          onCancelOrder={store.cancelOrder}
          onOpenSupportForOrder={(orderId) => {
            setSupportTab('return');
            setSupportOrderId(orderId);
            setSupportOpen(true);
          }}
        />

        <ReferenceModal
          open={refOpen}
          activeTab={refTab}
          onTabChange={setRefTab}
          onClose={() => setRefOpen(false)}
        />

        <SupportCenterModal
          open={supportOpen}
          initialTab={supportTab}
          initialOrderId={supportOrderId}
          orders={orders}
          sellerMessages={supportChats.seller}
          priorityMessages={supportChats.priority}
          onClose={() => setSupportOpen(false)}
          onSubmitReturnRefund={store.submitReturnRefundRequest}
          onSendMessage={store.sendSupportMessage}
          onNotifyToast={showToast}
        />

        {/* Live Polite Toast Notification */}
        <div aria-live="polite" className="fixed bottom-5 right-5 z-50 max-w-sm">
          {toast && (
            <div className="rounded-2xl bg-navy text-cream shadow-xl border border-white/15 px-4 py-3 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-sage shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm leading-snug flex-1">{toast}</p>
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Tutup pemberitahuan"
                className="text-blue hover:text-surface cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}

export default App;
