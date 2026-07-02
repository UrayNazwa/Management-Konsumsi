import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Division } from '../../models/division.model';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-divisions',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    InputTextareaModule,
    ToastModule
  ],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-gray-800">Master Divisi</h1>
          <p class="text-gray-500 mt-1">Kelola divisi kantor</p>
        </div>
        <p-button 
          label="Tambah Divisi" 
          icon="pi pi-plus" 
          (click)="openAddDialog()" 
          styleClass="p-button-success"
        />
      </div>

      <p-table 
        [value]="divisions" 
        responsiveLayout="scroll"
        styleClass="p-datatable-striped"
      >
        <ng-template pTemplate="header">
          <tr>
            <th>Nama Divisi</th>
            <th>Deskripsi</th>
            <th style="width: 12rem;">Aksi</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-division>
          <tr>
            <td class="font-medium text-gray-800">{{ division.name }}</td>
            <td>{{ division.description }}</td>
            <td>
              <div class="flex gap-2">
                <p-button 
                  icon="pi pi-pencil" 
                  class="p-button-text" 
                  (click)="openEditDialog(division)"
                />
                <p-button 
                  icon="pi pi-trash" 
                  class="p-button-text p-button-danger" 
                  (click)="deleteDivision(division)"
                />
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>

    <p-dialog 
      [header]="isEdit ? 'Edit Divisi' : 'Tambah Divisi Baru'" 
      [(visible)]="dialogVisible" 
      [modal]="true" 
      [draggable]="false" 
      [resizable]="false"
      styleClass="w-full max-w-md"
    >
      <form [formGroup]="divisionForm" (ngSubmit)="saveDivision()" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Nama Divisi</label>
          <input 
            pInputText 
            formControlName="name" 
            class="w-full"
            placeholder="Masukkan nama divisi"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
          <textarea 
            pInputTextarea 
            formControlName="description" 
            rows="3"
            class="w-full"
            placeholder="Masukkan deskripsi divisi"
          ></textarea>
        </div>

        <div class="flex justify-end gap-2 pt-4 border-t border-gray-100">
          <p-button 
            label="Batal" 
            class="p-button-text" 
            (click)="closeDialog()"
            type="button"
          />
          <p-button 
            label="Simpan" 
            class="p-button-success" 
            type="submit"
            [disabled]="!divisionForm.valid"
          />
        </div>
      </form>
    </p-dialog>

    <p-toast />
  `
})
export class DivisionsComponent implements OnInit, OnDestroy {
  divisions: Division[] = [];
  dialogVisible = false;
  isEdit = false;
  selectedDivisionId?: number;
  divisionForm: FormGroup;
  private refreshSub?: Subscription;

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
    private messageService: MessageService
  ) {
    this.divisionForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadDivisions();
    this.refreshSub = this.apiService.refresh$.subscribe(() => {
      this.loadDivisions();
    });
  }

  ngOnDestroy(): void {
    this.refreshSub?.unsubscribe();
  }

  loadDivisions(): void {
    this.apiService.getDivisions().subscribe(data => this.divisions = data);
  }

  openAddDialog(): void {
    this.isEdit = false;
    this.selectedDivisionId = undefined;
    this.divisionForm.reset();
    this.dialogVisible = true;
  }

  openEditDialog(division: Division): void {
    this.isEdit = true;
    this.selectedDivisionId = division.id;
    this.divisionForm.patchValue(division);
    this.dialogVisible = true;
  }

  closeDialog(): void {
    this.dialogVisible = false;
  }

  saveDivision(): void {
    if (!this.divisionForm.valid) return;

    if (this.isEdit && this.selectedDivisionId) {
      this.apiService.updateDivision(this.selectedDivisionId, this.divisionForm.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Berhasil', detail: 'Divisi diperbarui', life: 1000 });
          this.closeDialog();
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal memperbarui divisi', life: 1000 });
        }
      });
    } else {
      this.apiService.createDivision(this.divisionForm.value).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Berhasil', detail: 'Divisi ditambahkan', life: 1000 });
          this.closeDialog();
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal menambahkan divisi', life: 1000 });
        }
      });
    }
  }

  deleteDivision(division: Division): void {
    if (confirm(`Apakah Anda yakin ingin menghapus ${division.name}?`)) {
      this.apiService.deleteDivision(division.id).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Berhasil', detail: 'Divisi dihapus', life: 1000 });
        },
        error: () => {
          this.messageService.add({ severity: 'error', summary: 'Gagal', detail: 'Gagal menghapus divisi', life: 1000 });
        }
      });
    }
  }
}
