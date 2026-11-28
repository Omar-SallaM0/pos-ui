import { Component, OnInit, computed, inject, isDevMode, signal } from '@angular/core';
import { BridgeService } from '../core/bridge.service';
import { IconComponent } from '../../shared/icon.component';

export interface DashboardSummary {
  todaySales: number; todayProfit: number; todayInvoices: number;
  monthSales: number; monthProfit: number;
  productsCount: number; lowStockCount: number; customersCount: number; customersDebt: number;
  last7Days: { date: string; total: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
  lowStock: { id: number; name: string; quantity: number; reorderLevel: number }[];
  recentInvoices: { number: string; customer: string; total: number; date: string }[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private bridge = inject(BridgeService);

  data = signal<DashboardSummary | null>(null);
  loading = signal(true);
  error = signal('');
  readonly isDev = isDevMode();
  readonly currency = 'ج.م';

  cards = computed(() => {
    const d = this.data();
    if (!d) return [];
    return [
      { label: 'مبيعات اليوم', value: this.money(d.todaySales), unit: this.currency,
        hint: `${d.todayInvoices} فاتورة`, icon: 'cash', tone: 'primary' },
      { label: 'أرباح اليوم', value: this.money(d.todayProfit), unit: this.currency,
        hint: 'صافي بعد الخصومات', icon: 'trend', tone: 'success' },
      { label: 'مبيعات الشهر', value: this.money(d.monthSales), unit: this.currency,
        hint: `ربح الشهر ${this.money(d.monthProfit)}`, icon: 'reports', tone: 'info' },
      { label: 'المنتجات النشطة', value: String(d.productsCount), unit: 'منتج',
        hint: `${d.customersCount} عميل مسجل`, icon: 'products', tone: 'primary' },
      { label: 'نواقص المخزون', value: String(d.lowStockCount), unit: 'منتج',
        hint: 'وصلت لحد إعادة الطلب', icon: 'alert', tone: 'warning' },
      { label: 'ديون العملاء', value: this.money(d.customersDebt), unit: this.currency,
        hint: 'مستحق على العملاء', icon: 'customers', tone: 'danger' },
    ];
  });

  ngOnInit() { this.load(); }

  async load() {
    this.loading.set(true);
    this.error.set('');
    try {
      this.data.set(await this.bridge.call<DashboardSummary>('dashboard.getSummary'));
    } catch (e: any) {
      this.error.set(e.message);
    } finally {
      this.loading.set(false);
    }
  }

  async seedDemo() {
    try {
      await this.bridge.call('dev.seed');
      await this.load();
    } catch (e: any) {
      this.error.set(e.message);
    }
  }

  money(n: number) {
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  barHeight(total: number) {
    const max = Math.max(...(this.data()?.last7Days.map(d => d.total) ?? [0]), 1);
    return Math.max((total / max) * 100, total > 0 ? 6 : 2);
  }
  topWidth(qty: number) {
    const max = Math.max(...(this.data()?.topProducts.map(t => t.quantity) ?? [0]), 1);
    return (qty / max) * 100;
  }
  dayName(iso: string) {
    return new Date(iso).toLocaleDateString('ar-EG', { weekday: 'short' });
  }
  when(iso: string) {
    return new Date(iso).toLocaleString('ar-EG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }
}
