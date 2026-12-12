import { Component } from '@angular/core';

@Component({
  selector: 'app-page-loader',
  standalone: true,
  template: `
    <div class="portal-loading-state" role="status" aria-live="polite">
      <span class="loading-dots" aria-hidden="true"><span></span><span></span><span></span></span>
      <span class="loading-label">Finding jobs...</span>
    </div>
  `,
  styles: [`
    .loading-label { color: #174da8; font-weight: 700; }
    .loading-dots { display: flex; gap: 7px; }
    .loading-dots span { animation: loading-blink 1.2s ease-in-out infinite; background: #1d4ed8; border-radius: 50%; height: 10px; width: 10px; }
    .loading-dots span:nth-child(2) { animation-delay: .2s; }
    .loading-dots span:nth-child(3) { animation-delay: .4s; }
    @keyframes loading-blink { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .loading-dots span { animation: none; } }
  `]
})
export class PageLoaderComponent {}
