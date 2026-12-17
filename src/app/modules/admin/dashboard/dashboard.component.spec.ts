import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('computeKpis sums datasets, counts active trends and crons', () => {
    const scrapers = [{ cronjob: true }, { cronjob: false }, { cronjob: true }];
    const datasets = [10, 5, 0];
    const trends = [[{}, {}], [{}], []];

    const kpis = component.computeKpis(scrapers, datasets, trends);

    expect(kpis).toEqual({
      activeScrapers: 3,
      totalDatasets: 15,
      activeTrends: 3,
      activeCrons: 2,
    });
  });

  it('computeKpis returns all zeros, including activeScrapers, for an empty scrapers array', () => {
    const kpis = component.computeKpis([], [], []);

    expect(kpis).toEqual({
      activeScrapers: 0,
      totalDatasets: 0,
      activeTrends: 0,
      activeCrons: 0,
    });
  });

  it('buildSentimentBreakdown flattens trends and counts by sentimiento', () => {
    const trends = [
      [{ sentimiento: 'ENOJO' }, { sentimiento: 'POSITIVO' }],
      [{ sentimiento: 'ENOJO' }],
    ];

    const breakdown = component.buildSentimentBreakdown(trends);

    expect(breakdown.labels).toEqual(['ENOJO', 'POSITIVO']);
    expect(breakdown.series).toEqual([2, 1]);
    expect(breakdown.colors).toEqual(['#ef4444', '#10b981']);
  });

  it('buildSentimentBreakdown falls back to a default color for unknown labels', () => {
    const trends = [[{ sentimiento: 'RARO' }]];

    const breakdown = component.buildSentimentBreakdown(trends);

    expect(breakdown.colors).toEqual(['#94a3b8']);
  });

  it('buildTopTrends flattens trends across scrapers, sorted by datasets_number desc', () => {
    const scrapers = [{ _id: 's1', name: 'Uno' }, { _id: 's2', name: 'Dos' }];
    const trends = [
      [{ tema_principal: 'A', palabra_clave: 'a', sentimiento: 'ENOJO', datasets_number: 3 }],
      [{ tema_principal: 'B', palabra_clave: 'b', sentimiento: 'POSITIVO', datasets_number: 7 }],
    ];

    const top = component.buildTopTrends(scrapers, trends);

    expect(top.length).toBe(2);
    expect(top[0]).toEqual({
      tema_principal: 'B',
      palabra_clave: 'b',
      sentimiento: 'POSITIVO',
      datasets_number: 7,
      scraperId: 's2',
      scraperName: 'Dos',
    });
    expect(top[1].scraperName).toBe('Uno');
  });

  it('buildTopTrends caps results at the given limit', () => {
    const scrapers = [{ _id: 's1', name: 'Uno' }];
    const trends = [[
      { tema_principal: 'A', palabra_clave: 'a', sentimiento: 'ENOJO', datasets_number: 1 },
      { tema_principal: 'B', palabra_clave: 'b', sentimiento: 'ENOJO', datasets_number: 2 },
      { tema_principal: 'C', palabra_clave: 'c', sentimiento: 'ENOJO', datasets_number: 3 },
    ]];

    const top = component.buildTopTrends(scrapers, trends, 2);

    expect(top.length).toBe(2);
    expect(top[0].tema_principal).toBe('C');
  });

  it('buildScraperRows combines scraper, dataset count and active trend count by index', () => {
    const scrapers = [
      { _id: 's1', name: 'Uno', cronjob: true, lastRunAt: 1700000000 },
      { _id: 's2', name: 'Dos', cronjob: false, lastRunAt: null },
    ];
    const datasets = [12, 0];
    const trends = [[{}, {}], []];

    const rows = component.buildScraperRows(scrapers, datasets, trends);

    expect(rows).toEqual([
      { id: 's1', name: 'Uno', datasets: 12, activeTrends: 2, cronjob: true, lastRunAt: 1700000000 },
      { id: 's2', name: 'Dos', datasets: 0, activeTrends: 0, cronjob: false, lastRunAt: null },
    ]);
  });

  it('mapTopAuthors normalizes fields and defaults missing numbers to 0', () => {
    const raw = [
      { _id: 'u1', nickName: 'Sarah', name: 'sarah_tt', avatar: 'a.jpg', profileUrl: 'p', verified: true, fans: 100, posts: 5, totalPlayCount: 900 },
      { _id: 'u2', name: 'sin_nick' },
    ];

    const mapped = component.mapTopAuthors(raw);

    expect(mapped[0]).toEqual({
      id: 'u1', nickName: 'Sarah', name: 'sarah_tt', avatar: 'a.jpg', profileUrl: 'p',
      verified: true, fans: 100, posts: 5, totalPlayCount: 900,
    });
    expect(mapped[1]).toEqual({
      id: 'u2', nickName: 'sin_nick', name: 'sin_nick', avatar: undefined, profileUrl: undefined,
      verified: false, fans: 0, posts: 0, totalPlayCount: 0,
    });
  });

  it('getSafeImageUrl proxies through images.weserv.nl, falling back to a placeholder when empty', () => {
    expect(component.getSafeImageUrl('https://cdn.tiktok.com/a.jpg'))
      .toBe('https://images.weserv.nl/?url=' + encodeURIComponent('https://cdn.tiktok.com/a.jpg') + '&output=jpg');
    expect(component.getSafeImageUrl('')).toContain('data:image/svg+xml');
  });
});
