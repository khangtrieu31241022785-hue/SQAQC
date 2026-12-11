import React, { useState } from 'react';
import { Award, CircleHelp, Flower2, Gift, PackageSearch, UserRound } from 'lucide-react';
import { Ambassador, CartItem, CustomerTab, Product, SortOption } from '../../types';
import { AmbassadorShowcase } from './AmbassadorShowcase';
import { CustomGiftRequestView } from './CustomGiftRequestView';
import { HeroBanner } from './HeroBanner';
import { OrderLookup } from './OrderLookup';
import { ProductCatalog } from './ProductCatalog';
import { FeedbackView } from './FeedbackView';
import { ProfileView } from './ProfileView';

interface CustomerViewProps {
  activeTab: CustomerTab;
  onTabChange: (tab: CustomerTab) => void;
  products: Product[];
  ambassadors: Ambassador[];
  selectedAmbassador: Ambassador | null;
  onSelectAmbassador: (amb: Ambassador | null) => void;
  loadingProducts: boolean;
  search: string;
  onSearchChange: (val: string) => void;
  category: string;
  onCategoryChange: (cat: string) => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  cartItems: CartItem[];
  onAddToCart: (product: Product) => void;
  lookupInitialPhone?: string;
  onOrderCancelled: () => Promise<void> | void;
  onGiftRequestCreated: () => Promise<void> | void;
  notify: (type: 'success' | 'error' | 'warning' | 'info', title: string, description?: string) => void;
}

export const CustomerView: React.FC<CustomerViewProps> = ({
  activeTab,
  onTabChange,
  products,
  ambassadors,
  selectedAmbassador,
  onSelectAmbassador,
  loadingProducts,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  cartItems,
  onAddToCart,
  lookupInitialPhone,
  onOrderCancelled,
  onGiftRequestCreated,
  notify,
}) => {
  const [onlyAmbassadorCurated, setOnlyAmbassadorCurated] = useState(false);

  const scrollToCatalog = () => {
    const el = document.getElementById('product-catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-8">
      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onTabChange('store')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'store'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <Flower2 className="h-4 w-4" />
            <span>Cửa hàng Sen</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ambassadors')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'ambassadors'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <Award className="h-4 w-4" />
            <span>Góc Đại sứ ({ambassadors.length})</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('gift-service')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'gift-service'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <Gift className="h-4 w-4" />
            <span>Set Quà Thiết Kế Riêng</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('lookup')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'lookup'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <PackageSearch className="h-4 w-4" />
            <span>Tra cứu đơn hàng</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('feedback')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'feedback'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <CircleHelp className="h-4 w-4" />
            <span>Hỏi đáp &amp; Phản hồi</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('profile')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'profile'
                ? 'bg-emerald-900 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-stone-200 hover:text-slate-900'
            }`}
          >
            <UserRound className="h-4 w-4" />
            <span>Hồ sơ cá nhân</span>
          </button>
        </div>
      </div>

      {activeTab === 'store' && (
        <div className="space-y-10">
          <HeroBanner
            onExploreClick={scrollToCatalog}
            onGoToAmbassadors={() => onTabChange('ambassadors')}
            onGoToGiftService={() => onTabChange('gift-service')}
          />

          <ProductCatalog
            products={products}
            loading={loadingProducts}
            search={search}
            onSearchChange={onSearchChange}
            category={category}
            onCategoryChange={onCategoryChange}
            sort={sort}
            onSortChange={onSortChange}
            cartItems={cartItems}
            onAddToCart={onAddToCart}
            selectedAmbassador={selectedAmbassador}
            onlyAmbassadorCurated={onlyAmbassadorCurated}
            onToggleAmbassadorCurated={setOnlyAmbassadorCurated}
            onClearAmbassador={() => {
              onSelectAmbassador(null);
              setOnlyAmbassadorCurated(false);
            }}
          />
        </div>
      )}

      {activeTab === 'ambassadors' && (
        <AmbassadorShowcase
          ambassadors={ambassadors}
          products={products}
          selectedAmbassador={selectedAmbassador}
          onSelectAmbassador={(amb, openCurated) => {
            onSelectAmbassador(amb);
            if (openCurated) {
              setOnlyAmbassadorCurated(true);
              onTabChange('store');
              notify(
                'info',
                `Đã kích hoạt Góc Đại sứ ${amb.code}`,
                `Giỏ hàng tự động áp dụng ưu đãi đối tác -${amb.partnerDiscountRate}% từ ${amb.name}.`
              );
            }
          }}
          onGoToGiftServiceWithAmbassador={(amb) => {
            onSelectAmbassador(amb);
            onTabChange('gift-service');
          }}
        />
      )}

      {activeTab === 'gift-service' && (
        <CustomGiftRequestView
          ambassadors={ambassadors}
          selectedAmbassador={selectedAmbassador}
          onRequestCreated={onGiftRequestCreated}
          notify={notify}
        />
      )}

      {activeTab === 'lookup' && (
        <OrderLookup
          initialPhone={lookupInitialPhone}
          onOrderCancelled={onOrderCancelled}
          notify={notify}
        />
      )}

      {activeTab === 'feedback' && <FeedbackView notify={notify} />}

      {activeTab === 'profile' && <ProfileView notify={notify} />}
    </div>
  );
};
