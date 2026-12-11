import { Component } from '@angular/core';

@Component({
  selector: 'app-page-loader',
  standalone: true,
  template: `
    <div class="portal-loading-state" role="status" aria-live="polite">
      <span class="loading-spinner" aria-hidden="true"></span>
      <span class="loading-label"><i class="bi bi-search loading-icon" aria-hidden="true"></i> Finding jobs...</span>
    </div>
  `,
  styles: [`
    .loading-label { color: #174da8; font-weight: 700; }
    .loading-icon { animation: loading-pulse 1.2s ease-in-out infinite; color: #4058b8; display: inline-block; }
    .loading-spinner { animation: loading-spin .9s linear infinite; border: 4px solid #dce5ff; border-top-color: #4058b8; border-right-color: #7054d6; border-radius: 50%; height: 36px; width: 36px; }
    @keyframes loading-pulse { 0%, 100% { opacity: .4; } 50% { opacity: 1; } }
    @keyframes loading-spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .loading-icon, .loading-spinner { animation: none; } }
  `]
})
export class PageLoaderComponent {}
