import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-company-image',
  standalone: true,
  imports: [CommonModule],
  template: `
    <img *ngIf="source && !failed; else fallback" [src]="source" [alt]="company" loading="lazy" (error)="failed = true">
    <ng-template #fallback><i class="bi" [ngClass]="icon || 'bi-globe'" aria-hidden="true"></i></ng-template>
  `,
  styles: [`
    :host { align-items: center; display: flex; height: 100%; justify-content: center; width: 100%; }
    img { height: 100%; object-fit: contain; width: 100%; }
  `]
})
export class CompanyImageComponent {
  @Input() company = '';
  @Input() icon?: string;
  source: string | null = null;
  failed = false;

  @Input() set image(value: string | null | undefined) {
    const raw = (value || '').trim();
    const match = raw.match(/<img[^>]+src=["']([^"']+)["']/i);
    const source = match?.[1] || (/^(https?:\/\/|data:image\/)/i.test(raw) ? raw : null);
    if (source !== this.source) this.failed = false;
    this.source = source;
  }
}
