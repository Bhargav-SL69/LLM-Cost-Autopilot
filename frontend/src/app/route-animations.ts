import { animate, group, query, style, transition, trigger } from '@angular/animations';

export const routeAnimations = trigger('routeAnimations', [
  transition('* <=> *', [
    query(':enter', [style({ opacity: 0, transform: 'translateY(10px)' })], { optional: true }),
    query(':leave', [style({ opacity: 1 })], { optional: true }),
    group([
      query(':leave', [animate('140ms ease-out', style({ opacity: 0 }))], { optional: true }),
      query(
        ':enter',
        [animate('260ms 90ms cubic-bezier(0.16, 1, 0.3, 1)', style({ opacity: 1, transform: 'translateY(0)' }))],
        { optional: true }
      )
    ])
  ])
]);
