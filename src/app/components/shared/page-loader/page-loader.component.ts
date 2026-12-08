import { Component } from '@angular/core';

@Component({
  selector: 'app-page-loader',
  standalone: true,
  template: `
    <div class="portal-loading-state" role="status" aria-live="polite">
      <span>Waiting...</span>
      <img class="loading-logo" src="assets/images/FreejobUpdates%20Logo%20Banner.png" alt="" width="2172" height="724">
    </div>
  `,
  styles: [`
    .loading-logo { animation: loading-pulse 1.2s ease-in-out infinite; height: auto; max-width: 100%; width: 180px; }
    @keyframes loading-pulse { 0%, 100% { opacity: .4; } 50% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .loading-logo { animation: none; } }
  `]
})
export class PageLoaderComponent {}
