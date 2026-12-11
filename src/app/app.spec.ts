import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';

import { App } from './app';
import { AuthService } from './app/auth/auth.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should open the configured Ghostfolio URL without a login token', async () => {
    const auth = TestBed.inject(AuthService);
    const baseUrl = 'http://localhost:3333';
    const baseUrlSpy = vi.spyOn(auth, 'baseUrl').mockReturnValue(baseUrl);
    const authenticatedSpy = vi.spyOn(auth, 'isAuthenticated').mockReturnValue(true);
    const popup = { opener: window, location: { replace: vi.fn() } };
    const openSpy = vi.spyOn(window, 'open');
    vi.mocked(window.open, { partial: true, deep: true }).mockReturnValue(popup);

    try {
      const fixture = TestBed.createComponent(App);
      fixture.autoDetectChanges();
      await fixture.whenStable();

      const element: HTMLElement = fixture.nativeElement;
      const button = element.querySelector<HTMLButtonElement>('.ghostfolio-link-button');
      expect(button).not.toBeNull();
      button?.click();

      expect(openSpy).toHaveBeenCalledWith('', '_blank');
      expect(popup.opener).toBeNull();
      expect(popup.location.replace).toHaveBeenCalledExactlyOnceWith(baseUrl);
    } finally {
      openSpy.mockRestore();
      authenticatedSpy.mockRestore();
      baseUrlSpy.mockRestore();
    }
  });
});
