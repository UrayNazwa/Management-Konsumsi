import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Dashboard as DashboardModel } from '../../models/dashboard.model';
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

interface MonthOption {
  label: string;
  value: number;
}

interface YearOption {
  label: string;
  value: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ChartModule,
    DropdownModule,
    FormsModule
  ],
  template: `
    <div *ngIf="data" class="space-y-6">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p class="text-gray-500 mt-1">Ringkasan konsumsi dan kebutuhan pokok perusahaan</p>
        </div>

        <!-- Month & Year Selector -->
        <div class="flex gap-3">
          <p-dropdown 
            [options]="monthOptions" 
            [(ngModel)]="selectedMonth" 
            optionLabel="label" 
            optionValue="value"
            placeholder="Pilih Bulan"
            styleClass="w-40"
            (onChange)="loadData()"
          ></p-dropdown>
          <p-dropdown 
            [options]="yearOptions" 
            [(ngModel)]="selectedYear" 
            optionLabel="label" 
            optionValue="value"
            placeholder="Pilih Tahun"
            styleClass="w-32"
            (onChange)="loadData()"
          ></p-dropdown>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <p-card styleClass="shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 mb-1">Pengeluaran {{ selectedMonthLabel }}</p>
              <h3 class="text-2xl font-bold text-gray-800">{{ formatCurrency(data.monthlyExpense) }}</h3>
            </div>
            <div class="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center">
              <i class="pi pi-wallet text-teal-600 text-xl"></i>
            </div>
          </div>
          <p class="text-xs text-gray-400 mt-2">
            <i class="pi pi-arrow-right mr-1"></i>{{ data.selectedMonthTransactionCount }} transaksi
          </p>
        </p-card>

        <p-card styleClass="shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 mb-1">Item Barang {{ selectedMonthLabel }}</p>
              <h3 class="text-2xl font-bold text-gray-800">{{ data.totalItems }}</h3>
            </div>
            <div class="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
              <i class="pi pi-box text-indigo-600 text-xl"></i>
            </div>
          </div>
          <p class="text-xs text-gray-400 mt-2">
            <i class="pi pi-arrow-right mr-1"></i>{{ categoryCount }} kategori
          </p>
        </p-card>

        <p-card styleClass="shadow-sm">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500 mb-1">Transaksi {{ selectedMonthLabel }}</p>
              <h3 class="text-2xl font-bold text-gray-800">{{ data.totalTransactions }}</h3>
            </div>
            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <i class="pi pi-shopping-cart text-blue-600 text-xl"></i>
            </div>
          </div>
          <p class="text-xs text-gray-400 mt-2">
            <i class="pi pi-arrow-right mr-1"></i>Hanya {{ selectedMonthLabel }}
          </p>
        </p-card>
      </div>

      <!-- Charts Section -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <p-card styleClass="shadow-sm">
          <div class="text-center text-sm font-semibold mb-4">Pengeluaran per Divisi ({{ selectedMonthLabel }})</div>
          <p-chart type="bar" [data]="barChartData" [options]="barChartOptions"></p-chart>
        </p-card>

        <p-card styleClass="shadow-sm">
          <div class="text-center text-sm font-semibold mb-4">Kebutuhan per Kategori</div>
          <p-chart type="doughnut" [data]="doughnutChartData" [options]="doughnutChartOptions"></p-chart>
        </p-card>
      </div>

      <!-- Trend Chart -->
      <p-card styleClass="shadow-sm mt-6">
        <div class="text-center text-sm font-semibold mb-2">Tren Pengeluaran</div>
        <div class="text-center text-xs text-gray-500 mb-4">6 bulan terakhir</div>
        <p-chart type="line" [data]="lineChartData" [options]="lineChartOptions"></p-chart>
      </p-card>
    </div>
  `
})
export class DashboardComponent implements OnInit, OnDestroy {
  data?: DashboardModel;
  private refreshSub?: Subscription;

  selectedMonth?: number;
  selectedYear?: number;
  monthOptions: MonthOption[] = [
    { label: 'Januari', value: 1 },
    { label: 'Februari', value: 2 },
    { label: 'Maret', value: 3 },
    { label: 'April', value: 4 },
    { label: 'Mei', value: 5 },
    { label: 'Juni', value: 6 },
    { label: 'Juli', value: 7 },
    { label: 'Agustus', value: 8 },
    { label: 'September', value: 9 },
    { label: 'Oktober', value: 10 },
    { label: 'November', value: 11 },
    { label: 'Desember', value: 12 }
  ];
  yearOptions: YearOption[] = [];

