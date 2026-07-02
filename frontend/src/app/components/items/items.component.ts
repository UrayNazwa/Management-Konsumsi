import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Item } from '../../models/item.model';
import { Category } from '../../models/category.model';
import { Transaction } from '../../models/transaction.model';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    DropdownModule,
    InputNumberModule,
    TagModule,
    ToastModule
  ],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">Master Barang</h1>
          <p class="text-gray-500 mt-1">Kelola data barang konsumsi dan kebutuhan pokok</p>
        </div>
        <p-button 
          label="Tambah Barang" 
          icon="pi pi-plus" 
          (click)="openAddDialog()" 
          styleClass="p-button-success"
        />
      </div>

      <p-table 
        [value]="items" 
        responsiveLayout="scroll"
        styleClass="p-datatable-striped"
      >
        <ng-template pTemplate="header">
          <tr>
            <th>Nama Barang</th>
            <th>Kategori</th>
            <th>Satuan</th>
            <th>Harga Satuan</th>
            <th>Stok</th>
            <th>Sisa Stok</th>
            <th style="width: 12rem;">Aksi</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-item>
          <tr>
            <td class="font-medium text-gray-800">{{ item.name }}</td>
            <td>{{ item.category }}</td>
            <td>{{ item.unit }}</td>
            <td>{{ formatCurrency(item.price) }}</td>
            <td>
              <p-tag 
                [value]="item.stock.toString()" 
                [severity]="isLowStock(item.stock) ? 'warning' : 'success'"
              ></p-tag>
            </td>
            <td>
              <p-tag 
                [value]="getRemainingStock(item.id).toString()" 
                [severity]="isLowStock(getRemainingStock(item.id)) ? 'danger' : 'info'"
              ></p-tag>
            </td>
            <td>
              <div class="flex gap-2">
                <p-button 
                  icon="pi pi-pencil" 
                  class="p-button-text" 
                  (click)="openEditDialog(item)"
                ></p-button>
                <p-button 
                  icon="pi pi-trash" 
                  class="p-button-text p-button-danger" 
                  (click)="deleteItem(item)"
                ></p-button>
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>

    <p-dialog 
      [header]="isEdit ? 'Edit Barang' : 'Tambah Barang Baru'" 
      [(visible)]="dialogVisible" 
      [modal]="true" 
      [draggable]="false" 
      [resizable]="false"
      styleClass="w-full max-w-md"
      appendTo="body"
    >
      <form [formGroup]="itemForm" (ngSubmit)="saveItem()" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Nama Barang</label>
          <input 
            pInputText 
            formControlName="name" 
            class="w-full"
            placeholder="Masukkan nama barang"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
          <p-dropdown
            [options]="categories"
            optionLabel="name"
            optionValue="name"
            formControlName="category"
            placeholder="Pilih kategori"
            styleClass="w-full"
            [scrollHeight]="'200px'"
          ></p-dropdown>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Satuan</label>
            <p-dropdown
            [options]="units"
            formControlName="unit"
            placeholder="Pilih satuan"
            styleClass="w-full"
            [scrollHeight]="'200px'"
          ></p-dropdown>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Harga Satuan</label>
            <p-inputNumber 
              formControlName="price" 
              mode="currency" 
              currency="IDR"
              styleClass="w-full"
            ></p-inputNumber>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Stok</label>
          <p-inputNumber 
            formControlName="stock" 
            styleClass="w-full"
          ></p-inputNumber>
        </div>

        <div class="flex justify-end gap-2 pt-4 border-t border-gray-100">
          <p-button 
            label="Batal" 
            class="p-button-text" 
            (click)="closeDialog()"
            type="button"
          ></p-button>
          <p-button 
            label="Simpan" 
            class="p-button-success" 
            type="submit"
            [disabled]="!itemForm.valid"
          ></p-button>
        </div>
      </form>
    </p-dialog>

    <p-toast></p-toast>
  `
})
export class ItemsComponent implements OnInit, OnDestroy {
  items: Item[] = [];
  transactions: Transaction[] = [];
  categories: Category[] = [];
  units = ['Dus', 'Box', 'Bungkus', 'Kg', 'Pack/Lusin', 'Strip', 'Botol', 'PCS', 'RIM', 'Bal' ];
  dialogVisible = false;
  isEdit = false;
  selectedItemId?: number;
  itemForm: FormGroup;
  private refreshSub?: Subscription;

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
    private messageService: MessageService
  ) {
    this.itemForm = this.fb.group({
      name: ['', Validators.required],
      category: ['', Validators.required],
      unit: ['', Validators.required],
      price: [0, Validators.required],
      stock: [0, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadData();
    this.refreshSub = this.apiService.refresh$.subscribe(() => {
      this.loadData();
    });
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }

  loadData(): void {
    this.apiService.getItems().subscribe(data => this.items = data);
    this.apiService.getTransactions().subscribe(data => this.transactions = data);
    this.apiService.getCategories().subscribe(data => this.categories = data);
  }

  getRemainingStock(itemId: number): number {
    const item = this.items.find(i => i.id === itemId);
    if (!item) return 0;
    
    const usedStock = this.transactions
      .filter(t => t.itemId === itemId)
      .reduce((sum, t) => sum + t.quantity, 0);
      
    return item.stock - usedStock;
  }

  openAddDialog(): void {
    this.isEdit = false;
    this.selectedItemId = undefined;
    this.itemForm.reset();
    this.dialogVisible = true;
  }

  openEditDialog(item: Item): void {
    this.isEdit = true;
    this.selectedItemId = item.id;
    this.itemForm.patchValue(item);
    this.dialogVisible = true;
  }

  closeDialog(): void {
    this.dialogVisible = false;
  }

  saveItem(): void {
    if (!this.itemForm.valid) return;

    if (this.isEdit && this.selectedItemId) {
      this.apiService.updateItem(this.selectedItemId, this.itemForm.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Berhasil', detail: 'Item diperbarui', life: 1000 });
          this.closeDialog();
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal memperbarui item', life: 1000 });
        }
      });
    } else {
      this.apiService.createItem(this.itemForm.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Berhasil', detail: 'Item ditambahkan', life: 1000 });
          this.closeDialog();
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal menambahkan item', life: 1000 });
        }
      });
    }
  }

  deleteItem(item: Item): void {
    if (confirm(`Apakah Anda yakin ingin menghapus ${item.name}?`)) {
      this.apiService.deleteItem(item.id).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Berhasil', detail: 'Item dihapus', life: 1000 });
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal menghapus item', life: 1000 });
        }
      });
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  isLowStock(stock: number): boolean {
    return stock < 20;
  }
}
