import { TestBed } from '@angular/core/testing';
import { ResolveFn } from '@angular/router';

import { scraperResolver } from './scraper.resolver';

describe('scraperResolver', () => {
  const executeResolver: ResolveFn<boolean> = (...resolverParameters) => 
      TestBed.runInInjectionContext(() => scraperResolver(...resolverParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeResolver).toBeTruthy();
  });
});
