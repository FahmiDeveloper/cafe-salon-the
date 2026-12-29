import { Component } from '@angular/core';
import { whatsappUrl } from '../../../core/config';

@Component({
  selector: 'app-whatsapp-button',
  standalone: true,
  template: `
    <a class="wa-float" [href]="link" target="_blank" rel="noopener" aria-label="Contacter le café sur WhatsApp">
      <svg viewBox="0 0 32 32" width="26" height="26" fill="currentColor" aria-hidden="true">
        <path d="M16 3C9.373 3 4 8.373 4 15c0 2.385.697 4.607 1.898 6.477L4.6 27.4l6.088-1.266A11.94 11.94 0 0016 27c6.627 0 12-5.373 12-12S22.627 3 16 3zm0 21.6c-1.885 0-3.63-.55-5.106-1.497l-.366-.23-3.61.75.77-3.52-.24-.38A9.56 9.56 0 016.4 15c0-5.294 4.306-9.6 9.6-9.6s9.6 4.306 9.6 9.6-4.306 9.6-9.6 9.6zm5.266-7.19c-.288-.144-1.706-.842-1.97-.938-.265-.096-.458-.144-.65.144-.193.288-.746.938-.915 1.13-.168.193-.337.217-.625.073-.288-.145-1.216-.448-2.317-1.43-.857-.764-1.435-1.708-1.603-1.996-.168-.288-.018-.444.126-.587.13-.13.289-.337.433-.505.144-.17.192-.29.288-.482.096-.192.048-.36-.024-.505-.072-.144-.65-1.565-.89-2.144-.234-.563-.472-.486-.65-.495l-.553-.01c-.192 0-.505.072-.77.36-.264.289-1.01.987-1.01 2.408 0 1.42 1.034 2.793 1.178 2.986.144.192 2.036 3.11 4.934 4.36.69.298 1.228.476 1.647.61.692.22 1.322.189 1.82.115.555-.083 1.706-.698 1.946-1.371.24-.674.24-1.252.168-1.371-.072-.12-.264-.193-.552-.337z"/>
      </svg>
      <span>WhatsApp</span>
    </a>
  `,
  styles: [`
    .wa-float { position: fixed; right: 18px; bottom: 18px; background: #25D366; color: #fff; border-radius: 999px;
      padding: 11px 17px; display: inline-flex; align-items: center; gap: 9px; font-weight: 700; font-size: .9rem;
      box-shadow: 0 10px 26px rgba(37,211,102,.38); z-index: 950; transition: transform .2s ease; }
    .wa-float:hover, .wa-float:focus { color: #fff; transform: translateY(-2px); }
    @media (max-width: 640px) { .wa-float span { display: none; } .wa-float { padding: 13px; border-radius: 50%; } }
  `]
})
export class WhatsappButtonComponent {
  get link() { return whatsappUrl(); }
}
