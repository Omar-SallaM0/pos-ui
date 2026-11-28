import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BridgeService } from '../core/bridge.service';
import { Category, Product, ProductSummary } from '../core/models';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { ToastService } from '../../shared/toast.service';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, IconComponent, ModalComponent],
  template: `
    <div class="page">
      <section class="kpis">
        @for (c of cards(); track c.label) {
          <div class="kpi tone-{{ c.tone }}">
            <div class="kpi-icon"><app-icon [name]="c.icon" [size]="24" /></div>
            <div>
              <div class="kpi-label">{{ c.label }}</div>
              <div class="kpi-value">{{ c.value }}<small>{{ c.unit }}</small></div>
              <div class="kpi-hint">{{ c.hint }}</div>
            </div>
          </div>
        }
      </section>

      <div class="card">
        <div class="toolbar">
          <label class="search">
            <app-icon name="search" [size]="18" />
            <input placeholder="ابحث بالاسم أو الباركود..." [ngModel]="search" (ngModelChange)="onSearch($event)" />
          </label>

          <select class="select" [ngModel]="categoryId" (ngModelChange)="onCategory($event)">
            <option [ngValue]="null">كل التصنيفات</option>
            @for (c of categories(); track c.id) { <option [ngValue]="c.id">{{ c.name }}</option> }
          </select>

          <select class="select" [ngModel]="stock" (ngModelChange)="onStock($event)">
            <option value="all">كل الأرصدة</option>
            <option value="ok">متوفر</option>
            <option value="low">نواقص</option>
            <option value="out">نفد</option>
          </select>

          <label class="check">
            <input type="checkbox" [ngModel]="showInactive" (ngModelChange)="onInactive($event)" /> عرض المعطّل
          </label>

          <span class="spacer"></span>
          <button class="btn primary" (click)="openNew()"><app-icon name="plus" [size]="16" /> منتج جديد</button>
        </div>

        @if (loading()) {
          <p class="empty">جاري التحميل...</p>
        } @else if (items().length === 0) {
          <p class="empty">لا توجد منتجات مطابقة</p>
        } @else {
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr><th>المنتج</th><th>التصنيف</th><th>التكلفة</th><th>سعر البيع</th><th>الربح</th><th>المخزون</th><th></th></tr>
              </thead>
              <tbody>
                @for (p of items(); track p.id) {
                  <tr [class.inactive]="!p.isActive">
                    <td>
                      <strong>{{ p.name }}</strong>
                      @if (!p.isActive) { <span class="badge off">معطّل</span> }
                      @if (p.barcode) { <span class="sub">{{ p.barcode }}</span> }
                    </td>
                    <td>{{ p.categoryName ?? '—' }}</td>
                    <td class="num">{{ money(p.costPrice) }}</td>
                    <td class="num"><strong>{{ money(p.salePrice) }}</strong></td>
                    <td class="num">
                      {{ money(p.salePrice - p.costPrice) }}
                      <span class="sub">{{ margin(p) }}%</span>
                    </td>
                    <td><span class="badge {{ stockBadge(p).cls }}">{{ stockBadge(p).text }}</span></td>
                    <td class="actions">
                      <button class="icon-btn" title="تعديل" (click)="openEdit(p)"><app-icon name="edit" [size]="18" /></button>
                      <button class="icon-btn" [title]="p.isActive ? 'تعطيل' : 'تفعيل'" (click)="toggle(p)"><app-icon name="power" [size]="18" /></button>
                      <button class="icon-btn danger" title="حذف" (click)="deleting.set(p)"><app-icon name="trash" [size]="18" /></button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>

    @if (formOpen()) {
      <app-modal [title]="form.id ? 'تعديل منتج' : 'منتج جديد'" (closed)="formOpen.set(false)">
        <form (ngSubmit)="save()">
          <div class="modal-body">
            @if (formError()) { <div class="form-error">{{ formError() }}</div> }

            <div class="form-grid">
              <label class="field full">اسم المنتج
                <input class="input" name="name" [(ngModel)]="form.name" required />
              </label>

              <label class="field">الباركود
                <div class="inline">
                  <input class="input" name="barcode" [(ngModel)]="form.barcode" placeholder="امسح الباركود أو اكتبه" />
                  <button type="button" class="btn sm" (click)="genBarcode()">توليد</button>
                </div>
              </label>

              <label class="field">التصنيف
                <select class="select" name="category" [(ngModel)]="form.categoryId">
                  <option [ngValue]="null">بدون تصنيف</option>
                  @for (c of formCategories(); track c.id) { <option [ngValue]="c.id">{{ c.name }}</option> }
                </select>
              </label>

              <label class="field">سعر التكلفة
                <input class="input" type="number" min="0" step="0.01" name="cost" [(ngModel)]="form.costPrice" />
              </label>
              <label class="field">سعر البيع
                <input class="input" type="number" min="0" step="0.01" name="price" [(ngModel)]="form.salePrice" />
              </label>

              @if (form.salePrice < form.costPrice) {
                <div class="form-warn full">سعر البيع أقل من التكلفة، يعني هتبيع بخسارة.</div>
              }

              @if (form.id === 0) {
                <label class="field">الرصيد الافتتاحي
                  <input class="input" type="number" min="0" name="stock" [(ngModel)]="form.initialStock" />
                </label>
              } @else {
                <div class="field">الرصيد الحالي
                  <div class="readonly-box">{{ form.currentStock }}</div>
                  <small>بيتعدل من شاشة المخزون</small>
                </div>
              }

              <label class="field">حد إعادة الطلب
                <input class="input" type="number" min="0" name="reorder" [(ngModel)]="form.reorderLevel" />
              </label>

              <label class="check full">
                <input type="checkbox" name="serial" [(ngModel)]="form.trackSerial" />
                يُسجَّل له IMEI / رقم تسلسلي عند البيع (للموبايلات). الإدخال اختياري
              </label>
              <label class="check full">
                <input type="checkbox" name="active" [(ngModel)]="form.isActive" />
                المنتج نشط (يظهر في نقطة البيع)
              </label>
            </div>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn" (click)="formOpen.set(false)">إلغاء</button>
            <button type="submit" class="btn primary" [disabled]="saving()">حفظ</button>
          </div>
        </form>
      </app-modal>
    }

    @if (deleting(); as d) {
      <app-modal title="تأكيد الحذف" (closed)="deleting.set(null)">
        <div class="modal-body">
          هل أنت متأكد من حذف <strong>{{ d.name }}</strong>؟
          <small>لو المنتج اتباع قبل كده مش هيتمسح، وتقدر تعطّله بدل كده.</small>
        </div>
        <div class="modal-foot">
          <button class="btn" (click)="deleting.set(null)">إلغاء</button>
          <button class="btn danger" (click)="confirmDelete(d)">حذف</button>
        </div>
      </app-modal>
    }
  `,
})
export class ProductsComponent implements OnInit {
  private bridge = inject(BridgeService);
  private toast = inject(ToastService);
  readonly currency = 'ج.م';

