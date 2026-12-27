import { Component, input } from '@angular/core';

@Component({
  selector: 'lab-icon',
  template: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      @switch (name()) {
        @case ('logo') { <path d="M13.5 2.7 4.1 16.4a1.3 1.3 0 0 0 .1 1.6l3 3.2a1.3 1.3 0 0 0 1.3.4l11.6-3.5a1.2 1.2 0 0 0 .8-1.6L15.6 3a1.2 1.2 0 0 0-2.1-.3Z"/><path d="m15 6-4.9 12.5 8.2-2.4"/> }
        @case ('book') { <path d="M12 6a5.5 5.5 0 0 0-4-1.5H3v14h5c1.7 0 3 .5 4 1.5 1-1 2.3-1.5 4-1.5h5v-14h-5A5.5 5.5 0 0 0 12 6v14"/> }
        @case ('database') { <ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/> }
        @case ('chevron') { <path d="m9 6 6 6-6 6"/> }
        @case ('down') { <path d="m6 9 6 6 6-6"/> }
        @case ('left') { <path d="M20 12H4m6-6-6 6 6 6"/> }
        @case ('right') { <path d="M4 12h16m-6-6 6 6-6 6"/> }
        @case ('list') { <path d="M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1"/> }
        @case ('panel-left') { <rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14"/> }
        @case ('panel-right') { <rect x="3" y="5" width="18" height="14" rx="2"/><path d="M15 5v14"/> }
        @case ('code') { <path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/> }
        @case ('play') { <path d="m8 5 12 7-12 7V5Z" fill="currentColor" stroke-width="1.4"/> }
        @case ('bulb') { <path d="M9 18h6m-5 4h4m-5-7c0-1-3-2.5-3-6a6 6 0 1 1 12 0c0 3.5-3 5-3 6"/> }
        @case ('eye') { <path d="M2 12s3.7-6 10-6 10 6 10 6-3.7 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/> }
        @case ('lock') { <rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/> }
        @case ('table') { <rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14.5h18M10 9v11"/> }
        @case ('connect') { <path d="m9 15 6-6m-7 9-1 1a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m5-5 1-1a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0"/> }
        @case ('check') { <path d="m4.5 12 5 5 10-10"/> }
        @case ('terminal') { <rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/> }
        @case ('copy') { <rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/> }
        @case ('external') { <path d="M13 4h7v7m0-7-8 8m5 1v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h6"/> }
        @case ('close') { <path d="m6 6 12 12M18 6 6 18"/> }
        @case ('info') { <circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/> }
        @case ('layers') { <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/> }
      }
    </svg>
  `,
  styles: `:host { display:inline-flex; width:var(--icon-size, 18px); height:var(--icon-size, 18px); flex:none; vertical-align:middle } svg { width:100%; height:100% }`,
})
export class Icon {
  name = input.required<string>();
}
