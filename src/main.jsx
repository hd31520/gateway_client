
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const TOKEN_KEY = 'gatewayClientToken';
const ADMIN_TOKEN_KEY = 'gatewayAdminToken';
const FALLBACK_GATEWAY_API_URL = 'https://payment-gateway-server-ten.vercel.app';
const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_PAYMENT_GATEWAY_API_URL);
const YEARLY_PLAN_MONTHS = 12;
const YEARLY_PLAN_BILLABLE_MONTHS = 10;

const featureCards = [
  ['Secure Transactions', 'Token based APIs, encrypted wallet credentials, and controlled verification keep payment data protected.'],
  ['Real-time Notifications', 'Payment status updates are ready for dashboards, checkout pages, and merchant workflows.'],
  ['Seamless Integration', 'Connect WordPress, WHMCS, Laravel, SMM panels, React apps, or custom websites through API keys.'],
  ['24/7 Monitoring', 'Android SMS forwarding and server verification keep transaction processing always visible.']
];

const guideSteps = [
  ['01', 'Create an Account and Buy a Plan', 'Open your client portal, add your website, and choose the access window that fits your business.'],
  ['02', 'Add Brand and Wallet Credentials', 'Install the Android app, log in, add bKash or Nagad sender rules, and connect your website API key.'],
  ['03', 'Enjoy Payment Automation', 'Customers pay in a popup, SMS is forwarded, and your merchant checkout verifies sender number, amount, and time.']
];

const pricingPlans = [
  ['1 Website', '1 Month', 'Tk 60', '1 Website'],
  ['5 Websites', '1 Month', 'Tk 200', 'Up to 5 Websites'],
  ['20 Websites', '1 Month', 'Tk 400', 'Up to 20 Websites'],
  ['1 Website', '1 Year', 'Tk 600', '2 months free'],
  ['5 Websites', '1 Year', 'Tk 2000', '2 months free'],
  ['20 Websites', '1 Year', 'Tk 4000', '2 months free']
];

const planOptions = [
  { siteCount: 1, months: 1 },
  { siteCount: 5, months: 1 },
  { siteCount: 20, months: 1 },
  { siteCount: 1, months: 12 },
  { siteCount: 5, months: 12 },
  { siteCount: 20, months: 12 }
];

const documentationSteps = [
  ['01', 'Account Login', 'Client portal থেকে account login বা registration করুন। Login থাকলে main page এবং dashboard দুই জায়গাতেই logout দেখা যাবে.'],
  ['02', 'Brand Payment', 'Opening charge gateway bKash/Nagad এ পাঠিয়ে brand form-এ payment reference দিন.'],
  ['03', 'Auto Approval', 'Gateway SMS reference এবং amount মিললে কোনো manual approval লাগবে না; brand auto active হবে.'],
  ['04', 'Android App', 'Brand active হলে Android app download করুন, client account দিয়ে login করুন, এবং SMS permission allow করুন.'],
  ['05', 'Popup Checkout', 'Customer payment button চাপলে GatewayFlow popup open হবে। Customer sender number দিবে, payment reference দিতে হবে না.'],
  ['06', 'Payment Verify', 'Android app SMS sync করলে sender number, exact amount, এবং payment time মিলিয়ে transaction auto verify হবে.']
];

const documentationNotes = [
  'Android app home screen-এ server/API link দেখানো হয় না.',
  'Logout করলে app local session clear করে এবং server session revoke করার চেষ্টা করে.',
  'Website credential matched gateway payment SMS পেলে unlock হয়.',
  'Customer payment verify করতে payment reference লাগে না; sender number, amount এবং payment time মিলতে হবে.',
  'Gateway SMS অথবা অন্য merchant account-এর SMS দিয়ে customer payment approve হবে না.'
];

const sidebarItems = [
  'Dashboard', 'Add Funds', 'Payment Link', 'Transactions', 'Invoice', 'Data', 'Brands', 'Devices',
  'Payment Settings', 'Others', 'Affiliates', 'Support Tickets', 'Plans', 'My Plan', 'Currency',
  'Android App', 'Home Page', 'SMS List', 'Developer Docs', 'Our Support'
];

const adminMenuItems = ['Overview', 'Brand Requests', 'Billing Requests', 'Merchant Verify', 'Payments', 'History', 'Clients', 'Devices', 'Support', 'Settings'];

const portalMenuRoutes = {
  Dashboard: '',
  'Add Funds': 'add-funds',
  'Payment Link': 'payment-link',
  Transactions: 'transactions',
  Invoice: 'invoice',
  Data: 'data',
  Brands: 'brands',
  Devices: 'devices',
  'Payment Settings': 'payment-settings',
  Others: 'others',
  Affiliates: 'affiliates',
  'Support Tickets': 'support-tickets',
  Plans: 'plans',
  'My Plan': 'my-plan',
  Currency: 'currency',
  'Android App': 'android-app',
  'Home Page': 'home-page',
  'SMS List': 'sms-list',
  'Developer Docs': 'developer-docs',
  'Our Support': 'our-support'
};

const adminMenuRoutes = {
  Overview: '',
  'Brand Requests': 'brand-requests',
  'Billing Requests': 'billing-requests',
  'Merchant Verify': 'merchant-verify',
  Payments: 'payments',
  History: 'history',
  Clients: 'clients',
  Devices: 'devices',
  Support: 'support',
  Settings: 'settings'
};

const defaultPortalMenu = 'Dashboard';
const defaultAdminMenu = 'Overview';

const defaultSettings = {
  currency: 'BDT',
  timezone: 'Asia/Dhaka',
  webhookUrl: '',
  successUrl: '',
  cancelUrl: '',
  autoVerify: true,
  paymentMethods: ['bkash', 'nagad', 'rocket'],
  invoicePrefix: 'INV',
  supportEmail: 'support@gatewayflow.local'
};

const emptyPortalData = {
  summary: {
    walletBalance: 0,
    completedAmount: 0,
    completedTodayAmount: 0,
    pendingAmount: 0,
    pendingTransactions: 0,
    pendingMerchantAmount: 0,
    pendingMerchantVerifications: 0,
    storedData: 0,
    completedTransactions: 0,
    unpaidInvoices: 0,
    openTickets: 0,
    billingRequests: 0,
    activeWebsites: 0,
    dueWebsites: 0,
    activeBrands: 0,
    pendingBrands: 0,
    devices: 0,
    monthlyFee: 60,
    brandOpeningFee: 60
  },
  adminPayment: {
    brandOpeningFee: 60,
    bkashNumber: '',
    nagadNumber: ''
  },
  appDownload: {
    url: '/gatewayflow-android.apk',
    unlocked: false
  },
  websites: [],
  payments: [],
  transactions: [],
  merchantHistory: [],
  renewals: [],
  billingRequests: [],
  invoices: [],
  devices: [],
  settings: defaultSettings,
  tickets: [],
  plans: [],
  docs: [],
  merchantGuide: {
    title: '',
    subtitle: '',
    gatewayUrl: '',
    widgetUrl: '',
    localGatewayUrl: '',
    localWidgetUrl: '',
    steps: [],
    snippet: [],
    verifySnippet: [],
    checklist: []
  }
};

const emptyAdminData = {
  summary: {
    totalClients: 0,
    totalBrands: 0,
    pendingBrands: 0,
    activeBrands: 0,
    pendingBilling: 0,
    pendingMerchantVerifications: 0,
    totalSms: 0,
    totalSmsAmount: 0,
    adminIncomeAmount: 0,
    adminIncomeCount: 0,
    unusedAdminAmount: 0
  },
  config: {
    email: '',
    bkashNumber: '',
    nagadNumber: '',
    brandOpeningFee: 60,
    androidAppDownloadUrl: '/gatewayflow-android.apk'
  },
  clients: [],
  brands: [],
  billingRequests: [],
  payments: [],
  accountHistory: [],
  merchantVerifications: [],
  devices: [],
  tickets: []
};

