import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { Confirmation } from '../shared/componets/confirmation/confirmation';
import { DIALOG_CONFIG } from '../shared/models/app.constant';

@Service()
export class DialogService {
    private dialog = inject(MatDialog);


    openConfirmation(title: string, message: string,
        confirmText: string = 'Confirm',
        cancelText: string = 'Cancel',
        type: 'warning' | 'danger' | 'info' = 'warning'): Observable<boolean> {
        const dialogRef = this.dialog.open(Confirmation, {
            ...DIALOG_CONFIG.CONFIRM,
            data: {
                title,
                message,
                confirmText,
                cancelText,
                type
            }
        });
        return dialogRef.afterClosed();
    }

    

}
