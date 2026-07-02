import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Transaction } from '../../models/transaction.model';
import { TableModule } from 'primeng/table';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

interface MonthYear {
  label: string;
  value: string;
  month: number;
  year: number;
}

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    DropdownModule,
    FormsModule
  ],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">Riwayat Transaksi</h1>
          <p class="text-gray-500 mt-1">Lihat riwayat transaksi setahun belakangan</p>
        </div>
        <div class="flex items-center gap-3">
          <span class="text-gray-600 font-medium">Pilih Bulan:</span>
          <p-dropdown
            [options]="monthYearOptions"
            [(ngModel)]="selectedMonthYear"
            (onChange)="filterTransactions()"
            styleClass="w-60"
            optionLabel="label"
          ></p-dropdown>
        </div>
      </div>

      <div *ngIf="filteredTransactions.length > 0; else emptyState" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <p class="text-sm text-gray-500 mb-1">Total Transaksi</p>
            <p class="text-2xl font-bold text-teal-600">{{ filteredTransactions.length }}</p>
          </div>
          <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <p class="text-sm text-gray-500 mb-1">Total Pengeluaran</p>
            <p class="text-2xl font-bold text-blue-600">{{ formatCurrency(totalAmount) }}</p>
          </div>
          <div class="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <p class="text-sm text-gray-500 mb-1">Jumlah Barang</p>
            <p class="text-2xl font-bold text-purple-600">{{ totalQuantity }}</p>
          </div>
        </div>

        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <p-table
            [value]="filteredTransactions"
            responsiveLayout="scroll"
            styleClass="p-datatable-striped"
          >
            <ng-template pTemplate="header">
              <tr>
                <th>Tanggal</th>
                <th>Nama Barang</th>
                <th>Jumlah</th>
                <th>Divisi</th>
                <th>Total</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-transaction>
              <tr class="hover:bg-gray-50 transition-colors">
                <td class="font-medium text-gray-700">{{ transaction.date }}</td>
                <td class="text-gray-800">{{ transaction.itemName }}</td>
                <td class="text-gray-600">{{ transaction.quantity }}</td>
                <td>
                  <span class="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-sm font-medium">
                    {{ transaction.division }}
                  </span>
                </td>
                <td class="font-semibold text-gray-800">{{ formatCurrency(transaction.total) }}</td>
              </tr>
            </ng-template>
          </p-table>
        </div>
      </div>

      <ng-template #emptyState>
        <div class="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
          <i class="pi pi-inbox text-6xl text-gray-300 mb-4 block"></i>
          <h3 class="text-xl font-semibold text-gray-700 mb-2">Tidak ada transaksi</h3>
          <p class="text-gray-500">Belum ada transaksi pada bulan yang dipilih</p>
        </div>
      </ng-template>
    </div>
  `
})
export class HistoryComponent implements OnInit, OnDestroy {
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  monthYearOptions: MonthYear[] = [];
  selectedMonthYear: MonthYear | null = null;
  private refreshSub?: Subscription;

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadTransactions();
    this.generateMonthYearOptions();
    this.refreshSub = this.apiService.refresh$.subscribe(() => {
      this.loadTransactions();
    });
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }

  loadTransactions(): void {
    this.apiService.getTransactions().subscribe(data => {
      this.transactions = data;
      this.filterTransactions();
    });
  }

  generateMonthYearOptions(): void {
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      const label = `${this.getMonthName(month)} ${year}`;
      const value = `${year}-${String(month).padStart(2, '0')}`;
      this.monthYearOptions.push({ label, value, month, year });
    }
    this.selectedMonthYear = this.monthYearOptions[0];
  }

  getMonthName(month: number): string {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return months[month - 1];
  }

  filterTransactions(): void {
    if (!this.selectedMonthYear) {
      this.filteredTransactions = this.transactions;
      return;
    }
    this.filteredTransactions = this.transactions.filter(t => 
      t.date.startsWith(this.selectedMonthYear!.value)
    );
  }

  get totalAmount(): number {
    return this.filteredTransactions.reduce((sum, t) => sum + t.total, 0);
  }

  get totalQuantity(): number {
    return this.filteredTransactions.reduce((sum, t) => sum + t.quantity, 0);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  }
}