function normalizeRouteSlug(value) {
  return String(value || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function resolveMenuFromPath(routeMap, slug, fallback) {
  const normalizedSlug = normalizeRouteSlug(slug);
  const entry = Object.entries(routeMap).find(([, routeSlug]) => routeSlug === normalizedSlug);
  return entry ? entry[0] : fallback;
}

function resolveRouteState() {
  const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hashRoute = window.location.hash.replace(/^#\/?/, '').toLowerCase();

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return {
      view: 'admin',
      activeMenu: defaultPortalMenu,
      activeAdminMenu: resolveMenuFromPath(adminMenuRoutes, pathname.slice('/admin'.length), defaultAdminMenu)
    };
  }

  if (pathname === '/portal' || pathname.startsWith('/portal/')) {
    return {
      view: 'portal',
      activeMenu: resolveMenuFromPath(portalMenuRoutes, pathname.slice('/portal'.length), defaultPortalMenu),
      activeAdminMenu: defaultAdminMenu
    };
  }

  if (hashRoute === 'admin' || hashRoute.startsWith('admin/')) {
    return {
      view: 'admin',
      activeMenu: defaultPortalMenu,
      activeAdminMenu: resolveMenuFromPath(adminMenuRoutes, hashRoute.slice('admin'.length), defaultAdminMenu)
    };
  }

  if (hashRoute === 'portal' || hashRoute.startsWith('portal/')) {
    return {
      view: 'portal',
      activeMenu: resolveMenuFromPath(portalMenuRoutes, hashRoute.slice('portal'.length), defaultPortalMenu),
      activeAdminMenu: defaultAdminMenu
    };
  }

  if (localStorage.getItem(ADMIN_TOKEN_KEY)) {
    return { view: 'admin', activeMenu: defaultPortalMenu, activeAdminMenu: defaultAdminMenu };
  }

  if (localStorage.getItem(TOKEN_KEY)) {
    return { view: 'portal', activeMenu: defaultPortalMenu, activeAdminMenu: defaultAdminMenu };
  }

  return { view: 'home', activeMenu: defaultPortalMenu, activeAdminMenu: defaultAdminMenu };
}

function viewPath(viewName, menuName = '') {
  if (viewName === 'admin') {
    const route = adminMenuRoutes[menuName] || '';
    return route ? `/admin/${route}` : '/admin';
  }

  if (viewName === 'portal') {
    const route = portalMenuRoutes[menuName] || '';
    return route ? `/portal/${route}` : '/portal';
  }

  return '/';
}

function isAdminAccount(account) {
  const role = String(account?.role || account?.userRole || '').trim().toLowerCase();
  return role === 'admin';
}

function computePlanAmount(siteCount) {
  const n = Number(siteCount || 1) || 1;
  if (n <= 1) return 60;
  if (n <= 5) return 200;
  if (n <= 20) return 400;
  return 400 + Math.max(0, n - 20) * 10;
}

function computePlanTotalAmount(siteCount, months = 1) {
  const cleanMonths = Number(months || 1) || 1;
  const billableMonths = cleanMonths === YEARLY_PLAN_MONTHS ? YEARLY_PLAN_BILLABLE_MONTHS : cleanMonths;
  return computePlanAmount(siteCount) * billableMonths;
}

function planOptionValue(option) {
  return `${option.siteCount}:${option.months}`;
}

function parsePlanOption(value) {
  const [siteCount, months] = String(value || '1:1').split(':').map((item) => Number(item) || 1);
  return { siteCount, months };
}

function planOptionLabel(option) {
  const total = computePlanTotalAmount(option.siteCount, option.months);
  const duration = option.months === YEARLY_PLAN_MONTHS ? '1 year' : `${option.months} month`;
  const sites = option.siteCount === 1 ? '1 website' : `${option.siteCount} websites`;
  const suffix = option.months === YEARLY_PLAN_MONTHS ? ' - 2 months free' : '';
  return `${sites} - ${duration} - ${formatMoney(total)}${suffix}`;
}

function App() {
  const initialRouteState = resolveRouteState();
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || localStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem(ADMIN_TOKEN_KEY) || '');
  const [client, setClient] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [websites, setWebsites] = useState([]);
  const [portalData, setPortalData] = useState(emptyPortalData);
  const [adminData, setAdminData] = useState(emptyAdminData);
  const [response, setResponse] = useState({ ready: true, server: 'Vercel gateway' });
  const [authMessage, setAuthMessage] = useState('');
  const [adminMessage, setAdminMessage] = useState('');
  const [websiteMessage, setWebsiteMessage] = useState('');
  const [checkoutMessage, setCheckoutMessage] = useState('');
  const [routeMessage, setRouteMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadingPortal, setLoadingPortal] = useState(false);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [view, setView] = useState(() => initialRouteState.view);
  const [activeMenu, setActiveMenu] = useState(() => initialRouteState.activeMenu);
  const [activeAdminMenu, setActiveAdminMenu] = useState(() => initialRouteState.activeAdminMenu);

  const stats = useMemo(() => {
    const summary = portalData.summary || emptyPortalData.summary;
    return {
      active: summary.activeWebsites ?? websites.filter((site) => site.subscriptionStatus === 'active').length,
      due: summary.dueWebsites ?? Math.max(websites.length - (summary.activeWebsites || 0), 0),
      dueAmount: (summary.dueWebsites || 0) * (summary.monthlyFee || 60)
    };
  }, [portalData.summary, websites]);

  useEffect(() => {
    if (token) loadClient();
  }, [token]);

  useEffect(() => {
    if (!token || view !== 'portal') return undefined;
    const timer = window.setInterval(() => {
      loadClient({ silent: true });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [token, view]);

  useEffect(() => {
    if (adminToken) loadAdmin(adminToken);
  }, [adminToken]);

  useEffect(() => {
    const onPopState = () => {
      const nextRouteState = resolveRouteState();
      setView(nextRouteState.view);
      setActiveMenu(nextRouteState.activeMenu);
      setActiveAdminMenu(nextRouteState.activeAdminMenu);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (view === 'home') return;
    const nextPath = viewPath(view, view === 'portal' ? activeMenu : activeAdminMenu);
    const currentPath = `${window.location.pathname}${window.location.search}`;
    if (currentPath !== nextPath || window.location.hash) {
      window.history.replaceState({ view, activeMenu, activeAdminMenu }, '', nextPath);
    }
  }, []);

  function navigateView(nextView, { replace = false, menuName } = {}) {
    const nextMenuName = nextView === 'portal' ? (menuName || defaultPortalMenu) : nextView === 'admin' ? (menuName || defaultAdminMenu) : '';
    const path = viewPath(nextView, nextMenuName);
    const currentPath = `${window.location.pathname}${window.location.search}`;
    setView(nextView);
    if (nextView === 'portal') setActiveMenu(nextMenuName);
    if (nextView === 'admin') setActiveAdminMenu(nextMenuName);
    if (currentPath !== path || window.location.hash) {
      const method = replace ? 'replaceState' : 'pushState';
      window.history[method]({ view: nextView }, '', path);
    }
  }

  async function api(path, options = {}) {
    const headers = { Accept: 'application/json' };
    const init = { method: options.method || 'GET', headers };
    if (options.token) headers.Authorization = `Bearer ${options.token}`;
    else if (options.adminAuth) headers.Authorization = `Bearer ${adminToken}`;
    else if (options.auth) headers.Authorization = `Bearer ${token}`;
    if (options.apiKey) headers['X-API-Key'] = options.apiKey;
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body);
    }

    try {
      const apiPath = `/api${path}`;
      const res = await fetch(`${API_BASE_URL}${apiPath}`, init);
      const data = await res.json().catch(() => ({}));
      setResponse({ path: apiPath, httpStatus: res.status, ...data });
      return { ok: res.ok, status: res.status, data };
    } catch (error) {
      const data = { success: false, error: 'Request failed', message: error.message };
      setResponse(data);
      return { ok: false, status: 0, data };
    }
  }

  async function loadAdmin(tokenOverride = adminToken || token) {
    setLoadingAdmin(true);
    const result = await api('/admin', { token: tokenOverride });
    setLoadingAdmin(false);
    if (!result.ok) {
      if (result.status === 401 || result.status === 403) await logoutAdmin(false, false);
      else setAdminMessage(errorMessage(result.data, 'Operations dashboard load failed'));
      return;
    }
    setAdmin(result.data.admin || admin);
    setAdminData(normalizeAdminData(result.data));
    setAdminMessage('');
  }

  async function authenticate(mode, formData) {
    setBusy(true);
    setAuthMessage(mode === 'register' ? 'Creating account...' : 'Logging in...');
    const result = await api(mode === 'register' ? '/client/register' : '/client/login', { method: 'POST', body: formData });
    setBusy(false);
    if (!result.ok || !result.data.token) {
      setAuthMessage(errorMessage(result.data, 'Authentication failed'));
      return;
    }
    setClient(result.data.client || null);
    const account = result.data.client || null;
    const adminSession = isAdminAccount(account);
    if (adminSession) {
      localStorage.setItem(TOKEN_KEY, result.data.token);
      setToken(result.data.token);
      localStorage.setItem(ADMIN_TOKEN_KEY, result.data.token);
      setAdminToken(result.data.token);
      setAdmin(account);
      setAdminData(normalizeAdminData({
        admin: account,
        config: {
          ...emptyAdminData.config,
          email: account?.email || '',
          brandOpeningFee: account?.brandOpeningFee || emptyAdminData.config.brandOpeningFee
        }
      }));
      navigateView('admin');
    } else {
      localStorage.setItem(TOKEN_KEY, result.data.token);
      setToken(result.data.token);
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      setAdminToken('');
      setAdmin(null);
      setAdminData(emptyAdminData);
      navigateView('portal');
    }
    setAuthMessage('Welcome in.');
  }

  async function loadClient(options = {}) {
    if (!options.silent) setLoadingPortal(true);
    const result = await api('/client/me?view=dashboard', { auth: true });
    if (!options.silent) setLoadingPortal(false);
    if (!result.ok) {
      if (result.status === 401 || result.status === 403) await logout(false, false);
      return;
    }
    setClient(result.data.client || null);
    setWebsites(result.data.websites || []);
    setPortalData(normalizePortalData(result.data));
  }

  async function logout(goHome = true, revokeToken = true) {
    const currentToken = token;
    if (revokeToken && currentToken) {
      await api('/client/logout', { method: 'POST', token: currentToken });
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setClient(null);
    setWebsites([]);
    setPortalData(emptyPortalData);
    setAdminToken('');
    setAdmin(null);
    setAdminData(emptyAdminData);
    setResponse({ success: true, message: 'Logged out' });
    if (goHome) navigateView('home');
  }

  async function logoutAdmin(goHome = true, revokeToken = true) {
    const currentToken = adminToken || token;
    if (revokeToken && currentToken) {
      await api('/logout', { method: 'POST', token: currentToken });
    }
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setAdminToken('');
    setAdmin(null);
    setAdminData(emptyAdminData);
    setAdminMessage('');
    setToken('');
    setClient(null);
    setWebsites([]);
    setPortalData(emptyPortalData);
    setResponse({ success: true, message: 'Logged out' });
    if (goHome) navigateView('home');
  }

  async function updateAdminBrand(payload) {
    setAdminMessage('Saving brand update...');
    const result = await api('/admin', { method: 'PATCH', adminAuth: true, body: { action: 'brand', ...payload } });
    if (!result.ok) {
      setAdminMessage(errorMessage(result.data, 'Brand update failed'));
      return false;
    }
    setAdminMessage(result.data.message || 'Brand updated.');
    await loadAdmin();
    return true;
  }

  async function updateAdminUser(payload) {
    setAdminMessage('Saving user update...');
    const result = await api('/admin', { method: 'PATCH', adminAuth: true, body: { action: 'user', ...payload } });
    if (!result.ok) {
      setAdminMessage(errorMessage(result.data, 'User update failed'));
      return false;
    }
    setAdminMessage('User updated.');
    await loadAdmin();
    return true;
  }

  async function updateAdminPayment(id, status) {
    setAdminMessage('Updating payment record...');
    const result = await api('/payments', { method: 'PATCH', adminAuth: true, body: { id, status } });
    if (!result.ok) {
      setAdminMessage(errorMessage(result.data, 'Payment update failed'));
      return false;
    }
    setAdminMessage('Payment record updated.');
    await loadAdmin();
    return true;
  }

  async function updateAdminMerchantVerification(payload) {
    setAdminMessage('Updating merchant verification...');
    const result = await api('/admin', { method: 'PATCH', adminAuth: true, body: { action: 'merchantVerification', ...payload } });
    if (!result.ok) {
      setAdminMessage(errorMessage(result.data, 'Merchant verification update failed'));
      return false;
    }
    setAdminMessage(result.data.message || 'Merchant verification updated.');
    await loadAdmin();
    return true;
  }

  async function addWebsite(formData) {
    setWebsiteMessage('Adding website...');
    const result = await api('/client/websites', { method: 'POST', auth: true, body: formData });
    if (!result.ok) {
      setWebsiteMessage(errorMessage(result.data, 'Website add failed'));
      return false;
    }
    setWebsiteMessage(result.data.message || 'Brand saved. API key unlocks when gateway SMS payment matches.');
    await loadClient();
    setActiveMenu(result.data.autoApproved ? 'Developer Docs' : 'Add Funds');
    return true;
  }

  async function editWebsite(websiteId, formData) {
    setWebsiteMessage('Updating website...');
    const result = await api('/client/websites', { method: 'PUT', auth: true, body: { id: websiteId, ...formData } });
    if (!result.ok || !result.data.success) {
      const errorMsg = errorMessage(result.data, 'Website update failed');
      setWebsiteMessage(errorMsg);
      return { success: false, error: errorMsg };
    }
    setWebsiteMessage(result.data.message || 'Brand updated successfully.');
    await loadClient();
    return { success: true };
  }

  async function renewWebsite(site, payerNumber, siteCount = 1, months = 1) {
    const sc = Number(siteCount || 1) || 1;
    const duration = Number(months || 1) || 1;
    const amount = siteCount ? computePlanTotalAmount(sc, duration) : Number(site.brandCharge || site.monthlyFee || portalData.adminPayment.brandOpeningFee || 60);
    const result = await api('/client/me?resource=billing', {
      method: 'POST',
      auth: true,
      body: { websiteId: site.id, payer_number: payerNumber, payment_time: new Date().toISOString(), amount, months: duration, siteCount: sc }
    });
    if (!result.ok) return errorMessage(result.data, 'Renew failed');
    await loadClient();
    return result.data.message || `Payment reference saved for Tk ${amount}. Access will update for ${duration} month${duration > 1 ? 's' : ''} when gateway SMS matches.`;
  }

  async function verifyPayment(payload) {
    const site = websites.find((item) => item.id === payload.websiteId);
    if (!site) {
      setCheckoutMessage('Select a website first.');
      return { success: false, error: 'Select a website first.' };
    }
    setCheckoutMessage('Verifying payment...');
    const result = await api('/merchant/verify', {
      method: 'POST',
      apiKey: site.apiKey,
      body: {
        domain: site.domain,
        amount: Number(payload.amount),
        payer_number: payload.payerNumber,
        payment_time: payload.paymentTime,
        order_id: payload.orderId,
        seller_name: payload.sellerName,
        buyer_name: payload.buyerName,
        payment_method: payload.walletProvider,
        receiver_number: payload.receiverNumber,
        return_url: payload.returnUrl
      }
    });
    if (!result.ok || !result.data.success) {
      const message = errorMessage(result.data, 'Payment verification failed');
      setCheckoutMessage(message);
      return { success: false, error: message, ...(result.data || {}) };
    }
    setCheckoutMessage(paymentVerificationMessage(result.data));
    await loadClient();
    return result.data;
  }

  async function pollPaymentStatus({ websiteId, requestId }) {
    const site = websites.find((item) => item.id === websiteId);
    if (!site || !requestId) return { success: false, error: 'Payment request not found.' };
    const result = await api(`/merchant/verify?request_id=${encodeURIComponent(requestId)}&domain=${encodeURIComponent(site.domain)}`, {
      method: 'GET',
      apiKey: site.apiKey
    });
    if (result.ok && result.data.success) await loadClient({ silent: true });
    return result.data || { success: false, error: 'Payment status request failed.' };
  }

  async function saveSettings(settings) {
    setRouteMessage('Saving settings...');
    const result = await api('/client/me?resource=settings', { method: 'PATCH', auth: true, body: settings });
    if (!result.ok) {
      setRouteMessage(errorMessage(result.data, 'Settings save failed'));
      return false;
    }
    setRouteMessage('Settings saved.');
    await loadClient();
    return true;
  }

  async function createTicket(ticket) {
    setRouteMessage('Creating support ticket...');
    const result = await api('/client/me?resource=support', { method: 'POST', auth: true, body: ticket });
    if (!result.ok) {
      setRouteMessage(errorMessage(result.data, 'Ticket create failed'));
      return false;
    }
    setRouteMessage('Support ticket created.');
    await loadClient();
    return true;
  }

  if (view === 'portal') {
    return (
      <Portal
        token={token}
        client={client}
        websites={websites}
        portalData={portalData}
        stats={stats}
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        response={response}
        authMessage={authMessage}
        websiteMessage={websiteMessage}
        checkoutMessage={checkoutMessage}
        routeMessage={routeMessage}
        busy={busy}
        loadingPortal={loadingPortal}
        onHome={() => navigateView('home')}
        onNavigateMenu={(menuName) => navigateView('portal', { menuName })}
        onLogout={logout}
        onRefresh={loadClient}
        onAuth={authenticate}
        onAddWebsite={addWebsite}
        onRenewWebsite={renewWebsite}
        onEditWebsite={editWebsite}
        onVerifyPayment={verifyPayment}
        onPollPaymentStatus={pollPaymentStatus}
        onSaveSettings={saveSettings}
        onCreateTicket={createTicket}
      />
    );
  }

  if (view === 'admin') {
    return (
      <AdminDashboard
        adminToken={adminToken}
        admin={admin}
        adminData={adminData}
        activeAdminMenu={activeAdminMenu}
        setActiveAdminMenu={setActiveAdminMenu}
        adminMessage={adminMessage}
        busy={busy}
        loadingAdmin={loadingAdmin}
        onHome={() => navigateView('home')}
        onOpenPortal={() => navigateView('portal')}
        onNavigateMenu={(menuName) => navigateView('admin', { menuName })}
        onLogout={logoutAdmin}
        onRefresh={() => loadAdmin()}
        onAuth={(formData) => authenticate('login', formData)}
        onUpdateBrand={updateAdminBrand}
        onUpdateUser={updateAdminUser}
        onUpdatePayment={updateAdminPayment}
        onUpdateMerchantVerification={updateAdminMerchantVerification}
      />
    );
  }

  const isAdminSession = Boolean(adminToken || (client && isAdminAccount(client)));

  return (
    <Landing
      hasClientSession={Boolean(token)}
      hasAdminSession={isAdminSession}
      onOpenPortal={() => navigateView('portal')}
      onOpenAdmin={() => navigateView(isAdminSession ? 'admin' : 'portal')}
      onLogout={() => logout(false)}
      onLogoutAdmin={() => logoutAdmin(false)}
    />
  );
}

function Landing({ hasClientSession, hasAdminSession, onOpenPortal, onOpenAdmin, onLogout, onLogoutAdmin }) {
  return (
    <main className="site-shell">
      <header className="top-nav">
        <a className="brand" href="#home"><span>G</span>GatewayFlow</a>
        <nav>
          {['Home', 'Features', 'Guide', 'Documentation', 'Pricing', 'Blog'].map((item) => (
            <a key={item} href={`#${item.toLowerCase().replaceAll(' ', '-')}`}>{item}</a>
          ))}
        </nav>
        <div className="top-actions">
          <button type="button" onClick={onOpenPortal}>Dashboard</button>
          {hasClientSession && !hasAdminSession ? <button type="button" className="danger-button" onClick={onLogout}>Logout</button> : null}
          {hasAdminSession ? <button type="button" className="ghost-button" onClick={onOpenAdmin}>Operations</button> : null}
          {hasAdminSession ? <button type="button" className="danger-button" onClick={onLogoutAdmin}>Logout</button> : null}
        </div>
      </header>

      <section id="home" className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Payment automation for Bangladesh</p>
          <h1>Accept payments. Verify them automatically.</h1>
          <p>Connect your mobile wallet to your website. GatewayFlow matches incoming payment SMS with customer orders and records the result in your dashboard.</p>
          <div className="button-row">
            <button type="button" onClick={onOpenPortal}>Open Portal</button>
            {hasAdminSession ? <button type="button" className="ghost-button" onClick={onOpenAdmin}>Operations</button> : null}
            {hasClientSession && !hasAdminSession ? <button type="button" className="danger-button" onClick={onLogout}>Logout</button> : null}
          </div>
        </div>
        <div className="hero-visual">
          <div className="phone-preview">
            <span className="notch" />
            <div className="ticket success"><small>Success</small><strong>Tk 500.00</strong><span>DDR0KZ5CDU</span></div>
            <div className="ticket pending"><small>Pending</small><strong>Tk 300.00</strong><span>Awaiting Sync</span></div>
          </div>
          <div className="float-card one"><small>API</small><strong>Live Verify</strong></div>
          <div className="float-card two"><small>Android</small><strong>SMS Connected</strong></div>
        </div>
      </section>

      <section id="features" className="section-block">
        <SectionIntro eyebrow="Features" title="Payment Gateway Automation Features" text="Streamline payment processing with powerful automation tools, secure transaction checks, instant updates, and reliable monitoring." />
        <div className="feature-grid">
          {featureCards.map(([title, text], index) => <FeatureCard key={title} index={index} title={title} text={text} />)}
        </div>
      </section>

      <section className="split-section">
        <div className="analytics-art"><span /><span /><span /><span /><span /></div>
        <div>
          <p className="eyebrow">Powerful automation</p>
          <h2>Streamline transactions with payment automation.</h2>
          <p>Unlock a secure and modern interface that simplifies complex payment processes, reduces manual errors, and improves customer experience.</p>
          <div className="metric-grid">
            <Metric value="0+" label="Happy Clients" />
            <Metric value="04" label="Transactions" />
            <Metric value="0+" label="Reviews" />
            <Metric value="8+" label="Methods" />
          </div>
        </div>
      </section>

      <section id="guide" className="section-block">
        <SectionIntro eyebrow="Guide" title="How it works - 3 easy steps" text="Create an account, connect wallet credentials, install the Android app, and start automating payment verification." />
        <div className="step-grid">
          {guideSteps.map(([num, title, text]) => <StepCard key={num} num={num} title={title} text={text} />)}
        </div>
      </section>

      <DocumentationSection />

      <section id="pricing" className="section-block">
        <SectionIntro eyebrow="Pricing" title="Best and simple pricing" text="Choose a package for your site count and duration. Each plan supports unlimited transactions and free support." />
        <div className="pricing-grid">
          {pricingPlans.map(([name, duration, price, sites], index) => (
            <article className={`price-card ${index === 3 ? 'hot' : ''}`} key={name}>
              <div className="price-icon" />
              <h3>{name}</h3>
              <p>{duration}</p>
              <strong>{price}</strong>
              <ul>
                <li>{sites}</li>
                <li>Unlimited Transactions</li>
                <li>Personal, Agent, and Merchant Options</li>
                <li>Free Support</li>
              </ul>
              <button type="button" onClick={onOpenPortal}>Buy Now</button>
            </article>
          ))}
        </div>
        <p className="pricing-note">Not sure what to choose? Check all plan packages inside the portal.</p>
      </section>

      <section id="developer-page" className="split-section cta-section">
        <div>
          <LineBurst />
          <p className="eyebrow">Automation</p>
          <h2>Experience the power of payment automation.</h2>
          <p>Use secure dashboard credentials, Android app login for SMS forwarding, and workspace tools for websites, invoices, plans, and payment settings.</p>
          <button type="button" onClick={onOpenPortal}>Get Started</button>
        </div>
        <div className="layout-preview">
          <div><span>Checkout</span><strong>Tk 1,400.00</strong><small>bKash, Nagad, Rocket</small></div>
          <div><span>Verification</span><strong>Real-time Sync</strong><small>Sender number + amount + time</small></div>
        </div>
      </section>

      <section className="section-block supported-block">
        <SectionIntro eyebrow="Integrations" title="Our supported payment gateways" text="Connect trusted payment methods and popular platforms for seamless business transactions." />
        <TagCloud title="Gateways" tags={['bKash', 'Nagad', 'Rocket', 'Upay', 'Tap', 'Bank Transfer', 'Agent Wallet', 'Merchant Wallet']} />
        <TagCloud title="Platforms" tags={['PHP', 'Laravel', 'WordPress', 'WHMCS', 'Magento', 'Shopify', 'React', 'Angular', 'SMM Panels', 'Custom Apps']} />
      </section>

      <section id="blog" className="section-block updates-block">
        <LineBurst />
        <SectionIntro eyebrow="Latest Updates" title="Build faster with payment automation" text="Automate payments with a seamless, secure, and modern interface for business operators and developers." />
        <div className="updates-grid">
          <UpdateCard title="Unlock automated payments" label="9K+ Automation" text="Reduce manual payment checks with Android SMS forwarding and API verification." />
          <UpdateCard title="User-friendly design" label="Interface" text="Manage wallets, sites, credentials, and transaction reports from one workspace." />
          <UpdateCard title="Instant transaction updates" label="Real-Time Sync" text="Keep dashboards and merchant checkouts aligned with the latest payment state." />
        </div>
      </section>

      <footer className="site-footer">
        <div><a className="brand" href="#home"><span>G</span>GatewayFlow</a><p>support@gatewayflow.local</p></div>
        <div><h4>Useful Links</h4><a href="#home">Home</a><a href="#documentation">Documentation</a><a href="#pricing">Pricing</a><a href="#blog">Blog</a></div>
        <div><h4>Help and Support</h4><a href="#guide">How it works</a><a href="#features">FAQs</a><a href="#documentation">Terms and conditions</a><a href="#documentation">Privacy Policy</a></div>
        <p className="copyright">© Copyrights 2026. All rights reserved.</p>
      </footer>
    </main>
  );
}

function DocumentationSection() {
  return (
    <section id="documentation" className="section-block docs-section">
      <SectionIntro
        eyebrow="Documentation"
        title="সহজ সেটআপ ডকুমেন্ট"
        text="শুধু দরকারি ধাপগুলো রাখা হয়েছে, যাতে merchant account, operations, এবং Android app setup দ্রুত বুঝতে পারেন."
      />
      <div className="doc-flow" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="doc-grid">
        {documentationSteps.map(([num, title, text], index) => (
          <article className="doc-card" style={{ '--delay': `${index * 0.12}s` }} key={num}>
            <span className="doc-num">{num}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <div className="doc-note-panel">
        <div>
          <p className="eyebrow">Important</p>
          <h3>Security and usage notes</h3>
        </div>
        <ul>
          {documentationNotes.map((note) => <li key={note}>{note}</li>)}
        </ul>
      </div>
    </section>
  );
}

function Portal(props) {
  const { token, activeMenu, onNavigateMenu, onHome, onLogout } = props;
  return (
    <main className={`portal-shell ${token ? '' : 'portal-login-shell'}`}>
      {token ? (
        <aside className="portal-sidebar">
          <button type="button" className="brand sidebar-brand" onClick={onHome}><span>G</span>GatewayFlow</button>
          <nav>
            {sidebarItems.map((item) => {
              const route = viewPath('portal', item);
              return (
                <a
                  key={item}
                  href={route}
                  className={activeMenu === item ? 'active' : ''}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigateMenu(item);
                  }}
                >
                  {item}
                </a>
              );
            })}
          </nav>
        </aside>
      ) : null}
      <section className="portal-main">
        <header className="portal-topbar">
          <div><h1>{token ? activeMenu : 'Sign in'}</h1></div>
          <div className="portal-actions">
            {token ? <button type="button" className="ghost-button" onClick={props.onRefresh}>Refresh</button> : null}
            {token ? <button type="button" className="danger-button" onClick={() => onLogout(true)}>Logout</button> : <button type="button" onClick={onHome}>Home</button>}
          </div>
        </header>
        {token ? <DashboardContent {...props} /> : <PortalAuth {...props} />}
      </section>
    </main>
  );
}

function PortalAuth({ onAuth, authMessage, busy, onHome }) {
  return (
    <section className="portal-auth-grid">
      <div className="auth-intro-card">
        <p className="eyebrow">Merchant Portal</p>
        <h2>Login or create your merchant account.</h2>
        <p>After login, manage websites, renew plans, copy API keys, verify payments, and connect the Android app.</p>
        <button type="button" className="ghost-button" onClick={onHome}>Back to Home</button>
      </div>
      <AuthPanel onSubmit={onAuth} message={authMessage} busy={busy} />
    </section>
  );
}

function AuthPanel({ onSubmit, message, busy }) {
  return (
    <section className="auth-grid">
      <AuthForm title="Login" eyebrow="Existing account" mode="login" busy={busy} onSubmit={onSubmit} />
      <AuthForm title="Create Account" eyebrow="New merchant" mode="register" busy={busy} onSubmit={onSubmit} />
      {message ? <p className="wide-message panel">{textMessage(message)}</p> : null}
    </section>
  );
}
function AuthForm({ title, eyebrow, mode, busy, onSubmit }) {
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  return (
    <form className={`panel form-card ${isRegister ? 'accent-card' : ''}`} onSubmit={(event) => { event.preventDefault(); onSubmit(mode, form); }}>
      <p className="eyebrow">{eyebrow}</p><h2>{title}</h2>
      {isRegister ? <><label htmlFor="registerName">Name</label><input id="registerName" value={form.name} onChange={(event) => update('name', event.target.value)} required /></> : null}
      <label htmlFor={`${mode}Email`}>Email</label><input id={`${mode}Email`} type="email" value={form.email} onChange={(event) => update('email', event.target.value)} autoComplete={isRegister ? 'email' : 'username'} required />
      <label htmlFor={`${mode}Password`}>Password</label><input id={`${mode}Password`} type="password" minLength={isRegister ? 10 : undefined} value={form.password} onChange={(event) => update('password', event.target.value)} autoComplete={isRegister ? 'new-password' : 'current-password'} required />
      <button type="submit" disabled={busy}>{busy ? 'Please wait...' : title}</button>
    </form>
  );
}

function AdminDashboard(props) {
  const { adminToken, activeAdminMenu, onNavigateMenu, onHome, onOpenPortal, onLogout } = props;
  return (
    <main className={`portal-shell admin-shell ${adminToken ? '' : 'portal-login-shell'}`}>
      {adminToken ? (
        <aside className="portal-sidebar">
          <button type="button" className="brand sidebar-brand" onClick={onHome}><span>G</span>GatewayFlow</button>
          <div className="theme-pill">operations</div>
          <nav>
            {adminMenuItems.map((item) => {
              const route = viewPath('admin', item);
              return (
                <a
                  key={item}
                  href={route}
                  className={activeAdminMenu === item ? 'active' : ''}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigateMenu(item);
                  }}
                >
                  {item}
                </a>
              );
            })}
          </nav>
        </aside>
      ) : null}
      <section className="portal-main">
        <header className="portal-topbar">
          <div><p className="eyebrow">Operations</p><h1>{adminToken ? activeAdminMenu : 'Account Login'}</h1></div>
          <div className="portal-actions">
            <button type="button" className="ghost-button" onClick={onOpenPortal}>Merchant Portal</button>
            {adminToken ? <button type="button" className="ghost-button" onClick={props.onRefresh}>Refresh</button> : null}
            {adminToken ? <button type="button" className="danger-button" onClick={() => onLogout(true)}>Logout</button> : <button type="button" onClick={onHome}>Home</button>}
          </div>
        </header>
        {adminToken ? <AdminContent {...props} /> : <AdminAuth {...props} />}
      </section>
    </main>
  );
}

function AdminAuth({ onAuth, adminMessage, busy, onHome }) {
  return (
    <section className="portal-auth-grid">
      <div className="auth-intro-card">
        <p className="eyebrow">Control Room</p>
        <h2>Same login for every account.</h2>
        <p>Sign in with the normal account form. Privileged accounts open this workspace automatically and merchant access stays available.</p>
        <button type="button" className="ghost-button" onClick={onHome}>Back to Home</button>
      </div>
      <section className="auth-grid">
        <AuthForm title="Login" eyebrow="Same account" mode="login" busy={busy} onSubmit={(_, form) => onAuth(form)} />
        {adminMessage ? <p className="wide-message panel">{textMessage(adminMessage)}</p> : null}
      </section>
    </section>
  );
}

function AdminContent(props) {
  const data = normalizeAdminData(props.adminData);
  const banner = props.loadingAdmin ? 'Refreshing operations data...' : props.adminMessage;

  return (
    <div className="dashboard-content admin-content">
      <Message text={banner} />
      {props.activeAdminMenu === 'Overview' ? <AdminOverview data={data} onUpdateBrand={props.onUpdateBrand} onUpdatePayment={props.onUpdatePayment} onUpdateMerchantVerification={props.onUpdateMerchantVerification} /> : null}
      {props.activeAdminMenu === 'Brand Requests' ? <AdminBrandsPanel data={data} onUpdateBrand={props.onUpdateBrand} /> : null}
      {props.activeAdminMenu === 'Billing Requests' ? <AdminBillingPanel data={data} onUpdateBrand={props.onUpdateBrand} /> : null}
      {props.activeAdminMenu === 'Merchant Verify' ? <AdminMerchantVerificationPanel data={data} onUpdateMerchantVerification={props.onUpdateMerchantVerification} /> : null}
      {props.activeAdminMenu === 'Payments' ? <AdminPaymentsPanel data={data} onUpdatePayment={props.onUpdatePayment} /> : null}
      {props.activeAdminMenu === 'History' ? <AdminHistoryPanel data={data} /> : null}
      {props.activeAdminMenu === 'Clients' ? <AdminClientsPanel data={data} onUpdateUser={props.onUpdateUser} /> : null}
      {props.activeAdminMenu === 'Devices' ? <AdminDevicesPanel data={data} /> : null}
      {props.activeAdminMenu === 'Support' ? <AdminSupportPanel data={data} /> : null}
      {props.activeAdminMenu === 'Settings' ? <AdminSettingsPanel data={data} /> : null}
    </div>
  );
}

function AdminOverview({ data, onUpdateBrand, onUpdatePayment, onUpdateMerchantVerification }) {
  const pendingBrands = data.brands.filter(isPendingBrand).slice(0, 6);
  const pendingBilling = data.billingRequests.filter(isPendingBilling).slice(0, 6);
  const pendingMerchant = data.merchantVerifications.filter(isPendingMerchantVerification).slice(0, 6);
  return (
    <>
      <section className="wallet-grid">
        <WalletCard label="Total Clients" value={data.summary.totalClients} sub={`${data.clients.length} recent accounts`} tone="green" />
        <WalletCard label="Total Brands" value={data.summary.totalBrands} sub={`${data.summary.activeBrands} active brands`} tone="blue" />
        <WalletCard label="Awaiting SMS Match" value={data.summary.pendingBrands + data.summary.pendingBilling + data.summary.pendingMerchantVerifications} sub={`${data.summary.pendingMerchantVerifications} merchant verifications`} tone="amber" />
        <WalletCard label="SMS Volume" value={formatMoney(data.summary.totalSmsAmount)} sub={`${data.summary.totalSms} stored SMS records`} tone="ink" />
      </section>
      <section className="mini-stat-grid">
        <MiniStat label="Active Brands" value={data.summary.activeBrands} sub="Approved and unlocked" />
        <MiniStat label="Pending Billing" value={data.summary.pendingBilling} sub="Waiting for review" />
        <MiniStat label="Pending Merchant" value={data.summary.pendingMerchantVerifications} sub="Waiting for sender, amount, and time match" />
        <MiniStat label="Gateway Account" value={formatMoney(data.summary.adminIncomeAmount)} sub={`${data.summary.adminIncomeCount} gateway SMS records`} />
      </section>
      <section className="portal-grid-two align-start">
        <AdminBrandQueue items={pendingBrands} onUpdateBrand={onUpdateBrand} />
        <AdminBillingQueue items={pendingBilling} onUpdateBrand={onUpdateBrand} />
      </section>
      <section className="panel">
        <div className="section-title"><div><p className="eyebrow">Merchant Queue</p><h2>Waiting for SMS match</h2></div><span className="pill">{pendingMerchant.length} pending</span></div>
        <AdminMerchantVerificationTable items={pendingMerchant} onUpdateMerchantVerification={onUpdateMerchantVerification} />
      </section>
      <section className="panel">
        <div className="section-title"><div><p className="eyebrow">Recent Payments</p><h2>Latest SMS records</h2></div><span className="pill">{data.payments.length} records</span></div>
        <AdminPaymentsTable items={data.payments.slice(0, 8)} onUpdatePayment={onUpdatePayment} />
      </section>
    </>
  );
}

function AdminBrandQueue({ items, onUpdateBrand }) {
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Brand Queue</p><h2>Needs approval</h2></div><span className="pill">{items.length} pending</span></div>
      <AdminBrandTable items={items} onUpdateBrand={onUpdateBrand} compact />
    </section>
  );
}

function AdminBillingQueue({ items, onUpdateBrand }) {
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Billing Queue</p><h2>Renewal approvals</h2></div><span className="pill">{items.length} pending</span></div>
      <AdminBillingTable items={items} onUpdateBrand={onUpdateBrand} compact />
    </section>
  );
}

function AdminBrandsPanel({ data, onUpdateBrand }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const items = data.brands.filter((brand) => {
    const statusOk = status ? brand.brandStatus === status : true;
    return statusOk && searchMatches(brand, ['name', 'domain', 'clientEmail', 'walletNumber', 'brandStatus'], query);
  });

  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Brands</p><h2>Merchant websites</h2></div><span className="pill">{items.length} shown</span></div>
      <div className="admin-filters">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search domain, client, wallet..." />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="pending_payment">Pending payment</option>
          <option value="pending_review">Pending review</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      <AdminBrandTable items={items} onUpdateBrand={onUpdateBrand} />
    </section>
  );
}

