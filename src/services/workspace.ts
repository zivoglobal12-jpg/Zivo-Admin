import type { NavigationTab } from '../types';
import type { AdminUser } from './api';

/**
 * The SELL panel has two workspaces:
 *  - main:  the full admin panel.
 *  - buyer: only the buyer storefront screens. A buyer_admin account always
 *           lands here; the main admin lands here when they sign in on the
 *           Buyer login page.
 * The backend enforces the same split, so this only shapes what is shown.
 */
export type Workspace = 'main' | 'buyer';

const KEY = 'sell_admin_workspace';

export function getWorkspace(user: AdminUser | null): Workspace {
  if (user?.role === 'buyer_admin') return 'buyer';
  return localStorage.getItem(KEY) === 'buyer' ? 'buyer' : 'main';
}

export function setWorkspace(workspace: Workspace) {
  localStorage.setItem(KEY, workspace);
}

/** Screens available in the buyer workspace. */
export const BUYER_TABS: NavigationTab[] = [
  'buyer-dashboard',
  'buyers',
  'buyer-details',
  'buyer-orders',
  'buyer-order-details',
  'buyer-returns',
  'buyer-payments',
  'buyer-holds',
  'buyer-offer-queue',
  'buyer-enquiries',
  'buyer-offers',
  'storefront-content',
  'buyer-coupons',
  'site-pages',
  'site-articles',
  'buyer-newsletter',
  'store-settings',
  'profile',
];
