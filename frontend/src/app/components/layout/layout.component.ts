import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MenuItem } from 'primeng/api';
import { MenubarModule } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { PanelMenuModule } from 'primeng/panelmenu';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MenubarModule,
    ButtonModule,
    PanelMenuModule
  ],
  styleUrls: ['./layout.component.css'],
  template: `
    <div class="flex h-screen bg-gray-100">
      <!-- Sidebar -->
      <div class="w-64 bg-slate-900 text-white flex flex-col p-4">
        <div class="flex items-center gap-3 mb-8 p-2">
          <div class="w-10 h-10 bg-gradient-to-br from-teal-400 to-cyan-600 rounded-full flex items-center justify-center">
            <span class="text-white font-bold">MK</span>
          </div>
          <div>
            <h1 class="text-lg font-bold">Manajemen</h1>
            <p class="text-xs text-gray-400">Konsumsi & Pokok</p>
          </div>
        </div>

        <p-panelMenu [model]="menuItems" [multiple]="false" class="w-full" />

        <div class="mt-auto border-t border-gray-700 pt-4">
          <p class="text-xs text-gray-500">v1.0 - 2026</p>
        </div>
      </div>

      <!-- Main Content -->
      <div class="flex-1 overflow-auto">
        <header class="bg-white shadow-sm border-b border-gray-200 px-8 py-2">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-gray-800">PT.Gamma Persada</h2>
            <div class="flex items-center gap-3">
              <p-button icon="pi pi-bell" class="p-button-text p-button-rounded" />
              <div class="w-10 h-10 bg-gradient-to-br from-teal-400 to-cyan-600 rounded-full flex items-center justify-center">
                <span class="text-white text-sm font-bold">U</span>
              </div>
            </div>
          </div>
        </header>

        <main class="px-8 py-4">
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class LayoutComponent implements OnInit, OnDestroy {
  menuItems: MenuItem[] = [
    {
      label: 'Dashboard',
      icon: 'pi pi-chart-bar',
      routerLink: '/dashboard'
    },
    {
      label: 'Master Data',
      icon: 'pi pi-database',
      expanded: false,
      items: [
        { label: 'Barang', icon: 'pi pi-box', routerLink: '/items' },
        { label: 'Kategori', icon: 'pi pi-tags', routerLink: '/categories' },
        { label: 'Divisi', icon: 'pi pi-users', routerLink: '/divisions' }
      ]
    },
    {
      label: 'Transaksi',
      icon: 'pi pi-shopping-cart',
      expanded: false,
      items: [
        { label: 'Input Konsumsi', icon: 'pi pi-file-edit', routerLink: '/transactions' },
        { label: 'Riwayat', icon: 'pi pi-history', routerLink: '/history' }
      ]
    },
    {
      label: 'Laporan',
      icon: 'pi pi-chart-pie',
      expanded: false,
      items: [
        { label: 'Pengeluaran Bulanan', icon: 'pi pi-chart-line', routerLink: '/reports/monthly' },
        { label: 'Per Divisi', icon: 'pi pi-building', routerLink: '/reports/division' },
        { label: 'Penggunaan Barang', icon: 'pi pi-box', routerLink: '/reports/item-usage' }
      ]
    }
  ];

  private routerSub?: Subscription;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.updateMenuState();
    this.routerSub = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.updateMenuState();
      }
    });
  }

  ngOnDestroy(): void {
    this.routerSub?.unsubscribe();
  }

  updateMenuState(): void {
    const currentUrl = this.router.url;
    this.menuItems.forEach((menu) => {
      if (menu.items) {
        const isParentActive = menu.items.some((item) => 
          currentUrl.startsWith((item.routerLink as string))
        );
        menu.expanded = isParentActive;
      }
    });
  }
}
