// GharSewa Local Testing API Adapter
// GitHub Pages cannot run a backend. This file intentionally avoids fetch()
// and stores all test data in localStorage. Manual OTP is always 1234.
(function(){
  const TEST_OTP = '1234';
  const TOKEN_KEY = 'g8_token';
  const REFRESH_KEY = 'g8_refresh_token';
  const arr = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (_) { return []; } };
  const setArr = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const clean = (v) => String(v || '').normalize('NFKC').replace(/\D/g, '');
  class ApiError extends Error { constructor(message, status=400, errors){ super(message); this.status=status; this.errors=errors; } }
  const tokenStore = {
    get access(){ return localStorage.getItem(TOKEN_KEY) || null; },
    set access(v){ v ? localStorage.setItem(TOKEN_KEY, v) : localStorage.removeItem(TOKEN_KEY); },
    get refresh(){ return localStorage.getItem(REFRESH_KEY) || null; },
    set refresh(v){ v ? localStorage.setItem(REFRESH_KEY, v) : localStorage.removeItem(REFRESH_KEY); },
    clear(){ localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(REFRESH_KEY); }
  };
  function localUser(phone, name='Customer', role='customer'){
    const key = role === 'worker' ? 'g8_worker_apps' : 'g8_customers';
    const users = arr(key);
    let u = users.find(x => String(x.phone || '') === String(phone || ''));
    if (!u) {
      u = { id: `${role.toUpperCase()}-${phone || Date.now()}`, phone, name, role, status: role === 'worker' ? 'pending' : 'active', createdAt: new Date().toISOString() };
      setArr(key, [u, ...users]);
    }
    return u;
  }
  const ok = (data, message='OK') => Promise.resolve({ success:true, message, data });
  window.GharSewaAPI = {
    localMode: true,
    ApiError,
    auth: {
      sendOtp: (phone) => ok({ phone, otpSent:true, testOtp: TEST_OTP }, 'Local OTP enabled. Use 1234.'),
      verifyOtp: (phone, otp, name, role='customer') => {
        if (clean(otp) !== TEST_OTP) return Promise.reject(new ApiError('Invalid OTP. Testing code is 1234.', 400));
        const user = localUser(phone, name || 'Customer', role);
        const data = { token:'local-test-token', refreshToken:'local-test-refresh', user };
        tokenStore.access = data.token; tokenStore.refresh = data.refreshToken;
        return ok(data, 'Manual OTP verified locally.');
      },
      loginWithPassword: (email, password) => ok({ token:'local-test-token', refreshToken:'local-test-refresh', user:{ id:'local-user', email, name:'Local User', role:'customer' }}, 'Local login OK'),
      me: () => {
        const u = JSON.parse(localStorage.getItem('g8_user') || 'null');
        return u ? ok({ user:u }) : Promise.reject(new ApiError('No local session', 401));
      },
      updateMe: (patch) => { const u = Object.assign(JSON.parse(localStorage.getItem('g8_user') || '{}'), patch||{}); localStorage.setItem('g8_user', JSON.stringify(u)); return ok({ user:u }); },
      saveSession(data){ if(data?.token) tokenStore.access=data.token; if(data?.refreshToken) tokenStore.refresh=data.refreshToken; return data?.user || null; },
      isLoggedIn(){ return false; },
      logout(){ tokenStore.clear(); }
    },
    catalog: { categories:()=>ok([]), areas:()=>ok([]), services:()=>ok([]), servicesByCategory:()=>ok([]) },
    providers: { list:()=>ok(arr('g8_worker_apps').filter(w=>w.status==='approved')), get:(id)=>ok(arr('g8_worker_apps').find(w=>w.id===id)||null), apply:(payload)=>{ const a=arr('g8_worker_apps'); setArr('g8_worker_apps',[payload,...a]); return ok(payload); }, updateMe:(p)=>ok(p), availability:()=>ok([]), setAvailability:(p)=>ok(p) },
    bookings: { create:(p)=>{ const b={id:'BK'+Date.now(),...p,status:'pending',createdAt:new Date().toISOString()}; const a=arr('g8_bks'); setArr('g8_bks',[b,...a]); return ok(b); }, mine:()=>ok(arr('g8_bks')), provider:()=>ok(arr('g8_bks')), updateStatus:(id,status)=>{ const a=arr('g8_bks').map(b=>b.id===id?{...b,status}:b); setArr('g8_bks',a); return ok(a.find(b=>b.id===id)); } },
    payments: { initiateEsewa:(p)=>ok(p), verifyEsewa:(p)=>ok(p), initiateKhalti:(p)=>ok(p), verifyKhalti:(p)=>ok(p) },
    admin: { dashboard:()=>ok({}), pendingProviders:()=>ok(arr('g8_worker_apps').filter(w=>w.status==='pending')), approveProvider:(id)=>{ const a=arr('g8_worker_apps').map(w=>w.id===id?{...w,status:'approved'}:w); setArr('g8_worker_apps',a); return ok(a.find(w=>w.id===id)); }, rejectProvider:(id)=>{ const a=arr('g8_worker_apps').map(w=>w.id===id?{...w,status:'rejected'}:w); setArr('g8_worker_apps',a); return ok(a.find(w=>w.id===id)); } }
  };
})();