function AdminBillingPanel({ data, onUpdateBrand }) {
  const [status, setStatus] = useState('');
  const items = data.billingRequests.filter((item) => (status ? item.status === status : true));
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Billing</p><h2>Payment requests</h2></div><span className="pill">{items.length} requests</span></div>
      <div className="admin-filters single">
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="pending_review">Pending review</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="active">Active</option>
        </select>
      </div>
      <AdminBillingTable items={items} onUpdateBrand={onUpdateBrand} />
    </section>
  );
}

function AdminMerchantVerificationPanel({ data, onUpdateMerchantVerification }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const items = data.merchantVerifications.filter((item) => {
    const statusOk = status ? item.status === status : true;
    return statusOk && searchMatches(item, ['payerNumber', 'transaction_id', 'domain', 'clientEmail', 'clientName', 'order_id', 'status', 'adminNote'], query);
  });
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Merchant Verify</p><h2>Payment verification history</h2></div><span className="pill">{items.length} records</span></div>
      <div className="admin-filters">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sender number, domain, client, order..." />
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="pending_sms">Pending SMS</option>
          <option value="verified">Verified</option>
          <option value="manual_approved">Manual approved</option>
          <option value="manual_accepted">Manual accepted</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      <AdminMerchantVerificationTable items={items} onUpdateMerchantVerification={onUpdateMerchantVerification} />
    </section>
  );
}

