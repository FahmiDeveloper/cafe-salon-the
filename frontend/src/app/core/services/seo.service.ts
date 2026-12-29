import { Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { APP_CONFIG } from '../config';

@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(private title: Title, private meta: Meta) {}

  set(title: string, description: string, image?: string, url?: string) {
    this.title.setTitle(`${title} | ${APP_CONFIG.cafeName}`);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: `${title} | ${APP_CONFIG.cafeName}` });
    this.meta.updateTag({ property: 'og:description', content: description });
    if (image) this.meta.updateTag({ property: 'og:image', content: image });
    if (url) this.meta.updateTag({ property: 'og:url', content: url });
  }
}
