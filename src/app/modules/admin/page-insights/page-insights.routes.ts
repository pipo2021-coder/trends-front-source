// src/app/modules/admin/page-insights/page-insights.routes.ts
import { Routes } from '@angular/router';
import { PageInsightsGlobalComponent } from './global/page-insights-global.component';
import { PageInsightsMediaOutletComponent } from './media-outlet/page-insights-media-outlet.component';

export default [
  { path: '', component: PageInsightsGlobalComponent },
  { path: 'medios/:mediaOutletId', component: PageInsightsMediaOutletComponent },
] as Routes;
