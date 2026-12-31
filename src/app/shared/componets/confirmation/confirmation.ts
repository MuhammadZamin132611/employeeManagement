import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ConfirmDialogData } from '../../models/login.model';
import { MaterialModule } from '../../material.module';

@Component({
  imports: [MaterialModule],
  selector: 'app-confirmation',
  styleUrl: './confirmation.css',
  templateUrl: './confirmation.html',
})
export class Confirmation {

  constructor(private dialogRef: MatDialogRef<Confirmation>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {
    this.data.confirmText = data.confirmText || 'confirm';
    this.data.cancelText = data.cancelText || 'cancel';
    this.data.type = data.type || 'danger';

  }

  onCancel() {
    this.dialogRef.close(false);
  }

  onConfirm() {
    this.dialogRef.close(true);


  }
}
