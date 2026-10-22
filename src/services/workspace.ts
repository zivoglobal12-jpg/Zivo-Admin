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

/** An employee sees only the screens their pages include; everyone else is unrestricted. */
export function isEmployee(user: AdminUser | null): boolean {
  return user?.role === 'employee';
}

export function employeeCanOpen(user: AdminUser | null, tab: NavigationTab): boolean {
  if (!isEmployee(user)) return true;
  return (user?.allowedTabs || []).includes(tab);
}

/** Where an employee lands: the first screen they have, else their profile. */
export function employeeHome(user: AdminUser | null): NavigationTab {
  const tabs = (user?.allowedTabs || []).filter((t) => t !== 'profile');
  return (tabs[0] as NavigationTab) || 'profile';
}

/** Groups that live only in the buyer workspace for the main admin. */
export const BUYER_GROUPS = ['Buyer', 'Storefront'];

/** Screens only the main admin has. */
export const OWNER_TABS: NavigationTab[] = ['create-employee', 'buyer-admins', 'payout-appeals', 'payments-dashboard'];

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
