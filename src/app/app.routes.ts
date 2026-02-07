import { Routes } from '@angular/router';

export const routes: Routes = [

  {
    path: 'products',
    loadComponent: () => import('./business/Pages/Product/list-product/list-product.component').then(m => m.ListProductComponent),
    data: {
      title: 'Dashboard'
    }

  },
  {
    path: 'login',
    loadComponent: () => import('./business/authentication/login/login.component'),
    data: {
      title: 'Login'
    }
  },
];
