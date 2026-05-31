import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { QuillModule } from 'ngx-quill';
import { SharedModule } from '../../_metronic/shared/shared.module';
import { _ComponentNgZorroAntdModule } from '@/app/core/_module/component-ng-zorro-antd.module';

import { PortalLayoutComponent } from './portal-layout/portal-layout.component';
import { PortalHeaderComponent } from './portal-header/portal-header.component';
import { PortalFooterComponent } from './portal-footer/portal-footer.component';
import { PortalScrollTopComponent } from './portal-scroll-top/portal-scroll-top.component';
import { HomeComponent } from './home/home.component';
import { NewsComponent } from './news/news.component';
import { NewsDetailComponent } from './news-detail/news-detail.component';
import { AboutComponent } from './about/about.component';
import { ContactComponent } from './contact/contact.component';
import { FeedbackComponent } from './feedback/feedback.component';
import { PrivacyPolicyComponent } from './privacy-policy/privacy-policy.component';
import { TermsOfUseComponent } from './terms-of-use/terms-of-use.component';
import { PortalRevealDirective } from './portal-reveal.directive';

const routes: Routes = [
  {
    path: '',
    component: PortalLayoutComponent,
    children: [
      { path: '', component: HomeComponent },
      { path: 'about', component: AboutComponent },
      { path: 'news', component: NewsComponent },
      { path: 'news/:id', component: NewsDetailComponent },
      { path: 'contact', component: ContactComponent },
      { path: 'feedback', component: FeedbackComponent },
      { path: 'privacy-policy', component: PrivacyPolicyComponent },
      { path: 'terms-of-use', component: TermsOfUseComponent },
    ]
  }
];

@NgModule({
  declarations: [
    PortalLayoutComponent,
    PortalHeaderComponent,
    PortalFooterComponent,
    PortalScrollTopComponent,
    HomeComponent,
    NewsComponent,
    NewsDetailComponent,
    AboutComponent,
    ContactComponent,
    FeedbackComponent,
    PrivacyPolicyComponent,
    TermsOfUseComponent,
    PortalRevealDirective,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    _ComponentNgZorroAntdModule,
    RouterModule.forChild(routes),
    QuillModule.forRoot(),
    SharedModule,
  ]
})
export class PortalModule { }