function AdminPaymentsPanel({ data, onUpdatePayment }) {
  const [query, setQuery] = useState('');
  const items = data.payments.filter((payment) => searchMatches(payment, ['payerNumber', 'transaction_id', 'provider', 'sender', 'sourceNumber', 'rawMessage', 'status'], query));
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Payments</p><h2>Android SMS records</h2></div><span className="pill">{items.length} records</span></div>
      <div className="admin-filters single">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sender number, provider, raw SMS..." />
      </div>
      <AdminPaymentsTable items={items} onUpdatePayment={onUpdatePayment} />
    </section>
  );
}

function AdminHistoryPanel({ data }) {
  const [query, setQuery] = useState('');
  const items = data.accountHistory.filter((item) => searchMatches(item, ['payerNumber', 'transaction_id', 'type', 'domain', 'brandName', 'clientEmail', 'provider', 'sender', 'status'], query));
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Account History</p><h2>Gateway payment ledger</h2></div><span className="pill">{formatMoney(data.summary.adminIncomeAmount)}</span></div>
      <section className="mini-stat-grid">
        <MiniStat label="Gateway SMS Records" value={data.summary.adminIncomeCount} sub="Payments received on gateway wallet" />
        <MiniStat label="Used Amount" value={formatMoney(Math.max((data.summary.adminIncomeAmount || 0) - (data.summary.unusedAdminAmount || 0), 0))} sub="Applied to brand opening or renewal" />
        <MiniStat label="Unused Amount" value={formatMoney(data.summary.unusedAdminAmount)} sub="Available for matching" />
      </section>
      <div className="admin-filters single">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sender, brand, client, provider..." />
      </div>
      <AdminHistoryTable items={items} />
    </section>
  );
}

function AdminClientsPanel({ data, onUpdateUser }) {
  const [query, setQuery] = useState('');
  const items = data.clients.filter((client) => searchMatches(client, ['name', 'email', 'role', 'status'], query));
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Clients</p><h2>User accounts</h2></div><span className="pill">{items.length} users</span></div>
      <div className="admin-filters single">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email, role..." />
      </div>
      <AdminClientsTable items={items} onUpdateUser={onUpdateUser} />
    </section>
  );
}

function AdminDevicesPanel({ data }) {
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Devices</p><h2>Android SMS forwarders</h2></div><span className="pill">{data.devices.length} devices</span></div>
      {!data.devices.length ? <div className="empty-state">No Android devices have connected yet.</div> : (
        <div className="table-wrap"><table><thead><tr><th>Device</th><th>Model</th><th>Status</th><th>Last Seen</th><th>Total SMS</th></tr></thead><tbody>{data.devices.map((device) => (
          <tr key={device.id || device.deviceId}><td><strong>{device.name}</strong><small>{device.deviceId}</small></td><td>{device.manufacturer} {device.model}</td><td><span className={`badge ${statusBadgeClass(device.status)}`}>{device.status}</span></td><td>{formatDate(device.lastSeenAt)}</td><td>{device.totalSms}</td></tr>
        ))}</tbody></table></div>
      )}
    </section>
  );
}

function AdminSupportPanel({ data }) {
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Support</p><h2>Client tickets</h2></div><span className="pill">{data.tickets.length} tickets</span></div>
      {!data.tickets.length ? <div className="empty-state">No support tickets yet.</div> : (
        <div className="table-wrap"><table><thead><tr><th>Subject</th><th>Category</th><th>Status</th><th>Message</th><th>Created</th></tr></thead><tbody>{data.tickets.map((ticket) => (
          <tr key={ticket.id}><td><strong>{ticket.subject}</strong></td><td>{ticket.category}</td><td><span className={`badge ${statusBadgeClass(ticket.status)}`}>{ticket.status}</span></td><td className="admin-message-cell">{ticket.message}</td><td>{formatDate(ticket.createdAt)}</td></tr>
        ))}</tbody></table></div>
      )}
    </section>
  );
}

function AdminSettingsPanel({ data }) {
  const config = data.config;
  return (
    <section className="portal-grid-two align-start">
      <InfoPanel title="Gateway Wallets" eyebrow="Settings" text="These values come from the server environment and are used by brand opening instructions." items={[`Owner email: ${config.email || 'Not configured'}`, `bKash: ${config.bkashNumber || 'Not configured'}`, `Nagad: ${config.nagadNumber || 'Not configured'}`, `Brand opening fee: ${formatMoney(config.brandOpeningFee)}`]} />
      <InfoPanel title="System Assets" eyebrow="Runtime" text="Android app and recent portal records used by the workspace." items={[`Android app: ${config.androidAppDownloadUrl || '/gatewayflow-android.apk'}`, `Recent clients loaded: ${data.clients.length}`, `Recent brands loaded: ${data.brands.length}`]} />
    </section>
  );
}