  items = signal<Product[]>([]);
  summary = signal<ProductSummary | null>(null);
  categories = signal<Category[]>([]);
  loading = signal(true);

  search = '';
  categoryId: number | null = null;
  stock = 'all';
  showInactive = false;
  private timer: any;

  formOpen = signal(false);
  formError = signal('');
  saving = signal(false);
  deleting = signal<Product | null>(null);
  form = this.emptyForm();

  cards = computed(() => {
    const s = this.summary();
    if (!s) return [];
    return [
      { label: 'إجمالي المنتجات', value: String(s.total), unit: 'منتج', hint: `${s.active} نشط`, icon: 'products', tone: 'primary' },
      { label: 'نواقص المخزون', value: String(s.lowStock), unit: 'منتج', hint: 'أقل من حد إعادة الطلب', icon: 'alert', tone: 'warning' },
      { label: 'نفد من المخزون', value: String(s.outOfStock), unit: 'منتج', hint: 'رصيده صفر', icon: 'alert', tone: 'danger' },
      { label: 'قيمة المخزون', value: this.money(s.stockCostValue), unit: this.currency, hint: `بسعر البيع ${this.money(s.stockSaleValue)}`, icon: 'cash', tone: 'info' },
    ];
  });

  async ngOnInit() {
    try {
      this.categories.set(await this.bridge.call<Category[]>('categories.getAll'));
    } catch (e: any) {
      this.toast.error(e.message);
    }
    await this.refresh();
  }

