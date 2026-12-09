import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';

import { CanonicalService } from './canonical';

describe('CanonicalService', () => {
  it('points every page to its address on the official domain', () => {
    const events = new Subject<unknown>();
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { events } }] });
    const document = TestBed.inject(DOCUMENT);
    const canonical = () =>
      document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;

    TestBed.inject(CanonicalService).start('https://jassyojeda.com/');
    events.next(new NavigationEnd(1, '/', '/'));
    expect(canonical()).toBe('https://jassyojeda.com/');

    events.next(new NavigationEnd(2, '/album/se-fue-el-verano?utm=ig#top', '/album/se-fue-el-verano'));
    expect(canonical()).toBe('https://jassyojeda.com/album/se-fue-el-verano');

    document.head.querySelector('link[rel="canonical"]')?.remove();
  });
});
