import { TestBed } from '@angular/core/testing';
import { CompanyImageComponent } from './company-image.component';

describe('Company image', () => {
  it('displays the image or a globe and recovers when the image changes', () => {
    const fixture = TestBed.createComponent(CompanyImageComponent);
    const element = fixture.nativeElement as HTMLElement;
    fixture.componentRef.setInput('company', 'Employer');
    fixture.detectChanges();
    expect(element.querySelector('.bi-globe')).not.toBeNull();

    fixture.componentRef.setInput('image', '<img src="https://example.test/logo.png">');
    fixture.componentRef.setInput('icon', 'bi-bank');
    fixture.detectChanges();
    const image = element.querySelector('img')!;
    expect(image.getAttribute('src')).toBe('https://example.test/logo.png');
    expect(image.getAttribute('alt')).toBe('Employer');
    expect(element.querySelector('.bi-globe')).toBeNull();

    image.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('.bi-bank')).not.toBeNull();

    fixture.componentRef.setInput('image', 'https://example.test/new.png');
    fixture.detectChanges();
    expect(element.querySelector('img')?.getAttribute('src')).toBe('https://example.test/new.png');
    expect(element.querySelector('.bi-globe')).toBeNull();

    fixture.componentRef.setInput('image', 'not-an-image');
    fixture.detectChanges();
    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelector('.bi-bank')).not.toBeNull();
    fixture.componentRef.setInput('icon', '');
    fixture.detectChanges();
    expect(element.querySelector('.bi-globe')).not.toBeNull();
  });
});