function AdminBrandTable({ items = [], onUpdateBrand, compact = false }) {
  if (!items.length) return <div className="empty-state">No brands match this view.</div>;
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead><tr><th>Brand</th><th>Client</th>{compact ? null : <th>Wallet</th>}<th>Status</th><th>Paid Until</th><th>Actions</th></tr></thead>
        <tbody>{items.map((brand) => (
          <tr key={brand.id}>
            <td><strong>{brand.name || brand.domain}</strong><small>{brand.domain}</small></td>
            <td>{brand.clientEmail || '-'}<small>{brand.clientName || ''}</small></td>
            {compact ? null : <td>{brand.walletProvider || '-'} {brand.walletNumber || ''}<small>{brand.receiverName || ''}</small></td>}
            <td><span className={`badge ${statusBadgeClass(brand.brandStatus)}`}>{formatBrandStatus(brand.brandStatus)}</span><small>{brand.paymentStatus || 'unpaid'} / {formatMoney(brand.brandCharge || brand.monthlyFee)}</small></td>
            <td>{formatDate(brand.paidUntil)}</td>
            <td><AdminBrandActions brand={brand} onUpdateBrand={onUpdateBrand} /></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function AdminBrandActions({ brand, onUpdateBrand }) {
  return (
    <div className="table-actions">
      <button type="button" className="small" onClick={() => onUpdateBrand({ websiteId: brand.id, brandStatus: 'active', paymentStatus: 'paid', months: 1, adminNote: 'Approved from operations dashboard' })}>Approve</button>
      <button type="button" className="ghost-button small" onClick={() => onUpdateBrand({ websiteId: brand.id, brandStatus: 'active', paymentStatus: 'paid', months: 12, adminNote: 'Yearly permission approved from operations dashboard' })}>Approve Yearly</button>
      <button type="button" className="ghost-button small" onClick={() => onUpdateBrand({ websiteId: brand.id, brandStatus: 'suspended', paymentStatus: 'unpaid', adminNote: 'Suspended from operations dashboard' })}>Suspend</button>
      <button type="button" className="danger-button small" onClick={() => onUpdateBrand({ websiteId: brand.id, brandStatus: 'rejected', paymentStatus: 'failed', adminNote: 'Rejected from operations dashboard' })}>Reject</button>
    </div>
  );
}

function AdminBillingTable({ items = [], onUpdateBrand, compact = false }) {
  if (!items.length) return <div className="empty-state">No billing requests match this view.</div>;
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead><tr><th>Brand</th><th>Client</th><th>Reference</th>{compact ? null : <th>Note</th>}<th>Status</th><th>Actions</th></tr></thead>
        <tbody>{items.map((request) => (
          <tr key={request.id}>
            <td><strong>{request.domain || request.websiteId}</strong><small>{request.months || 1} month{Number(request.months || 1) > 1 ? 's' : ''} · {request.siteCount || 1} website plan</small></td>
            <td>{request.clientEmail || '-'}<small>{request.clientName || ''}</small></td>
            <td><strong>{request.transaction_id || '-'}</strong><small>{formatMoney(request.amount)}</small></td>
            {compact ? null : <td className="admin-message-cell">{request.note || request.adminNote || '-'}</td>}
            <td><span className={`badge ${statusBadgeClass(request.status)}`}>{formatBrandStatus(request.status)}</span><small>{formatDate(request.createdAt)}</small></td>
            <td>
              <div className="table-actions">
                <button type="button" className="small" onClick={() => onUpdateBrand({ billingRequestId: request.id, websiteId: request.websiteId, brandStatus: 'active', paymentStatus: 'paid', months: request.months || 1, adminNote: 'Billing approved from operations dashboard' })}>Approve</button>
                <button type="button" className="ghost-button small" onClick={() => onUpdateBrand({ billingRequestId: request.id, websiteId: request.websiteId, brandStatus: 'active', paymentStatus: 'paid', months: 12, adminNote: 'Yearly billing approved from operations dashboard' })}>Approve Yearly</button>
                <button type="button" className="danger-button small" onClick={() => onUpdateBrand({ billingRequestId: request.id, websiteId: request.websiteId, brandStatus: 'rejected', paymentStatus: 'failed', adminNote: 'Billing rejected from operations dashboard' })}>Reject</button>
              </div>
            </td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function AdminMerchantVerificationTable({ items = [], onUpdateMerchantVerification }) {
  if (!items.length) return <div className="empty-state">No merchant verification records match this view.</div>;
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead><tr><th>Created</th><th>Brand</th><th>Client</th><th>Sender</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{items.map((item) => (
          <tr key={item.id || item.transaction_id}>
            <td>{formatDate(item.createdAt || item.verifiedAt)}</td>
            <td><strong>{item.domain || '-'}</strong><small>{item.order_id || 'No order ID'}</small></td>
            <td>{item.clientEmail || '-'}<small>{item.clientName || ''}</small></td>
            <td><strong>{item.payerNumber || '-'}</strong><small>{item.sellerName || item.buyerName || item.order_id || 'sender + time match'}</small></td>
            <td>{formatMoney(item.amount)}</td>
            <td><span className={`badge ${statusBadgeClass(item.status)}`}>{formatBrandStatus(item.status)}</span><small>{item.adminNote || item.source || ''}</small></td>
            <td>
              <div className="table-actions">
                <button type="button" className="small" onClick={() => onUpdateMerchantVerification({ id: item.id, status: 'manual_approved', adminNote: 'Approved from operations dashboard' })}>Approve</button>
                <button type="button" className="danger-button small" onClick={() => onUpdateMerchantVerification({ id: item.id, status: 'rejected', adminNote: 'Rejected from operations dashboard' })}>Reject</button>
              </div>
            </td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function AdminPaymentsTable({ items = [], onUpdatePayment }) {
  if (!items.length) return <div className="empty-state">No SMS payment records match this view.</div>;
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead><tr><th>Received</th><th>Provider</th><th>Sender</th><th>Amount</th><th>Status</th><th>Raw SMS</th><th>Actions</th></tr></thead>
        <tbody>{items.map((payment) => (
          <tr key={payment.id || payment._id || payment.transaction_id}>
            <td>{formatDate(payment.receivedAt || payment.createdAt)}</td>
            <td>{payment.provider || payment.sender}<small>{payment.sourceNumber || payment.source_number || ''}</small></td>
            <td><strong>{payment.payerNumber || '-'}</strong><small>{payment.usedFor || formatPaymentReference(payment.transaction_id)}</small></td>
            <td>{formatMoney(payment.amount)}</td>
            <td><span className={`badge ${statusBadgeClass(payment.status)}`}>{payment.status || 'received'}</span></td>
            <td className="admin-message-cell">{payment.rawMessage || payment.raw_message || '-'}</td>
            <td>
              <div className="table-actions">
                <button type="button" className="small" onClick={() => onUpdatePayment(payment.id || payment._id, 'verified')}>Verify</button>
                <button type="button" className="danger-button small" onClick={() => onUpdatePayment(payment.id || payment._id, 'rejected')}>Reject</button>
              </div>
            </td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function AdminHistoryTable({ items = [] }) {
  if (!items.length) return <div className="empty-state">No gateway account history matches this view.</div>;
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead><tr><th>Received</th><th>Type</th><th>Brand</th><th>Sender / Reference</th><th>Amount</th><th>Status</th></tr></thead>
        <tbody>{items.map((item) => (
          <tr key={item.id || item.transaction_id}>
            <td>{formatDate(item.receivedAt || item.createdAt)}</td>
            <td><strong>{item.type}</strong><small>{item.provider || item.sender || 'gateway wallet'}</small></td>
            <td>{item.domain || '-'}<small>{item.clientEmail || item.brandName || ''}</small></td>
            <td><strong>{item.payerNumber || formatPaymentReference(item.transaction_id)}</strong><small>{item.usedFor || 'unused'}</small></td>
            <td>{formatMoney(item.amount)}</td>
            <td><span className={`badge ${statusBadgeClass(item.status)}`}>{item.status || 'received'}</span></td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function AdminClientsTable({ items = [], onUpdateUser }) {
  if (!items.length) return <div className="empty-state">No clients match this view.</div>;
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead><tr><th>User</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
        <tbody>{items.map((client) => (
          <tr key={client.id}>
            <td><strong>{client.name || 'Client'}</strong><small>{client.email}</small></td>
            <td><span className={`badge ${client.role === 'admin' ? 'active' : ''}`}>{client.role === 'admin' ? 'operator' : (client.role || 'user')}</span></td>
            <td><span className={`badge ${statusBadgeClass(client.status || 'active')}`}>{client.status || 'active'}</span></td>
            <td>{formatDate(client.createdAt)}</td>
            <td>
              <div className="table-actions">
                <button type="button" className="ghost-button small" onClick={() => onUpdateUser({ userId: client.id, role: client.role === 'admin' ? 'user' : 'admin' })}>{client.role === 'admin' ? 'Make User' : 'Make Operator'}</button>
                <button type="button" className={`${client.status === 'blocked' ? '' : 'danger-button'} small`} onClick={() => onUpdateUser({ userId: client.id, status: client.status === 'blocked' ? 'active' : 'blocked' })}>{client.status === 'blocked' ? 'Activate' : 'Block'}</button>
              </div>
            </td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

function DashboardContent(props) {
  const data = normalizePortalData(props.portalData);
  const banner = props.loadingPortal ? 'Refreshing live dashboard data...' : props.routeMessage;

  return (
    <div className="dashboard-content">
      <Message text={banner} />
      {props.activeMenu === 'Dashboard' ? <OverviewContent {...props} portalData={data} /> : null}
      {props.activeMenu === 'Add Funds' ? <AddFundsPanel portalData={data} websites={props.websites} onRenewWebsite={props.onRenewWebsite} /> : null}
      {props.activeMenu === 'Payment Link' ? <PaymentLinkPanel {...props} portalData={data} /> : null}
      {props.activeMenu === 'Transactions' ? <TransactionsPanel portalData={data} /> : null}
      {props.activeMenu === 'Invoice' ? <InvoicesPanel portalData={data} /> : null}
      {props.activeMenu === 'Data' ? <DataPanel portalData={data} /> : null}
      {props.activeMenu === 'Brands' ? <BrandsPanel {...props} portalData={data} /> : null}
      {props.activeMenu === 'Devices' ? <DevicesPanel client={props.client} response={props.response} portalData={data} /> : null}
      {props.activeMenu === 'Payment Settings' ? <SettingsPanel settings={data.settings} onSave={props.onSaveSettings} /> : null}
      {props.activeMenu === 'Others' ? <OthersPanel response={props.response} portalData={data} /> : null}
      {props.activeMenu === 'Affiliates' ? <AffiliatesPanel client={props.client} portalData={data} /> : null}
      {props.activeMenu === 'Support Tickets' ? <SupportPanel portalData={data} onCreateTicket={props.onCreateTicket} /> : null}
      {props.activeMenu === 'Plans' ? <PlansPanel portalData={data} /> : null}
      {props.activeMenu === 'My Plan' ? <MyPlanPanel websites={props.websites} renewals={data.renewals} onRenew={props.onRenewWebsite} onEdit={props.onEditWebsite} /> : null}
      {props.activeMenu === 'Currency' ? <CurrencyPanel settings={data.settings} onSave={props.onSaveSettings} /> : null}
      {props.activeMenu === 'Android App' ? <AndroidPanel client={props.client} response={props.response} portalData={data} /> : null}
      {props.activeMenu === 'Home Page' ? <HomePagePanel portalData={data} /> : null}
      {props.activeMenu === 'SMS List' ? <SmsListPanel portalData={data} /> : null}
      {props.activeMenu === 'Developer Docs' ? <DeveloperDocsPanel websites={props.websites} docs={data.docs} merchantGuide={data.merchantGuide} /> : null}
      {props.activeMenu === 'Our Support' ? <OurSupportPanel settings={data.settings} tickets={data.tickets} onCreateTicket={props.onCreateTicket} /> : null}

    </div>
  );
}

function WalletCard({ label, value, sub, tone }) { return <article className={`wallet-card ${tone}`}><span>{label}</span><strong>{value}</strong>{sub ? <small>{sub}</small> : null}</article>; }
function MiniStat({ label, value, sub }) { return <article className="mini-stat-card"><span>{label}</span><strong>{value}</strong><small>{sub}</small></article>; }

function OverviewContent({ client, websites, stats, portalData, websiteMessage, checkoutMessage, response, onAddWebsite, onRenewWebsite, onEditWebsite, onVerifyPayment, onPollPaymentStatus }) {
  const merchantItems = portalData.merchantHistory?.length ? portalData.merchantHistory : portalData.transactions;
  return (
    <>
      <SummaryCards portalData={portalData} websites={websites} stats={stats} />
      <section className="mini-stat-grid">
        <MiniStat label="Completed Transactions" value={portalData.summary.completedTransactions} sub={`Processed today ${formatMoney(portalData.summary.completedTodayAmount)}`} />
        <MiniStat label="Awaiting Processing" value={portalData.summary.pendingTransactions} sub={`${formatMoney(portalData.summary.pendingAmount)} waiting`} />
        <MiniStat label="Unpaid Invoices" value={portalData.summary.unpaidInvoices} sub={`${portalData.summary.dueWebsites} websites need renewal`} />
      </section>
      <section className="portal-grid-two"><WebsiteForm onSubmit={onAddWebsite} message={websiteMessage} adminPayment={portalData.adminPayment} /><CheckoutForm websites={websites} onSubmit={onVerifyPayment} onPollStatus={onPollPaymentStatus} message={checkoutMessage} /></section>
      <section className="portal-grid-two align-start"><WebsiteList websites={websites} onRenew={onRenewWebsite} onEdit={onEditWebsite} /><AndroidCard client={client} response={response} devices={portalData.devices} websites={websites} /></section>
      <section className="panel transaction-panel"><div className="section-title"><div><p className="eyebrow">Transaction Report</p><h2>Merchant payment history</h2></div><span className="pill">{merchantItems.length} records</span></div><TransactionTable items={merchantItems} /></section>
    </>
  );
}

function SummaryCards({ portalData, websites, stats }) {
  const summary = portalData.summary;
  return (
    <section className="wallet-grid">
      <WalletCard label="Wallet Balance" value={formatMoney(summary.walletBalance)} tone="green" />
      <WalletCard label="Completed Transactions Amount" value={formatMoney(summary.completedAmount)} sub={`Completed today ${formatMoney(summary.completedTodayAmount)}`} tone="blue" />
      <WalletCard label="Pending Merchant Amount" value={formatMoney(summary.pendingMerchantAmount || summary.pendingAmount)} sub={`${summary.pendingMerchantVerifications || summary.pendingTransactions} awaiting approval`} tone="amber" />
      <WalletCard label="Stored Data" value={summary.storedData} sub={`${stats.active} active of ${websites.length} websites`} tone="ink" />
    </section>
  );
}

function AddFundsPanel({ portalData, websites, onRenewWebsite }) {
  return (
    <section className="portal-grid-two align-start">
      <InfoPanel title="Add Funds" eyebrow="Brand Charge" text="Send the exact opening charge to the gateway wallet and submit the gateway payment reference. If the gateway SMS record matches, the brand activates automatically without manual approval." items={[`Brand opening fee: ${formatMoney(portalData.adminPayment.brandOpeningFee || portalData.summary.brandOpeningFee)}`, `bKash: ${portalData.adminPayment.bkashNumber}`, `Nagad: ${portalData.adminPayment.nagadNumber}`, `Unpaid invoices: ${portalData.summary.unpaidInvoices}`]} />
      <section className="panel">
        <div className="section-title"><div><p className="eyebrow">Invoices</p><h2>Amounts waiting for payment</h2></div></div>
        <InvoiceTable items={portalData.invoices} />
        <BillingQuickSubmit websites={websites} onSubmit={onRenewWebsite} />
        <BillingRequestList items={portalData.billingRequests} />
      </section>
    </section>
  );
}

function BillingQuickSubmit({ websites = [], onSubmit }) {
  const [form, setForm] = useState({ websiteId: '', transactionId: '', plan: '1:1' });
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!form.websiteId && websites[0]?.id) setForm((current) => ({ ...current, websiteId: websites[0].id }));
  }, [websites, form.websiteId]);

  async function submit(event) {
    event.preventDefault();
    const site = websites.find((item) => item.id === form.websiteId);
    if (!site) {
      setMessage('Select a brand first.');
      return;
    }
    const plan = parsePlanOption(form.plan);
    setMessage('Sending billing request...');
    setMessage(await onSubmit(site, form.transactionId.trim(), plan.siteCount, plan.months));
    setForm((current) => ({ ...current, transactionId: '' }));
  }

  return (
    <form className="billing-submit-card" onSubmit={submit}>
      <h3>Submit payment reference</h3>
      <select value={form.websiteId} onChange={(event) => setForm({ ...form, websiteId: event.target.value })} required>{websites.length ? websites.map((site) => <option key={site.id} value={site.id}>{site.name || site.domain}</option>) : <option value="">Open a brand first</option>}</select>
      <select value={form.plan} onChange={(event) => setForm({ ...form, plan: event.target.value })} required>
        {planOptions.map((option) => <option key={planOptionValue(option)} value={planOptionValue(option)}>{planOptionLabel(option)}</option>)}
      </select>
      <input value={form.transactionId} placeholder="Gateway payment reference" onChange={(event) => setForm({ ...form, transactionId: event.target.value })} required />
      <button type="submit">Send For Approval</button>
      <Message text={message} />
    </form>
  );
}

function BillingRequestList({ items = [] }) {
  return (
    <div className="billing-list">
      <h3>Billing requests</h3>
      {!items.length ? <div className="empty-state compact-empty">No billing request submitted yet.</div> : items.map((item) => (
        <div className="route-card compact" key={item.id}>
          <strong>{item.domain || item.websiteId}</strong>
          <span>{formatPaymentReference(item.transaction_id)} · {formatMoney(item.amount)} · {item.status}</span>
        </div>
      ))}
    </div>
  );
}

function PaymentLinkPanel({ websites, checkoutMessage, onVerifyPayment, onPollPaymentStatus, portalData }) {
  return (
    <section className="portal-grid-two align-start">
      <CheckoutForm websites={websites} onSubmit={onVerifyPayment} onPollStatus={onPollPaymentStatus} message={checkoutMessage} />
      <InfoPanel title="Live checkout rules" eyebrow="Payment Link" text="Payment opens in a GatewayFlow popup. No customer payment reference is required; verification uses sender number, exact amount, and SMS receive time." items={[`${websites.length} websites available`, `${portalData.summary.completedTransactions} successful verifications`, `${portalData.summary.pendingMerchantVerifications} merchant verifications waiting`]} />
    </section>
  );
}

function TransactionsPanel({ portalData }) {
  const merchantItems = portalData.merchantHistory?.length ? portalData.merchantHistory : portalData.transactions;
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Transactions</p><h2>Merchant payment history</h2></div><span className="pill">{portalData.summary.pendingMerchantVerifications} pending</span></div>
      <TransactionTable items={merchantItems} />
    </section>
  );
}

function InvoicesPanel({ portalData }) {
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Invoice</p><h2>Unpaid invoices</h2></div><span className="pill">{portalData.invoices.length} open</span></div>
      <InvoiceTable items={portalData.invoices} />
    </section>
  );
}

function DataPanel({ portalData }) {
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Data</p><h2>Raw Android SMS records</h2></div><span className="pill">{portalData.payments.length} recent</span></div>
      <PaymentDataTable items={portalData.payments} />
    </section>
  );
}

function BrandsPanel({ websites, websiteMessage, onAddWebsite, onRenewWebsite, onEditWebsite, portalData }) {
  return (
    <section className="portal-grid-two align-start">
      <WebsiteForm onSubmit={onAddWebsite} message={websiteMessage} adminPayment={portalData.adminPayment} />
      <WebsiteList websites={websites} onRenew={onRenewWebsite} onEdit={onEditWebsite} />
    </section>
  );
}

function DevicesPanel({ client, response, portalData }) {
  return (
    <section className="portal-grid-two align-start">
      <DeviceList devices={portalData.devices} />
      <AndroidCard client={client} response={response} devices={portalData.devices} websites={portalData.websites} />
    </section>
  );
}

function SettingsPanel({ settings, onSave }) {
  return <SettingsForm title="Payment Settings" settings={settings} onSave={onSave} />;
}

function OthersPanel({ response, portalData }) {
  return (
    <section className="portal-grid-two align-start">
      <InfoPanel title="System Status" eyebrow="Others" text="This panel shows the last API response and important portal counters." items={[`Devices: ${portalData.summary.devices}`, `Open support tickets: ${portalData.summary.openTickets}`, `Stored SMS data: ${portalData.summary.storedData}`]} />
      <section className="panel"><p className="eyebrow">Last API Response</p><h2>Debug output</h2><pre>{JSON.stringify(response, null, 2)}</pre></section>
    </section>
  );
}

function AffiliatesPanel({ client, portalData }) {
  const code = `GF-${String(client?.id || client?.email || 'CLIENT').slice(-6).toUpperCase()}`;
  return <InfoPanel title="Affiliates" eyebrow="Growth" text="Invite merchants to use your gateway workspace. The referral report is ready for future commission tracking." items={[`Referral code: ${code}`, `Current websites: ${portalData.websites.length}`, `Verified volume: ${formatMoney(portalData.summary.completedAmount)}`]} />;
}

function SupportPanel({ portalData, onCreateTicket }) {
  return (
    <section className="portal-grid-two align-start">
      <SupportForm onCreateTicket={onCreateTicket} />
      <TicketList tickets={portalData.tickets} />
    </section>
  );
}

function PlansPanel({ portalData }) {
  return <PlansGrid plans={portalData.plans} />;
}

function MyPlanPanel({ websites, renewals, onRenew, onEdit }) {
  return (
    <section className="portal-grid-two align-start">
      <WebsiteList websites={websites} onRenew={onRenew} onEdit={onEdit} />
      <RenewalList renewals={renewals} />
    </section>
  );
}

function CurrencyPanel({ settings, onSave }) {
  return <SettingsForm title="Currency" settings={settings} onSave={onSave} compact />;
}

function AndroidPanel({ client, response, portalData }) {
  return (
    <section className="portal-grid-two align-start">
      <AndroidCard client={client} response={response} devices={portalData.devices} websites={portalData.websites} />
      <InfoPanel title="Android setup" eyebrow="SMS System" text="Android download unlocks after a brand is active. Customer payment verification uses sender number, amount, and SMS receive time." items={['Brand must be active before app download', 'Login only, no Android registration', 'Each SMS includes sender number, amount, provider, raw message, and receive time']} />
    </section>
  );
}

function HomePagePanel({ portalData }) {
  return <InfoPanel title="Home Page" eyebrow="Public Website" text="The public landing page is connected to your real portal metrics and can be expanded into pricing/blog/documentation content." items={[`Supported plans: ${portalData.plans.length}`, `Supported docs: ${portalData.docs.length}`, `Live websites: ${portalData.summary.activeWebsites}`]} />;
}

function SmsListPanel({ portalData }) {
  const [query, setQuery] = useState('');
  const items = portalData.payments.filter((payment) => searchMatches(payment, ['payerNumber', 'transaction_id', 'provider', 'sender', 'sourceNumber', 'rawMessage', 'status'], query));
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">SMS List</p><h2>Android SMS records</h2></div><span className="pill">{items.length} records</span></div>
      <div className="admin-filters single">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search sender number, provider, raw SMS..." />
      </div>
      <PaymentDataTable items={items} />
    </section>
  );
}

function DeveloperDocsPanel({ websites, docs, merchantGuide }) {
  return (
    <section className="portal-grid-two align-start">
      <MerchantGuide guide={merchantGuide} />
      <section className="panel"><p className="eyebrow">API Keys</p><h2>Website credentials</h2><p>প্রতিটি active brand/domain-এর API key এখানে পাবেন। Widget popup-এ `apiKey` হিসেবে এই key দিন, আর `domain` হিসেবে ওই website domain দিন।</p><ApiKeyList websites={websites} /></section>
      <DocsList docs={docs} />
    </section>
  );
}

function MerchantGuide({ guide }) {
  const steps = guide?.steps || [];
  const snippet = guide?.snippet || [];
  const verifySnippet = guide?.verifySnippet || [];
  const checklist = guide?.checklist || [];
  const gatewayUrl = guide?.gatewayUrl || 'https://payment-gateway-server-ten.vercel.app';
  const widgetUrl = guide?.widgetUrl || `${gatewayUrl}/widget.js`;
  const localGatewayUrl = guide?.localGatewayUrl || 'http://localhost:3000';
  const localWidgetUrl = guide?.localWidgetUrl || `${localGatewayUrl}/widget.js`;

  return (
    <section className="panel">
      <p className="eyebrow">Developer Docs</p>
      <h2>{guide?.title || 'Merchant integration made easy'}</h2>
      <p>{guide?.subtitle || 'Follow these steps to connect another domain or website to GatewayFlow.'}</p>
      <div className="card-list">
        <div className="route-card compact"><span>Production gateway origin</span><strong>{gatewayUrl}</strong><button type="button" className="ghost-button small" onClick={() => copyText(gatewayUrl)}>Copy</button></div>
        <div className="route-card compact"><span>Production widget script</span><strong>{widgetUrl}</strong><button type="button" className="ghost-button small" onClick={() => copyText(widgetUrl)}>Copy</button></div>
        <div className="route-card compact"><span>Local gateway origin</span><strong>{localGatewayUrl}</strong><button type="button" className="ghost-button small" onClick={() => copyText(localGatewayUrl)}>Copy</button></div>
        <div className="route-card compact"><span>Local widget script</span><strong>{localWidgetUrl}</strong><button type="button" className="ghost-button small" onClick={() => copyText(localWidgetUrl)}>Copy</button></div>
      </div>
      <div className="route-card compact">Rule: `script src` এ `/widget.js` সহ full URL দিন। `window.GATEWAY_WIDGET_URL` এ শুধু origin দিন, `/widget.js` নয়।</div>
      <div className="card-list">
        {steps.map((item) => (
          <article className="route-card" key={item.step}>
            <h3>{item.step}. {item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
      <h3>Copy-paste widget code</h3>
      <pre>{snippet.join('\n')}</pre>
      {verifySnippet.length ? (
        <>
          <h3>Server verify API</h3>
          <pre>{verifySnippet.join('\n')}</pre>
        </>
      ) : null}
      <h3>Important rules</h3>
      <div className="card-list">
        {checklist.map((item) => <div className="route-card compact" key={item}>{item}</div>)}
      </div>
    </section>
  );
}

function OurSupportPanel({ settings, tickets, onCreateTicket }) {
  return (
    <section className="portal-grid-two align-start">
      <InfoPanel title="Our Support" eyebrow="Help Desk" text="Create a ticket and keep the conversation connected to your client account." items={[`Support email: ${settings.supportEmail || 'support@gatewayflow.local'}`, `Open tickets: ${tickets.filter((ticket) => ticket.status !== 'closed').length}`, 'Typical response: within business hours']} />
      <SupportForm onCreateTicket={onCreateTicket} />
    </section>
  );
}

function WebsiteForm({ onSubmit, message, adminPayment = emptyPortalData.adminPayment }) {
  const [form, setForm] = useState({ name: '', domain: '', walletProvider: 'bkash', walletNumber: '', receiverName: '', payer_number: '' });
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  async function submit(event) {
    event.preventDefault();
    const ok = await onSubmit({ ...form, payment_time: new Date().toISOString() });
    if (ok) setForm({ name: '', domain: '', walletProvider: 'bkash', walletNumber: '', receiverName: '', payer_number: '' });
  }
  return (
    <form className="panel form-card" onSubmit={submit}>
      <p className="eyebrow">Brands</p><h2>Open Brand</h2>
      <div className="route-card compact">Opening charge {formatMoney(adminPayment.brandOpeningFee)}. Pay gateway bKash {adminPayment.bkashNumber} or Nagad {adminPayment.nagadNumber}, then enter the sender number used for payment.</div>
      <label htmlFor="websiteName">Brand name</label><input id="websiteName" value={form.name} placeholder="My Shop" onChange={(event) => update('name', event.target.value)} required />
      <label htmlFor="websiteDomain">Domain</label><input id="websiteDomain" value={form.domain} placeholder="example.com" onChange={(event) => update('domain', event.target.value)} required />
      <label htmlFor="walletProvider">Where will this brand receive money?</label><select id="walletProvider" value={form.walletProvider} onChange={(event) => update('walletProvider', event.target.value)} required><option value="bkash">bKash</option><option value="nagad">Nagad</option><option value="rocket">Rocket</option><option value="upay">Upay</option><option value="bank">Bank</option><option value="other">Other</option></select>
      <label htmlFor="walletNumber">Receiver number</label><input id="walletNumber" value={form.walletNumber} placeholder="017XXXXXXXX" onChange={(event) => update('walletNumber', event.target.value)} required />
      <label htmlFor="receiverName">Receiver account name</label><input id="receiverName" value={form.receiverName} placeholder="Shop owner or brand wallet name" onChange={(event) => update('receiverName', event.target.value)} />
      <label htmlFor="adminPayerNumber">Sender number used for payment</label><input id="adminPayerNumber" value={form.payer_number} inputMode="tel" placeholder="01XXXXXXXXX" onChange={(event) => update('payer_number', event.target.value.replace(/\D/g, ''))} required />
      <button type="submit">Open Brand</button><Message text={message} />
    </form>
  );
}

const checkoutWalletMeta = {
  bkash: { label: 'bKash', tone: 'pink', icon: 'bK', action: 'Send Money' },
  nagad: { label: 'Nagad', tone: 'orange', icon: 'Ng', action: 'Payment' },
  rocket: { label: 'Rocket', tone: 'purple', icon: 'Rk', action: 'Send Money' },
  upay: { label: 'Upay', tone: 'yellow', icon: 'Up', action: 'Payment' },
  bank: { label: 'Bank', tone: 'blue', icon: 'Bk', action: 'Transfer' },
  other: { label: 'Wallet', tone: 'green', icon: 'Pay', action: 'Payment' }
};

function checkoutWalletOptions(site) {
  const configuredWallets = Array.isArray(site?.wallets) ? site.wallets : Array.isArray(site?.paymentMethods) ? site.paymentMethods : [];
  const source = configuredWallets.length ? configuredWallets : [{ provider: site?.walletProvider, number: site?.walletNumber, receiverName: site?.receiverName }];
  return source.map((wallet, index) => {
    const provider = (typeof wallet === 'string' ? wallet : (wallet.provider || wallet.walletProvider || wallet.type || 'bkash')).toLowerCase();
    const configured = checkoutWalletMeta[provider] || checkoutWalletMeta.other;
    const number = typeof wallet === 'string' 
      ? (site?.walletNumber || '') 
      : (wallet.number || wallet.walletNumber || wallet.account || site?.walletNumber || '');
    return {
      id: `${provider}-${index}`,
      provider,
      number,
      receiverName: (typeof wallet === 'object' && wallet.receiverName) || site?.receiverName || site?.name || site?.domain || 'Merchant',
      ...configured
    };
  });
}

function CheckoutForm({ websites, onSubmit, onPollStatus, message }) {
  const [form, setForm] = useState({ websiteId: '', orderId: `ORDER-${Date.now().toString(36).toUpperCase()}`, amount: '', payerNumber: '', sellerName: '', buyerName: '', returnUrl: '' });
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupStep, setPopupStep] = useState('methods');
  const [selectedWalletId, setSelectedWalletId] = useState('');
  const [countdown, setCountdown] = useState(120);
  const [popupMessage, setPopupMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const popupRunRef = useRef(0);
  const [requestId, setRequestId] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => () => { popupRunRef.current += 1; }, []);
  function closePopup() {
    popupRunRef.current += 1;
    setPopupOpen(false);
    setSubmitting(false);
  }
  useEffect(() => {
    if (!popupOpen) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') closePopup(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [popupOpen]);
  useEffect(() => { if (!form.websiteId && websites[0]?.id) setForm((current) => ({ ...current, websiteId: websites[0].id })); }, [websites, form.websiteId]);
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  const selectedWebsite = websites.find((site) => site.id === form.websiteId);
  const walletOptions = useMemo(() => checkoutWalletOptions(selectedWebsite), [selectedWebsite]);
  const selectedWallet = walletOptions.find((wallet) => wallet.id === selectedWalletId) || walletOptions[0];
  const cleanPayerNumber = form.payerNumber.replace(/\D/g, '');
  const canContinue = Boolean(selectedWebsite && selectedWallet?.number);
  useEffect(() => {
    if (popupOpen && !selectedWalletId && walletOptions[0]?.id) setSelectedWalletId(walletOptions[0].id);
  }, [popupOpen, selectedWalletId, walletOptions]);
  useEffect(() => {
    if (!popupOpen || popupStep !== 'waiting') return undefined;

    const runId = popupRunRef.current;
    setCountdown(120);

    const timer = window.setInterval(() => {
      setCountdown((current) => {
        if (popupRunRef.current !== runId) {
          window.clearInterval(timer);
          return current;
        }

        if (current <= 1) {
          window.clearInterval(timer);
          popupRunRef.current += 1;
          setPopupStep('pending');
          setSubmitting(false);
          setPopupMessage('No confirmation yet. Do not send another payment. You can check the same request again.');
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [popupOpen, popupStep]);
  async function waitForServerConfirmation(requestId, runId) {
    if (!requestId || !onPollStatus) return null;

    for (let attempt = 0; attempt < 60; attempt += 1) {
      if (popupRunRef.current !== runId) return null;

      await new Promise((resolve) => window.setTimeout(resolve, 2000));

      if (popupRunRef.current !== runId) return null;

      const data = await onPollStatus({ websiteId: form.websiteId, requestId });
      const status = String(data?.status || '').toLowerCase();
      if (['verified', 'manual_accepted', 'already_verified'].includes(status)) return data;
      if (['failed', 'rejected', 'expired'].includes(status)) return { success: false, error: data?.message || data?.error || 'Payment failed.', ...data };
    }

    return { success: true, status: 'pending_sms', message: 'No confirmation yet. Do not pay again. Check the same request later.' };
  }
  function openPopup() {
    popupRunRef.current += 1;
    setPopupStep('methods');
    setRequestId('');
    setSelectedWalletId('');
    setCopied(false);
    setPopupMessage('');
    setSubmitting(false);
    setPopupOpen(true);
  }
  async function submitPopup() {
    const runId = popupRunRef.current + 1;
    popupRunRef.current = runId;

    setSubmitting(true);
    setPopupStep('waiting');
    setPopupMessage('Android SMS listener is waiting for sender number, amount, and receive time match.');

    try {
      const result = await onSubmit({
        ...form,
        payerNumber: cleanPayerNumber,
        paymentTime: new Date().toISOString(),
        walletProvider: selectedWallet?.provider || selectedWallet?.id,
        receiverNumber: selectedWallet?.number || ''
      });

      if (popupRunRef.current !== runId) return;

      if (!result?.success) {
        setPopupStep('failed');
        setPopupMessage(result?.error || result?.message || 'Payment verification failed.');
        return;
      }

      const status = String(result.status || '').toLowerCase();
      if (['verified', 'manual_accepted', 'already_verified'].includes(status)) {
        setPopupStep('success');
        setPopupMessage(paymentVerificationMessage(result));
        return;
      }

      setPopupMessage('Waiting for confirmation from the merchant’s SMS receiver.');
      const requestId = result.pendingVerification?.id || result.requestId;
      setRequestId(requestId || '');
      const finalResult = await waitForServerConfirmation(requestId, runId);

      if (popupRunRef.current !== runId || !finalResult) return;

      if (finalResult.success && ['verified', 'manual_accepted', 'already_verified'].includes(String(finalResult.status || '').toLowerCase())) {
        setPopupStep('success');
        setPopupMessage(paymentVerificationMessage(finalResult));
      } else {
        setPopupStep(finalResult.status === 'pending_sms' ? 'pending' : 'failed');
        setPopupMessage(finalResult.error || finalResult.message || 'Payment failed.');
      }
    } catch (error) {
      if (popupRunRef.current === runId) {
        setPopupStep('failed');
        setPopupMessage(error?.message || 'Payment verification failed.');
      }
    } finally {
      if (popupRunRef.current === runId) {
        setSubmitting(false);
      }
    }
  }
  async function checkAgain() {
    if (!requestId || submitting) return;
    const runId = popupRunRef.current;
    setSubmitting(true);
    try {
      const result = await onPollStatus({ websiteId: form.websiteId, requestId });
      if (popupRunRef.current !== runId) return;
      if (result?.success && ['verified', 'already_verified', 'manual_accepted'].includes(result.status)) {
        setPopupStep('success');
        setPopupMessage(paymentVerificationMessage(result));
      } else setPopupMessage(result?.message || result?.error || 'Confirmation is still pending. Please check again.');
    } catch {
      if (popupRunRef.current === runId) setPopupMessage('Unable to check status. Please try again.');
    } finally {
      if (popupRunRef.current === runId) setSubmitting(false);
    }
  }
  const minuteText = `${Math.floor(countdown / 60)}:${String(countdown % 60).padStart(2, '0')}`;
  return (
    <form className="panel form-card checkout-card" onSubmit={(event) => { event.preventDefault(); openPopup(); }}>
      <h2>Test checkout</h2><p className="muted">Choose a configured website and enter an order amount. Verification uses real incoming SMS; do not send money just to preview.</p>
      <label htmlFor="checkoutWebsite">Website</label><select id="checkoutWebsite" value={form.websiteId} onChange={(event) => update('websiteId', event.target.value)} required>{websites.length ? websites.map((site) => <option key={site.id} value={site.id}>{site.domain} ({site.subscriptionStatus})</option>) : <option value="">Add a website first</option>}</select>
      <label htmlFor="orderId">Order ID</label><input id="orderId" value={form.orderId} onChange={(event) => update('orderId', event.target.value)} required />
      <label htmlFor="sellerName">Seller name</label><input id="sellerName" value={form.sellerName} onChange={(event) => update('sellerName', event.target.value)} placeholder="Merchant or seller name" />
      <label htmlFor="buyerName">Buyer name</label><input id="buyerName" value={form.buyerName} onChange={(event) => update('buyerName', event.target.value)} placeholder="Customer name" />
      <label htmlFor="amount">Amount</label><input id="amount" type="number" min="1" step="0.01" placeholder="0.00" value={form.amount} onChange={(event) => update('amount', event.target.value)} required />
      <label htmlFor="returnUrl">Return URL</label><input id="returnUrl" value={form.returnUrl} placeholder="https://shop.com/order-return" onChange={(event) => update('returnUrl', event.target.value)} />
      <button type="submit" disabled={!canContinue || !(Number(form.amount) > 0)}>Preview checkout</button><Message text={message} />
      {popupOpen ? (
        <div className="checkout-popup-backdrop" role="dialog" aria-modal="true" aria-labelledby="checkoutPopupTitle">
          <div className={`checkout-popup gateway-wallet-${selectedWallet?.tone || 'pink'}`}>
            <button type="button" className="checkout-popup-close" onClick={closePopup} aria-label="Close payment popup">×</button>
            <div className="checkout-browserbar"><strong>GatewayFlow checkout</strong></div>
            <div className="checkout-popup-header">
              <div><p className="eyebrow">Pay to</p><h2 id="checkoutPopupTitle">{selectedWebsite?.name || selectedWebsite?.domain || 'Merchant payment'}</h2></div>
              <strong>{formatMoney(form.amount)}</strong>
            </div>
            {popupStep === 'methods' ? (
              <div className="gateway-step">
                <p className="checkout-popup-note">Choose a payment method. You will pay using your own wallet app.</p>
                <div className="checkout-wallet-grid">
                  {walletOptions.map((wallet) => (
                    <button type="button" key={wallet.id} className={`checkout-wallet-option ${selectedWallet?.id === wallet.id ? 'active' : ''}`} onClick={() => { setSelectedWalletId(wallet.id); setPopupStep('walletPhone'); }} disabled={!wallet.number}>
                      <span className={`wallet-icon ${wallet.tone}`}>{wallet.icon}</span>
                      <strong>{wallet.label}</strong>
                      <small>{wallet.number || 'Not configured'}</small>
                    </button>
                  ))}
                </div>
                <button type="button" disabled={!canContinue} onClick={() => setPopupStep('walletPhone')}>Continue</button>
              </div>
            ) : null}
            {popupStep === 'walletPhone' ? (
              <div className="gateway-step wallet-entry-step">
                <div className="wallet-brand-head"><span className={`wallet-icon large ${selectedWallet?.tone}`}>{selectedWallet?.icon}</span><div><strong>{selectedWallet?.label} {selectedWallet?.action}</strong><small>{selectedWebsite?.domain || 'Merchant website'}</small></div><b>{formatMoney(form.amount)}</b></div>
                <label htmlFor="payerNumber">Your {selectedWallet?.label} account number</label>
                <input id="payerNumber" value={form.payerNumber} inputMode="tel" autoComplete="tel" maxLength={11} placeholder="01XXXXXXXXX" onChange={(event) => update('payerNumber', event.target.value.replace(/\D/g, ''))} required />
                <div className="checkout-popup-actions"><button type="button" className="ghost-button" onClick={() => setPopupStep('methods')}>Back</button><button type="button" disabled={!/^01[3-9][0-9]{8}$/.test(cleanPayerNumber)} onClick={() => setPopupStep('instructions')}>Next</button></div>
              </div>
            ) : null}
            {popupStep === 'instructions' ? (
              <div className="gateway-step">
                <div className="checkout-wallet-box">
                  <span>Send money to this merchant number</span>
                  <strong>{selectedWallet?.number || 'not configured'}</strong>
                  <button type="button" className="ghost-button small" onClick={async () => { await copyText(selectedWallet?.number || ''); setCopied(true); }}>{copied ? 'Copied' : 'Copy number'}</button>
                </div>
                <div className="checkout-tutorial">
                  <div><b>1</b><span>Open {selectedWallet?.label} app and choose {selectedWallet?.action}.</span></div>
                  <div><b>2</b><span>Send exactly {formatMoney(form.amount)} to {selectedWallet?.number}.</span></div>
                  <div><b>3</b><span>Return here and confirm once you have paid. Never share your PIN or OTP.</span></div>
                </div>
                <button type="button" disabled={submitting || !/^01[3-9][0-9]{8}$/.test(cleanPayerNumber)} onClick={submitPopup}>{submitting ? 'Starting...' : 'I have paid'}</button>
                <small className="checkout-popup-note">We check for a matching SMS for two minutes. If it is delayed, keep your payment receipt.</small>
              </div>
            ) : null}
            {popupStep === 'waiting' ? (
              <div className="gateway-result waiting" role="status" aria-live="polite">
                <span className="gateway-beep" aria-hidden="true">…</span>
                <h3>Checking your payment</h3>
                <p>{popupMessage}</p>
                <strong>{minuteText}</strong>
              </div>
            ) : null}
            {popupStep === 'pending' ? (
              <div className="gateway-result waiting" role="status">
                <span aria-hidden="true">…</span><h3>Payment pending</h3><p>{popupMessage}</p>
                {requestId && <small>Request: {requestId}</small>}
                <button type="button" disabled={!requestId || submitting} onClick={checkAgain}>{submitting ? 'Checking…' : 'Check status'}</button>
                <button type="button" className="ghost-button" onClick={closePopup}>Close</button>
              </div>
            ) : null}
            {popupStep === 'success' ? (
              <div className="gateway-result success"><span>OK</span><h3>Payment Successful</h3><p>{popupMessage || 'Server confirmed the matching SMS payment.'}</p><button type="button" onClick={closePopup}>Done</button></div>
            ) : null}
            {popupStep === 'failed' ? (
              <div className="gateway-result failed"><span>!</span><h3>Payment Failed</h3><p>{popupMessage}</p><button type="button" onClick={() => setPopupStep('methods')}>Try Again</button></div>
            ) : null}
          </div>
        </div>
      ) : null}
    </form>
  );
}
function WebsiteList({ websites, onRenew, onEdit }) {
  return (
    <section className="panel website-panel"><div className="section-title compact-title"><div><p className="eyebrow">My Plan</p><h2>Your Brands</h2></div><span className="pill">SMS auto approval</span></div>
      {!websites.length ? <div className="empty-state">No websites yet. Add your first domain above.</div> : <div className="website-list">{websites.map((site) => <WebsiteCard key={site.id} site={site} onRenew={onRenew} onEdit={onEdit} />)}</div>}
    </section>
  );
}

function WebsiteCard({ site, onRenew, onEdit }) {
  const [payerNumber, setPayerNumber] = useState('');
  const [plan, setPlan] = useState('1:1');
  const [message, setMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(site.name || '');
  const [editDomain, setEditDomain] = useState(site.domain || '');
  const [editProvider, setEditProvider] = useState(site.walletProvider || 'bkash');
  const [editNumber, setEditNumber] = useState(site.walletNumber || '');
  const [editReceiverName, setEditReceiverName] = useState(site.receiverName || '');
  const [editError, setEditError] = useState('');

  const appDownloadUrl = absoluteDownloadUrl(site.appDownloadUrl);
  const unlocked = Boolean(site.androidAppEnabled || site.brandStatus === 'active');
  const actionLabel = unlocked ? 'Renew' : 'Activate';
  async function submit(event) {
    event.preventDefault();
    const selectedPlan = parsePlanOption(plan);
    const amount = computePlanTotalAmount(selectedPlan.siteCount, selectedPlan.months);
    setMessage(`Checking ${formatMoney(amount)} gateway payment...`);
    const resultMessage = await onRenew(site, payerNumber.trim(), selectedPlan.siteCount, selectedPlan.months);
    setMessage(resultMessage);
    if (/activated|applied|renewed|ready/i.test(resultMessage)) setPayerNumber('');
  }

  if (isEditing) {
    async function handleSave(e) {
      e.preventDefault();
      setEditError('Saving changes...');
      const res = await onEdit(site.id, {
        name: editName.trim(),
        domain: editDomain.trim(),
        walletProvider: editProvider,
        walletNumber: editNumber.trim(),
        receiverName: editReceiverName.trim()
      });
      if (res.success) {
        setIsEditing(false);
        setEditError('');
      } else {
        setEditError(res.error || 'Failed to update brand. Make sure details are valid.');
      }
    }
    return (
      <article className="website-card editing-card">
        <form onSubmit={handleSave} className="renew-form" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div className="website-card-top" style={{ marginBottom: '4px' }}>
            <div><h3>Edit Brand</h3><p className="subtle">{site.domain}</p></div>
            <button type="button" className="ghost-button small text-danger" onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
          
          <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Brand Name</label>
          <input value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="My Shop" required style={{ width: '100%', padding: '6px' }} />
          
          <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Domain</label>
          <input value={editDomain} onChange={(e) => setEditDomain(e.target.value)} placeholder="example.com" required style={{ width: '100%', padding: '6px' }} />
          
          <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Wallet Provider</label>
          <select value={editProvider} onChange={(e) => setEditProvider(e.target.value)} required style={{ width: '100%', padding: '6px' }}>
            <option value="bkash">bKash</option>
            <option value="nagad">Nagad</option>
            <option value="rocket">Rocket</option>
            <option value="upay">Upay</option>
            <option value="bank">Bank</option>
            <option value="other">Other</option>
          </select>
          
          <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Receiver Number</label>
          <input value={editNumber} onChange={(e) => setEditNumber(e.target.value.replace(/\D/g, ''))} placeholder="017XXXXXXXX" required style={{ width: '100%', padding: '6px' }} />
          
          <label style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>Receiver Account Name</label>
          <input value={editReceiverName} onChange={(e) => setEditReceiverName(e.target.value)} placeholder="Shop owner name" style={{ width: '100%', padding: '6px' }} />
          
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button type="submit" style={{ flex: 1 }}>Save Changes</button>
            <button type="button" className="secondary" style={{ flex: 1 }} onClick={() => setIsEditing(false)}>Cancel</button>
          </div>
          {editError ? <p className="message" style={{ color: 'var(--accent)', marginTop: '4px' }}>{editError}</p> : null}
        </form>
      </article>
    );
  }

  return (
    <article className="website-card">
      <div className="website-card-top">
        <div>
          <h3>{site.name || site.domain}</h3>
          <p className="subtle">{site.domain}</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button type="button" className="ghost-button small" onClick={() => setIsEditing(true)}>Edit</button>
          <span className={`badge ${unlocked ? 'active' : ''}`}>{formatBrandStatus(site.brandStatus)}</span>
        </div>
      </div>
      <div className="brand-detail-grid">
        <div><span>Receiver</span><strong>{site.walletProvider ? `${site.walletProvider} ${site.walletNumber}` : 'Not set'}</strong></div>
        <div><span>Charge</span><strong>{formatMoney(site.brandCharge || site.monthlyFee)}</strong></div>
        <div><span>Payment</span><strong>{site.paymentStatus || 'unpaid'}</strong></div>
      </div>
      {unlocked ? <div className="api-key-line"><code>{site.apiKey}</code><button type="button" className="ghost-button small" onClick={() => copyText(site.apiKey)}>Copy</button></div> : <div className="empty-state compact-empty">API key unlocks automatically when gateway SMS reference and amount match.</div>}
      <div className="website-meta"><span>Paid until</span><strong>{site.paidUntil ? formatDate(site.paidUntil) : 'Not active'}</strong></div>
      {appDownloadUrl && unlocked ? <a className="ghost-button download-link" href={appDownloadUrl} download>Download Android App</a> : null}
      {site.adminNote ? <p className="message">{site.adminNote}</p> : null}
      <form className="renew-form" onSubmit={submit}>
        <select value={plan} onChange={(event) => setPlan(event.target.value)} required>
          {planOptions.map((option) => <option key={planOptionValue(option)} value={planOptionValue(option)}>{planOptionLabel(option)}</option>)}
        </select>
        <input value={payerNumber} onChange={(event) => setPayerNumber(event.target.value.replace(/\D/g, ''))} placeholder={`Sender number for ${formatMoney(computePlanTotalAmount(parsePlanOption(plan).siteCount, parsePlanOption(plan).months))}`} required />
        <button type="submit">{actionLabel}</button>
        <Message text={message} />
      </form>
    </article>
  );
}

function AndroidCard({ client, response, devices = [], websites = [] }) {
  const lastDevice = devices[0];
  const unlockedBrand = websites.find((site) => site.androidAppEnabled || site.brandStatus === 'active');
  const downloadUrl = absoluteDownloadUrl(unlockedBrand?.appDownloadUrl);
  return (
    <section className="panel android-card"><p className="eyebrow">Android App</p><h2>SMS forwarding device</h2><p>{unlockedBrand ? `Brand ${unlockedBrand.name || unlockedBrand.domain} is active. Download the app and login with your merchant account.` : 'Open a brand first. Android app download unlocks after gateway SMS payment matching.'}</p>{downloadUrl ? <a className="ghost-button download-link" href={downloadUrl} download>Download Android App</a> : <div className="empty-state compact-empty">No active brand yet. Submit the gateway payment reference for SMS matching.</div>}<div className="device-preview"><span className="notch" /><strong>{lastDevice?.name || client?.email || 'merchant@example.com'}</strong><small>{lastDevice ? `Last seen ${formatDate(lastDevice.lastSeenAt)}` : 'Waiting for device login'}</small></div><pre>{JSON.stringify(response, null, 2)}</pre></section>
  );
}

function TransactionTable({ items = [] }) {
  if (!items.length) return <div className="empty-state">No merchant payment history yet. Verify a payment from Payment Link; it will auto-approve when sender number, amount, and time match.</div>;
  return <div className="table-wrap"><table><thead><tr><th>#</th><th>Domain</th><th>Sender</th><th>Order</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead><tbody>{items.map((item, index) => <tr key={item.id || item.transaction_id}><td>{index + 1}</td><td>{item.domain || '-'}</td><td><strong>{item.payerNumber || '-'}</strong><small>{item.buyerName || item.sellerName || formatPaymentReference(item.transaction_id) || ''}</small></td><td>{item.order_id || '-'}</td><td>{formatMoney(item.amount)}</td><td>{item.walletProvider || '-'}<small>{item.receiverNumber || ''}</small></td><td><span className={`status-chip ${transactionStatusClass(item.status)}`}>{formatBrandStatus(item.status || 'verified')}</span><small>{item.adminNote || ''}</small></td></tr>)}</tbody></table></div>;
}

function PaymentDataTable({ items = [] }) {
  if (!items.length) return <div className="empty-state">No Android SMS data yet. Login in the Android app and scan inbox.</div>;
  return <div className="table-wrap"><table><thead><tr><th>#</th><th>Provider</th><th>Sender</th><th>Amount</th><th>Status</th><th>Received</th><th>Raw SMS</th></tr></thead><tbody>{items.map((item, index) => <tr key={item.id || item.transaction_id}><td>{index + 1}</td><td>{item.provider || item.sender}</td><td><strong>{item.payerNumber || '-'}</strong><small>{formatPaymentReference(item.transaction_id)}</small></td><td>{formatMoney(item.amount)}</td><td><span className={`status-chip ${item.status === 'verified' ? 'success' : 'pending'}`}>{item.status}</span></td><td>{formatDate(item.receivedAt || item.createdAt)}</td><td className="admin-message-cell">{item.rawMessage || item.raw_message || '-'}</td></tr>)}</tbody></table></div>;
}

function InvoiceTable({ items = [] }) {
  if (!items.length) return <div className="empty-state">No unpaid invoices. Your websites are active.</div>;
  return <div className="table-wrap"><table><thead><tr><th>Invoice</th><th>Title</th><th>Amount</th><th>Status</th><th>Due</th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td><strong>{item.id}</strong></td><td>{item.title}</td><td>{formatMoney(item.amount)}</td><td><span className="status-chip pending">{item.status}</span></td><td>{formatDate(item.dueDate)}</td></tr>)}</tbody></table></div>;
}

function DeviceList({ devices = [] }) {
  return (
    <section className="panel">
      <div className="section-title"><div><p className="eyebrow">Devices</p><h2>Connected Android apps</h2></div><span className="pill">{devices.length} devices</span></div>
      {!devices.length ? <div className="empty-state">No device has registered yet. Login from the Android app once.</div> : <div className="card-list">{devices.map((device) => <article className="route-card" key={device.id || device.deviceId}><h3>{device.name}</h3><p>{device.manufacturer} {device.model}</p><span className="badge active">{device.status}</span><small>Last seen {formatDate(device.lastSeenAt)} · SMS sent {device.totalSms}</small></article>)}</div>}
    </section>
  );
}

function SettingsForm({ title, settings, onSave, compact = false }) {
  const [form, setForm] = useState(() => ({ ...defaultSettings, ...settings, paymentMethodsText: (settings.paymentMethods || defaultSettings.paymentMethods).join(', ') }));
  useEffect(() => { setForm({ ...defaultSettings, ...settings, paymentMethodsText: (settings.paymentMethods || defaultSettings.paymentMethods).join(', ') }); }, [settings]);
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  async function submit(event) {
    event.preventDefault();
    await onSave({ ...form, paymentMethods: form.paymentMethodsText.split(',').map((item) => item.trim()).filter(Boolean) });
  }
  return (
    <form className="panel form-card settings-form" onSubmit={submit}>
      <p className="eyebrow">{compact ? 'Currency' : 'Settings'}</p><h2>{title}</h2>
      <label htmlFor="currency">Currency</label><input id="currency" value={form.currency} onChange={(event) => update('currency', event.target.value)} required />
      {!compact ? <><label htmlFor="timezone">Timezone</label><input id="timezone" value={form.timezone} onChange={(event) => update('timezone', event.target.value)} /><label htmlFor="webhookUrl">Webhook URL</label><input id="webhookUrl" value={form.webhookUrl} onChange={(event) => update('webhookUrl', event.target.value)} placeholder="https://example.com/webhook" /><label htmlFor="successUrl">Success URL</label><input id="successUrl" value={form.successUrl} onChange={(event) => update('successUrl', event.target.value)} /><label htmlFor="cancelUrl">Cancel URL</label><input id="cancelUrl" value={form.cancelUrl} onChange={(event) => update('cancelUrl', event.target.value)} /><label htmlFor="paymentMethods">Payment methods</label><input id="paymentMethods" value={form.paymentMethodsText} onChange={(event) => update('paymentMethodsText', event.target.value)} /><label htmlFor="supportEmail">Support email</label><input id="supportEmail" type="email" value={form.supportEmail} onChange={(event) => update('supportEmail', event.target.value)} /></> : null}
      <button type="submit">Save {compact ? 'Currency' : 'Settings'}</button>
    </form>
  );
}

function SupportForm({ onCreateTicket }) {
  const [form, setForm] = useState({ subject: '', category: 'General', priority: 'normal', message: '' });
  async function submit(event) { event.preventDefault(); const ok = await onCreateTicket(form); if (ok) setForm({ subject: '', category: 'General', priority: 'normal', message: '' }); }
  return (
    <form className="panel form-card" onSubmit={submit}>
      <p className="eyebrow">Support</p><h2>Create Ticket</h2>
      <label htmlFor="ticketSubject">Subject</label><input id="ticketSubject" value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} required />
      <label htmlFor="ticketCategory">Category</label><input id="ticketCategory" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
      <label htmlFor="ticketMessage">Message</label><input id="ticketMessage" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} required />
      <button type="submit">Send Ticket</button>
    </form>
  );
}

function TicketList({ tickets = [] }) {
  return <section className="panel"><div className="section-title"><div><p className="eyebrow">Tickets</p><h2>Support history</h2></div><span className="pill">{tickets.length} total</span></div>{!tickets.length ? <div className="empty-state">No support tickets yet.</div> : <div className="card-list">{tickets.map((ticket) => <article className="route-card" key={ticket.id}><h3>{ticket.subject}</h3><p>{ticket.message}</p><span className="badge">{ticket.status}</span><small>{ticket.category} · {formatDate(ticket.createdAt)}</small></article>)}</div>}</section>;
}

function PlansGrid({ plans = [] }) {
  return <section className="pricing-grid portal-pricing">{plans.map((plan) => <article className="price-card" key={plan.id}><div className="price-icon" /><h3>{plan.name}</h3><p>{plan.duration}</p><strong>{formatMoney(plan.price)}</strong><ul><li>{plan.websites === -1 ? 'Unlimited Websites' : `${plan.websites} Websites`}</li><li>Unlimited Transactions</li><li>Android SMS Forwarding</li><li>Free Support</li></ul></article>)}</section>;
}

function RenewalList({ renewals = [] }) {
  return <section className="panel"><div className="section-title"><div><p className="eyebrow">Renewals</p><h2>Subscription history</h2></div><span className="pill">{renewals.length} records</span></div>{!renewals.length ? <div className="empty-state">No renewals yet.</div> : <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Amount</th><th>Paid</th><th>Valid Until</th></tr></thead><tbody>{renewals.map((item) => <tr key={item.id}><td><strong>{formatPaymentReference(item.transaction_id)}</strong></td><td>{formatMoney(item.amount)}</td><td>{formatDate(item.paidAt)}</td><td>{formatDate(item.paidUntil)}</td></tr>)}</tbody></table></div>}</section>;
}

function DocsList({ docs = [] }) {
  return <section className="panel"><div className="section-title"><div><p className="eyebrow">API Routes</p><h2>What each route does</h2></div><span className="pill">{docs.length} items</span></div><div className="card-list">{docs.map((doc) => <article className="route-card" key={doc.title}><h3>{doc.title}</h3><p><strong>{doc.method}</strong> {doc.path}</p><small>{doc.auth}</small><code>{doc.body.join(', ') || 'No body'}</code>{doc.path === '/api/merchant/verify' ? <small>No TrxID needed. Match payer_number + amount + payment_time. Pending requests can be polled with GET /api/merchant/verify?request_id=...</small> : null}{doc.url ? <p><a className="button-link secondary tiny-link" href={doc.url} target="_blank" rel="noreferrer">Open full guide</a></p> : null}</article>)}</div></section>;
}

function ApiKeyList({ websites = [] }) {
  const activeWebsites = websites.filter((site) => site.androidAppEnabled || site.brandStatus === 'active');
  if (!activeWebsites.length) return <div className="empty-state">Open a brand with a matching gateway payment reference to unlock API keys.</div>;
  return <div className="website-list">{activeWebsites.map((site) => <div className="api-key-line" key={site.id}><code>{site.apiKey}</code><button type="button" className="ghost-button small" onClick={() => copyText(site.apiKey)}>Copy</button></div>)}</div>;
}

function InfoPanel({ eyebrow, title, text, items = [] }) {
  return <section className="panel info-panel"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{text}</p><div className="card-list">{items.map((item) => <div className="route-card compact" key={item}>{item}</div>)}</div></section>;
}

function SectionIntro({ eyebrow, title, text }) { return <div className="section-intro"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p>{text}</p></div>; }
function FeatureCard({ index, title, text }) { return <article className="feature-card"><span className={`feature-icon icon-${index}`} /><h3>{title}</h3><p>{text}</p></article>; }
function StepCard({ num, title, text }) { return <article className="step-card"><span className="step-number">{num}</span><div className="step-art" /><h3>{title}</h3><p>{text}</p></article>; }
function Metric({ value, label }) { return <article className="metric-card"><strong>{value}</strong><span>{label}</span></article>; }
function TagCloud({ title, tags }) { return <div className="tag-block"><h3>{title}</h3><div className="tag-cloud">{tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div>; }
function UpdateCard({ label, title, text }) { return <article className="update-card"><span>{label}</span><h3>{title}</h3><p>{text}</p></article>; }
function LineBurst() { return <div className="line-burst" aria-hidden="true">{Array.from({ length: 9 }).map((_, index) => <span key={index} />)}</div>; }

function Message({ text }) {
  if (!text) return <p className="message" />;
  const safeText = textMessage(text);
  const isError = /failed|required|invalid|not found|due|error|redeploy/i.test(safeText);
  return <p className={`message ${isError ? 'error' : 'success'}`}>{safeText}</p>;
}

function errorMessage(data, fallback) { return textMessage(data?.error || data?.message || fallback); }
function paymentVerificationMessage(data) {
  if (data?.status === 'pending_sms') return data.message || 'Payment saved. Waiting for matching Android SMS.';
  if (data?.status === 'already_verified') return 'Payment already verified.';
  if (data?.status === 'manual_accepted') return 'Payment manually accepted.';
  return 'Payment verified.';
}
function formatPaymentReference(value) {
  const ref = String(value || '').trim();
  if (!ref) return '';
  return ref.startsWith('AUTO-') || ref.startsWith('PAY-') ? 'system reference' : ref;
}
function resolveApiBaseUrl(value) {
  let configured = String(value || '').trim();
  const assignmentMatch = configured.match(/^VITE_PAYMENT_GATEWAY_API_URL\s*=\s*(.+)$/);
  if (assignmentMatch) configured = assignmentMatch[1].trim();
  configured = configured.replace(/^['"]|['"]$/g, '').replace(/\/+$/, '');
  if (/^https?:\/\//i.test(configured)) return configured;
  if (configured && configured.startsWith('/')) return configured;
  if (configured) return FALLBACK_GATEWAY_API_URL;
  const origin = window.location.origin.replace(/\/+$/, '');
  const host = window.location.hostname.toLowerCase();
  if (host.includes('gateway-client') || host.endsWith('.vercel.app')) return FALLBACK_GATEWAY_API_URL;
  return origin;
}
function normalizePortalData(data) {
  return {
    ...emptyPortalData,
    ...(data || {}),
    summary: { ...emptyPortalData.summary, ...(data?.summary || {}) },
    settings: { ...defaultSettings, ...(data?.settings || {}) },
    websites: data?.websites || [],
    adminPayment: { ...emptyPortalData.adminPayment, ...(data?.adminPayment || {}) },
    appDownload: { ...emptyPortalData.appDownload, ...(data?.appDownload || {}) },
    payments: data?.payments || [],
    transactions: data?.transactions || [],
    merchantHistory: data?.merchantHistory || data?.transactions || [],
    renewals: data?.renewals || [],
    billingRequests: data?.billingRequests || [],
    invoices: data?.invoices || [],
    devices: data?.devices || [],
    tickets: data?.tickets || [],
    plans: data?.plans || [],
    docs: data?.docs || [],
    merchantGuide: data?.merchantGuide || emptyPortalData.merchantGuide
  };
}
function normalizeAdminData(data) {
  return {
    ...emptyAdminData,
    ...(data || {}),
    summary: { ...emptyAdminData.summary, ...(data?.summary || {}) },
    config: { ...emptyAdminData.config, ...(data?.config || {}) },
    clients: data?.clients || [],
    brands: data?.brands || [],
    billingRequests: data?.billingRequests || [],
    payments: data?.payments || [],
    accountHistory: data?.accountHistory || [],
    merchantVerifications: data?.merchantVerifications || [],
    devices: data?.devices || [],
    tickets: data?.tickets || []
  };
}
function isPendingBrand(brand) {
  return ['pending_payment', 'pending_review'].includes(brand?.brandStatus);
}
function isPendingBilling(request) {
  return ['pending', 'pending_review'].includes(request?.status);
}
function isPendingMerchantVerification(request) {
  return request?.status === 'pending_sms';
}
function searchMatches(item, fields, query) {
  const needle = String(query || '').trim().toLowerCase();
  if (!needle) return true;
  return fields.some((field) => String(item?.[field] || '').toLowerCase().includes(needle));
}
function statusBadgeClass(status) {
  const value = String(status || '').toLowerCase();
  if (['active', 'approved', 'verified', 'manual_approved', 'manual_accepted', 'paid', 'online', 'open'].includes(value)) return 'active';
  if (['rejected', 'blocked', 'suspended', 'failed', 'refunded', 'closed', 'offline'].includes(value)) return 'danger';
  return '';
}
function transactionStatusClass(status) {
  const value = String(status || '').toLowerCase();
  if (['verified', 'manual_approved', 'manual_accepted', 'already_verified'].includes(value)) return 'success';
  if (['rejected', 'failed'].includes(value)) return 'danger';
  return 'pending';
}
function textMessage(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value.message === 'string') return value.message;
  if (typeof value.code === 'string') return value.code;
  try { return JSON.stringify(value); } catch { return 'Unexpected response from server'; }
}
async function copyText(text) { try { await navigator.clipboard.writeText(text); } catch { window.prompt('Copy this value', text); } }
function formatMoney(value) { return `Tk ${Number(value || 0).toFixed(2)}`; }
function absoluteDownloadUrl(value) {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  return `${API_BASE_URL}${value.startsWith('/') ? value : `/${value}`}`;
}
function formatBrandStatus(value) {
  return String(value || 'pending_payment').replaceAll('_', ' ');
}
function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString();
}

createRoot(document.getElementById('root')).render(<App />);
