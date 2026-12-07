import { Component, input, inject, signal, effect, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { firstValueFrom } from 'rxjs';

const iconCache = new Map<string, string>();

@Component({
    selector: 'app-icon',
    standalone: true,
    templateUrl: './icon.component.html',
    styleUrl: './icon.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class IconComponent {
    readonly name = input.required<string>();

    private readonly http = inject(HttpClient);
    private readonly sanitizer = inject(DomSanitizer);

    readonly svgContent = signal<SafeHtml>('');

    constructor() {
        effect(async () => {
            const iconName = this.name();
            if (!iconName) {
                this.svgContent.set('');
                return;
            }

            if (iconCache.has(iconName)) {
                const cached = iconCache.get(iconName)!;
                this.svgContent.set(this.sanitizer.bypassSecurityTrustHtml(cached));
                return;
            }

            try {
                const rawSvg = await firstValueFrom(
                    this.http.get(`icons/${iconName}.svg`, { responseType: 'text' })
                );
                iconCache.set(iconName, rawSvg);
                this.svgContent.set(this.sanitizer.bypassSecurityTrustHtml(rawSvg));
            } catch {
                this.svgContent.set('');
            }
        });
    }
}