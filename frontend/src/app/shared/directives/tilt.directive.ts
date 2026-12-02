import { Directive, ElementRef, HostListener, inject } from '@angular/core';
import gsap from 'gsap';

@Directive({
  selector: '[appTilt]',
  standalone: true
})
export class TiltDirective {
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement;

  @HostListener('mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    const rect = this.el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;

    gsap.to(this.el, {
      rotateX: py * -6,
      rotateY: px * 6,
      transformPerspective: 700,
      duration: 0.4,
      ease: 'power2.out'
    });
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    gsap.to(this.el, { rotateX: 0, rotateY: 0, duration: 0.5, ease: 'power3.out' });
  }
}