  get categoryCount(): number {
    return this.data ? Object.keys(this.data.categoryConsumption).length : 0;
  }

  get selectedMonthLabel(): string {
    if (this.selectedMonth) {
      return this.monthOptions.find(m => m.value === this.selectedMonth)?.label || '';
    }
    return 'Bulan Ini';
  }

  barChartData: any;
  barChartOptions: any;
  doughnutChartData: any;
  doughnutChartOptions: any;
  lineChartData: any;
  lineChartOptions: any;

  constructor(private apiService: ApiService) { }

  ngOnInit(): void {
    const now = new Date();
    this.selectedMonth = now.getMonth() + 1;
    this.selectedYear = now.getFullYear();
    
    // Generate year options (last 5 years + next 1 year)
    for (let y = now.getFullYear() - 5; y <= now.getFullYear() + 1; y++) {
      this.yearOptions.push({ label: y.toString(), value: y });
    }

    this.loadData();
    this.refreshSub = this.apiService.refresh$.subscribe(() => {
      this.loadData();
    });
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }

  loadData(): void {
    this.apiService.getDashboard(this.selectedYear, this.selectedMonth).subscribe({
      next: (data) => {
        this.data = data;
        this.initCharts();
      },
      error: (err) => console.error('Error loading dashboard:', err)
    });
  }

  initCharts(): void {
    if (!this.data) return;

    // Bar Chart - Pengeluaran per Divisi
    const barLabels = Object.keys(this.data.divisionExpenses);
    const barValues = Object.values(this.data.divisionExpenses);
    const barColors = [
      'rgba(20, 184, 166, 0.8)',
      'rgba(14, 165, 233, 0.8)',
      'rgba(139, 92, 246, 0.8)',
      'rgba(245, 158, 11, 0.8)',
      'rgba(239, 68, 68, 0.8)'
    ];
    this.barChartData = {
      labels: barLabels,
      datasets: [
        {
          label: 'Pengeluaran',
          data: barValues,
          backgroundColor: barColors.slice(0, barLabels.length),
          borderColor: barColors.slice(0, barLabels.length).map(c => c.replace('0.8', '1')),
          borderWidth: 1,
          borderRadius: 8
        }
      ]
    };
    this.barChartOptions = {
      maintainAspectRatio: false,
      aspectRatio: 1.5,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: (context: any) => this.formatCurrency(context.raw)
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value: any) => this.formatCurrency(value)
          }
        }
      }
    };

    // Doughnut Chart - Konsumsi per Kategori
    const doughnutLabels = Object.keys(this.data.categoryConsumption);
    const doughnutValues = Object.values(this.data.categoryConsumption);
    const doughnutTotal = doughnutValues.reduce((a, b) => a + b, 0);
    this.doughnutChartData = {
      labels: doughnutLabels,
      datasets: [
        {
          data: doughnutValues,
          backgroundColor: barColors.slice(0, doughnutLabels.length),
          borderColor: barColors.slice(0, doughnutLabels.length).map(c => c.replace('0.8', '1')),
          borderWidth: 2,
          cutout: '60%'
        }
      ]
    };
    this.doughnutChartOptions = {
      maintainAspectRatio: false,
      aspectRatio: 1.5,
      plugins: {
        legend: {
          position: 'bottom'
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const percent = doughnutTotal > 0 ? Math.round((context.raw / doughnutTotal) * 100) : 0;
              return `${percent}%`;
            }
          }
        }
      }
    };

    // Line Chart - Tren Pengeluaran
    const lineLabels = this.data.monthlyTrend.map(t => t.month);
    const lineValues = this.data.monthlyTrend.map(t => t.value);
    this.lineChartData = {
      labels: lineLabels,
      datasets: [
        {
          label: 'Pengeluaran',
          data: lineValues,
          fill: true,
          tension: 0.4,
          backgroundColor: 'rgba(20, 184, 166, 0.2)',
          borderColor: 'rgba(20, 184, 166, 1)',
          borderWidth: 3,
          pointBackgroundColor: 'rgba(20, 184, 166, 1)',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: 'rgba(20, 184, 166, 1)',
          pointRadius: 5,
          pointHoverRadius: 7
        }
      ]
    };
    this.lineChartOptions = {
      maintainAspectRatio: false,
      aspectRatio: 3,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: (context: any) => this.formatCurrency(context.raw)
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value: any) => this.formatCurrency(value)
          }
        }
      }
    };
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  }
}
