import { AfterViewInit, Component, ElementRef, QueryList, ViewChildren } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import gsap from 'gsap';

import { routeAnimations } from './route-animations';
import { ParticleFieldComponent } from './shared/components/particle-field.component';
import { ModelIconComponent } from './shared/components/model-icon.component';
import { AgentCreatureComponent } from './shared/components/agent-creature.component';
import { PROVIDER_LIST } from './shared/providers';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    ParticleFieldComponent,
    ModelIconComponent,
    AgentCreatureComponent
  ],
  templateUrl: './app.component.html',
  animations: [routeAnimations]
})
export class AppComponent implements AfterViewInit {
  readonly navLinks = [
    { path: '/playground', label: 'Playground ✦' },
    { path: '/dashboard', label: 'Dashboard 📊' },
    { path: '/config', label: 'Routing Matrix ⚙️' },
    { path: '/agents', label: 'Agent Creatures 🐾' }
  ];

  readonly marqueeProviders = [...PROVIDER_LIST, ...PROVIDER_LIST];

  @ViewChildren('navLink') private navLinkRefs!: QueryList<ElementRef<HTMLAnchorElement>>;
  @ViewChildren('navLink', { read: RouterLinkActive }) private navLinkActives!: QueryList<RouterLinkActive>;

  constructor(private readonly router: Router) {}

  ngAfterViewInit(): void {
    this.movePillToActive(true);
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      requestAnimationFrame(() => this.movePillToActive(false));
    });
  }

  getAnimationState(outlet: RouterOutlet): string {
    return outlet.isActivated ? outlet.activatedRoute.snapshot.url.join('/') : '';
  }

  private movePillToActive(instant: boolean): void {
    const pill = document.getElementById('nav-pill');
    if (!pill || !this.navLinkRefs?.length) {
      return;
    }
    const activeIndex = this.navLinkActives.toArray().findIndex((a) => a.isActive);
    const el = this.navLinkRefs.toArray()[activeIndex === -1 ? 0 : activeIndex]?.nativeElement;
    if (!el) {
      return;
    }
    const target = { x: el.offsetLeft, width: el.offsetWidth };
    if (instant) {
      gsap.set(pill, target);
    } else {
      gsap.to(pill, { ...target, duration: 0.4, ease: 'power3.out' });
    }
  }
}
