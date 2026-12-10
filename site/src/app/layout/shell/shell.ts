import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { SITE_CONFIG } from '../../core/site-config/site-config';
import { NavItem } from '../../shared/models/nav-item.model';

/**
 * Site frame adapted from the Blueprint's golden AppShell (DEV-003): header-only
 * navigation (horizontal from `lg`, off-canvas panel below), skip link, focus to
 * <main> after each navigation, and the footer.
 */
@Component({
  selector: 'fl-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closeMenu()' },
})
export class Shell {
  protected readonly navItems: readonly NavItem[] = [
    { label: 'خانه', path: '/', exact: true },
    { label: 'درباره ما', path: '/about' },
    { label: 'خروجی مدل‌ها', path: '/outputs' },
    { label: 'تماس با ما', path: '/contact' },
  ];
  protected readonly config = SITE_CONFIG;
  protected readonly year = new Date().getFullYear();
  protected readonly menuOpen = signal(false);
  protected readonly menuId = 'fl-mobile-nav';

  private readonly injector = inject(Injector);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly menuButton = viewChild.required<ElementRef<HTMLButtonElement>>('menuButton');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  constructor() {
    // Query-parameter changes (opening an asset dialog) are not page changes:
    // only a new path resets scroll and moves focus to <main>.
    let previousPath: string | null = null;
    inject(Router)
      .events.pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((e) => {
        const [path, fragment] = [e.urlAfterRedirects.split(/[?#]/)[0], e.urlAfterRedirects.split('#')[1]];
        const changed = previousPath !== null && path !== previousPath;
        previousPath = path;
        this.menuOpen.set(false);
        if (fragment) {
          // A lazy page may not be rendered yet when the router scrolls to the
          // anchor, so scroll (and move focus) once the view has rendered.
          afterNextRender(
            () => {
              const target = document.getElementById(decodeURIComponent(fragment));
              if (!target) return;
              target.scrollIntoView({ behavior: 'instant' });
              target.focus({ preventScroll: true });
            },
            { injector: this.injector },
          );
          return;
        }
        if (!changed) return;
        window.scrollTo({ top: 0, behavior: 'instant' });
        this.main().nativeElement.focus({ preventScroll: true });
      });
  }

  protected toggleMenu(): void {
    if (this.menuOpen()) {
      this.closeMenu();
      return;
    }
    this.menuOpen.set(true);
    afterNextRender(() => this.panel()?.nativeElement.querySelector<HTMLElement>('a[href]')?.focus(), {
      injector: this.injector,
    });
  }

  protected closeMenu(): void {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    this.menuButton().nativeElement.focus();
  }
}
