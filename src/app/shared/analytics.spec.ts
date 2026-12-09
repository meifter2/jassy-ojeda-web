import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NavigationEnd, Router } from '@angular/router';
import { Subject } from 'rxjs';

import { AnalyticsService } from './analytics';

describe('AnalyticsService', () => {
  let events: Subject<unknown>;
  let document: Document;
  let count: jasmine.Spy;

  beforeEach(() => {
    events = new Subject();
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { events } }],
    });
    document = TestBed.inject(DOCUMENT);
    count = jasmine.createSpy('count');
    (window as unknown as { goatcounter?: unknown }).goatcounter = { count };
  });

  afterEach(() => {
    document.querySelectorAll('script[data-goatcounter]').forEach((script) => script.remove());
    delete (window as unknown as { goatcounter?: unknown }).goatcounter;
  });

  const navigate = (url: string) => events.next(new NavigationEnd(1, url, url));

  it('does nothing while there is no GoatCounter code', () => {
    TestBed.inject(AnalyticsService).start('');
    navigate('/videos');

    expect(document.querySelector('script[data-goatcounter]')).toBeNull();
    expect(count).not.toHaveBeenCalled();
  });

  it('loads GoatCounter and counts each page once, ignoring #anchors and ?queries', () => {
    TestBed.inject(AnalyticsService).start('jassyojeda');

    const script = document.querySelector<HTMLScriptElement>('script[data-goatcounter]');
    expect(script?.dataset['goatcounter']).toBe('https://jassyojeda.goatcounter.com/count');

    navigate('/');
    navigate('/#conciertos');
    navigate('/videos?utm_source=instagram');

    expect(count.calls.allArgs()).toEqual([[{ path: '/' }], [{ path: '/videos' }]]);
  });
});
