import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { LoginComponent } from './login/login.component';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { PlaceholderComponent } from '../shared/placeholder.component';
import { ChangePasswordComponent } from './settings/change-password.component';
      import { CategoriesComponent } from './categories/categories.component';
import { ProductsComponent } from './products/products.component';
// ...

//const soon = (title: string) => ({ path: '', component: PlaceholderComponent, data: { title } });

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'products', component: ProductsComponent },
      { path: 'categories', component: CategoriesComponent },
      { path: 'sales', component: PlaceholderComponent, data: { title: 'نقطة البيع' } },
      { path: 'inventory', component: PlaceholderComponent, data: { title: 'المخزون' } },
      { path: 'invoices', component: PlaceholderComponent, data: { title: 'الفواتير' } },
      { path: 'customers', component: PlaceholderComponent, data: { title: 'العملاء' } },
      { path: 'settings/password', component: ChangePasswordComponent },
      { path: 'settings', component: PlaceholderComponent, data: { title: 'الإعدادات' } },
      { path: 'reports', component: PlaceholderComponent, data: { title: 'التقارير' } },
      { path: 'backup', component: PlaceholderComponent, data: { title: 'النسخ الاحتياطي' } },
    ],
  },
  { path: '**', redirectTo: '' },
];