  refresh() { return Promise.all([this.loadList(), this.loadSummary()]); }

  async loadList() {
    this.loading.set(true);
    try {
      this.items.set(await this.bridge.call<Product[]>(
        'products.getAll', this.search, this.categoryId, this.stock, this.showInactive));
    } catch (e: any) {
      this.toast.error(e.message);
    } finally {
      this.loading.set(false);
    }
  }

  async loadSummary() {
    try { this.summary.set(await this.bridge.call<ProductSummary>('products.getSummary')); }
    catch (e: any) { this.toast.error(e.message); }
  }

  // الفلاتر
  onSearch(v: string) {
    this.search = v;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.loadList(), 250);
  }
  onCategory(v: number | null) { this.categoryId = v; this.loadList(); }
  onStock(v: string) { this.stock = v; this.loadList(); }
  onInactive(v: boolean) { this.showInactive = v; this.loadList(); }

  // الفورم
  emptyForm() {
    return {
      id: 0, name: '', barcode: '' as string | null, categoryId: null as number | null,
      costPrice: 0, salePrice: 0, initialStock: 0, reorderLevel: 5,
      trackSerial: false, isActive: true, currentStock: 0,
    };
  }

  formCategories() {
    return this.categories().filter(c => c.isActive || c.id === this.form.categoryId);
  }

  openNew() {
    this.form = this.emptyForm();
    this.formError.set('');
    this.formOpen.set(true);
  }

  openEdit(p: Product) {
    this.form = {
      id: p.id, name: p.name, barcode: p.barcode, categoryId: p.categoryId,
      costPrice: p.costPrice, salePrice: p.salePrice, initialStock: 0, reorderLevel: p.reorderLevel,
      trackSerial: p.trackSerial, isActive: p.isActive, currentStock: p.stockQuantity,
    };
    this.formError.set('');
    this.formOpen.set(true);
  }

  async genBarcode() {
    try { this.form.barcode = await this.bridge.call<string>('products.generateBarcode'); }
    catch (e: any) { this.formError.set(e.message); }
  }

  async save() {
    const f = this.form;
    const payload = {
      id: f.id,
      name: f.name,
      barcode: f.barcode?.trim() || null,
      categoryId: f.categoryId,
      costPrice: +f.costPrice || 0,
      salePrice: +f.salePrice || 0,
      initialStock: Math.trunc(+f.initialStock) || 0,
      reorderLevel: Math.trunc(+f.reorderLevel) || 0,
      trackSerial: f.trackSerial,
      isActive: f.isActive,
    };

    this.saving.set(true);
    this.formError.set('');
    try {
      await this.bridge.call('products.save', payload);
      this.formOpen.set(false);
      this.toast.success('تم الحفظ');
      await this.refresh();
    } catch (e: any) {
      this.formError.set(e.message);
    } finally {
      this.saving.set(false);
    }
  }

  async toggle(p: Product) {
    try {
      await this.bridge.call('products.setActive', p.id, !p.isActive);
      await this.refresh();
    } catch (e: any) {
      this.toast.error(e.message);
    }
  }

  async confirmDelete(p: Product) {
    try {
      await this.bridge.call('products.delete', p.id);
      this.toast.success('تم الحذف');
      await this.refresh();
    } catch (e: any) {
      this.toast.error(e.message);
    } finally {
      this.deleting.set(null);
    }
  }

  // عرض
  money(n: number) {
    return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  margin(p: Product) {
    return p.salePrice > 0 ? Math.round(((p.salePrice - p.costPrice) / p.salePrice) * 100) : 0;
  }
  stockBadge(p: Product) {
    if (p.stockQuantity <= 0) return { text: 'نفد', cls: 'bad' };
    if (p.stockQuantity <= p.reorderLevel) return { text: `${p.stockQuantity} (نواقص)`, cls: 'warn' };
    return { text: String(p.stockQuantity), cls: 'ok' };
  }
}
