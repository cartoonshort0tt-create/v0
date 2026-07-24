const { useState, useEffect } = React;
const LOCAL_TEST_MODE = true;
const TEST_OTP_CODE = "1234";
const cleanOtp = (v) => String(v || "").normalize("NFKC").replace(/\D/g, "");
const isTestOtp = (v) => {
  const raw = String(v || "").normalize("NFKC").trim();
  const digits = cleanOtp(raw);
  return digits === TEST_OTP_CODE || digits.endsWith(TEST_OTP_CODE) || raw.replace(/\s+/g, "") === TEST_OTP_CODE;
};
const lsArray = (key) => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (_) { return []; } };
const saveLsArray = (key, arr) => localStorage.setItem(key, JSON.stringify(arr));
if (!window.storage) {
  window.storage = {
    get: async (key) => { const value = localStorage.getItem(key); return value === null ? null : { value }; },
    set: async (key, value) => { localStorage.setItem(key, value); return true; },
    delete: async (key) => { localStorage.removeItem(key); return true; }
  };
}

// ── CUSTOMER / WORKER LANGUAGE TOGGLE ─────────────────────────────
const NE_TXT = {
  "Home":"गृहपृष्ठ","Browse":"ब्राउज","My Space":"मेरो ठाउँ","Alerts":"सूचना","More":"थप",
  "Services":"सेवाहरू","Instant Services":"तत्काल सेवा","Devices":"उपकरणहरू","Network":"नेटवर्क","Rent a Space":"ठाउँ भाडामा","Find trusted home workers":"विश्वसनीय घर सेवा कामदार खोज्नुहोस्",
  "Search services or providers...":"सेवा वा प्रदायक खोज्नुहोस्...","Search by name or phone...":"नाम वा फोनबाट खोज्नुहोस्...",
  "All":"सबै","Water":"पानी","Electrical":"बिजुली","Furniture":"फर्निचर","Cleaning":"सफाई","Appliance":"उपकरण","Construction":"निर्माण",
  "Rating: Any":"रेटिङ: कुनै पनि","providers":"प्रदायकहरू","View Profile":"प्रोफाइल हेर्नुहोस्","Book Now":"बुक गर्नुहोस्",
  "Busy":"व्यस्त","Pro":"प्रो","standard":"स्ट्यान्डर्ड","premium":"प्रिमियम","active":"सक्रिय",
  "Post Requirement":"आवश्यकता पोस्ट गर्नुहोस्","Customer Requirements":"ग्राहक आवश्यकताहरू","Customer Requirements Feed":"ग्राहक आवश्यकता फिड",
  "Service Needed":"आवश्यक सेवा","Location":"स्थान","Budget":"बजेट","Description":"विवरण","Post":"पोस्ट गर्नुहोस्",
  "I am interested":"म इच्छुक छु","Send Quote":"कोट पठाउनुहोस्","Matches you":"तपाईंलाई मिल्छ","Other service":"अन्य सेवा",
  "Worker Feed":"कामदार फिड","Bookings":"बुकिङहरू","Earnings":"कमाइ","Reviews":"समीक्षा","Settings":"सेटिङहरू",
  "GharSewa Worker":"घरसेवा कामदार","Online":"अनलाइन","Away":"टाढा","Dashboard":"ड्यासबोर्ड","Today":"आज","Upcoming":"आउने","Completed":"सम्पन्न",
  "New Jobs":"नयाँ कामहरू","Accept":"स्वीकार","Reject":"अस्वीकार","Complete":"सम्पन्न गर्नुहोस्","Call":"कल","Message":"सन्देश",
  "Earnings Overview":"कमाइ विवरण","Pending":"बाँकी","Net Payout":"नेट भुक्तानी","Payout Breakdown":"भुक्तानी विवरण",
  "Worker Settings":"कामदार सेटिङ","Profile Settings":"प्रोफाइल सेटिङ","Full Name":"पूरा नाम","Phone Number":"फोन नम्बर","Service Category":"सेवा वर्ग","Service Area":"सेवा क्षेत्र","Base Price":"आधार मूल्य","Experience":"अनुभव","Bio":"परिचय","Save Changes":"परिवर्तन सुरक्षित गर्नुहोस्","Sign Out":"साइन आउट",
  "Settings Updated":"सेटिङ अपडेट भयो","Your worker profile has been saved.":"तपाईंको कामदार प्रोफाइल सुरक्षित भयो।",
  "Loyalty":"लयल्टी","Referral":"रेफरल","Support":"सहयोग","FAQ":"प्रश्नहरू","About and Contact":"बारेमा र सम्पर्क","Profile, notifications, language":"प्रोफाइल, सूचना, भाषा",
  "Notification Settings":"सूचना सेटिङ","Language":"भाषा","English":"अंग्रेजी","Nepali":"नेपाली","Save":"सेभ",
  "Welcome to GharSewa!":"घरसेवामा स्वागत छ!","Loading...":"लोड हुँदैछ...","Get Started":"सुरु गर्नुहोस्","Step 1 of 3":"३ मध्ये चरण १","Who are you?":"तपाईं को हुनुहुन्छ?",
  "Customer":"ग्राहक","Service Worker":"सेवा कामदार","Admin":"एड्मिन","Continue":"जारी राख्नुहोस्","Your Details":"तपाईंको विवरण","Worker Details":"कामदार विवरण","Next":"अर्को","Submit Application":"आवेदन पेश गर्नुहोस्","Open Worker Dashboard":"कामदार ड्यासबोर्ड खोल्नुहोस्","Explore GharSewa":"घरसेवा खोल्नुहोस्","Approved Worker? Login with Email":"स्वीकृत कामदार? इमेलबाट लगइन","Email Address":"इमेल ठेगाना","Create Password":"पासवर्ड बनाउनुहोस्","Worker Login":"कामदार लगइन","Login with Email and OTP 1234":"इमेल र पासवर्डबाट लगइन","Login to Worker Portal":"कामदार पोर्टलमा लगइन","New Worker? Create Account":"नयाँ कामदार? खाता बनाउनुहोस्","Go to Worker Login":"कामदार लगइनमा जानुहोस्",
  "Sign Up":"साइन अप","Login":"लगइन","Worker Account":"कामदार खाता","Create Worker Account":"कामदार खाता बनाउनुहोस्","Already approved? Login here":"पहिले नै स्वीकृत? यहाँ लगइन गर्नुहोस्","Create Account":"खाता बनाउनुहोस्","Back":"पछाडि","Password":"पासवर्ड","Only admin-approved workers can access the Worker Portal.":"एड्मिनले स्वीकृत गरेका कामदारले मात्र कामदार पोर्टल खोल्न सक्छन्।","After signup, admin must approve your account. Only approved workers can login.":"साइन अपपछि एड्मिनले तपाईंको खाता स्वीकृत गर्नुपर्छ। स्वीकृत कामदारले मात्र लगइन गर्न सक्छन्।","Send OTP":"OTP पठाउनुहोस्","Enter OTP (manual test code: 1234)":"OTP प्रविष्ट गर्नुहोस् (टेस्ट कोड: 1234)","Verify and Continue":"प्रमाणित गरी जारी राख्नुहोस्","Admin Access":"एड्मिन पहुँच","Enter the admin access code":"एड्मिन पहुँच कोड प्रविष्ट गर्नुहोस्","Admin Code":"एड्मिन कोड","Demo code: 1234":"डेमो कोड: 1234","Enter Admin Panel":"एड्मिन प्यानल खोल्नुहोस्","Worker Setup":"कामदार सेटअप","Step 3 of 4 — Worker Setup":"४ मध्ये चरण ३ — कामदार सेटअप","Choose Service":"सेवा छान्नुहोस्","Area and Rate":"क्षेत्र र शुल्क","Upload Docs":"कागजात अपलोड","Choose Plan":"योजना छान्नुहोस्","Select one or more services you can offer:":"तपाईंले दिन सक्ने एक वा बढी सेवा छान्नुहोस्:","Application Submitted!":"आवेदन पेश भयो!","Your documents are being reviewed. You will receive an SMS within 24 hours once approved.":"तपाईंका कागजात समीक्षा हुँदैछन्। स्वीकृत भएपछि २४ घण्टाभित्र SMS पाउनुहुनेछ।","Go to Worker Login":"कामदार लगइनमा जानुहोस्","Explore GharSewa":"घरसेवा अन्वेषण गर्नुहोस्","41 Services · 10 Rentals · Kathmandu Valley":"४१ सेवा · १० भाडा · काठमाडौं उपत्यका","41 Services":"४१ सेवा","10 Rentals":"१० भाडा","10+ Workers":"१०+ कामदार","4.8★ Rating":"४.८★ रेटिङ","Rentals":"भाडा","Workers":"कामदार","Rating":"रेटिङ","Book services, rent homes, and earn reward points.":"४७ सेवा बुक गर्नुहोस्, घर भाडामा लिनुहोस्, र पुरस्कार कमाउनुहोस्।","Offer services, receive bookings, earn money.":"सेवा दिनुहोस्, बुकिङ प्राप्त गर्नुहोस्, पैसा कमाउनुहोस्।","Manage the entire GharSewa platform.":"पूरै घरसेवा प्लेटफर्म व्यवस्थापन गर्नुहोस्।","Book instantly":"तुरुन्त बुक गर्नुहोस्","Rent rooms/villas":"कोठा/भिल्ला भाडामा","Pay eSewa/Khalti":"eSewa/Khalti बाट भुक्तानी","Earn reward points":"लयल्टी अंक कमाउनुहोस्","Get ID-verified":"ID प्रमाणित गर्नुहोस्","Unlimited bookings":"असीमित बुकिङ","Earnings dashboard":"कमाइ ड्यासबोर्ड","3 months FREE":"३ महिना निःशुल्क","Verify providers":"प्रदायक प्रमाणित","All bookings":"सबै बुकिङ","Revenue dashboard":"आम्दानी ड्यासबोर्ड","Disputes and promo":"विवाद र प्रोमो","Your full name":"तपाईंको पूरा नाम","Minimum 6 characters":"कम्तीमा ६ अक्षर","worker@email.com":"worker@email.com","Search":"खोज्नुहोस्","Customer Login":"ग्राहक लगइन","Customer Signup":"ग्राहक साइन अप","Provider":"प्रदायक","Admin Panel":"एड्मिन प्यानल","Approve":"स्वीकृत","Approved":"स्वीकृत","Rejected":"अस्वीकृत","Pending Verify":"प्रमाणीकरण बाँकी","Verify":"प्रमाणित गर्नुहोस्","Users":"प्रयोगकर्ता","Tools":"उपकरण","Finance":"वित्त","Overview":"अवलोकन","Today Bookings":"आजको बुकिङ","Total Bookings":"कुल बुकिङ","Active Providers":"सक्रिय प्रदायक","Total GMV":"कुल GMV","Commission":"कमिसन","Top Services":"शीर्ष सेवा","View History":"इतिहास हेर्नुहोस्","Ban User":"प्रयोगकर्ता प्रतिबन्ध","Call Customer":"ग्राहकलाई कल","Call Worker":"कामदारलाई कल","Message Both":"दुवैलाई सन्देश","Resolve Case":"केस समाधान गर्नुहोस्","Disputes":"विवादहरू", "Subscription":"सदस्यता", "Subscription Status":"सदस्यता अवस्था", "Renew Plan":"योजना नवीकरण", "Upgrade Plan":"योजना अपग्रेड", "Current Plan":"हालको योजना", "Expires":"समाप्त हुने", "Days Left":"बाँकी दिन", "Pay with eSewa":"eSewa बाट तिर्नुहोस्", "Pay with Khalti":"Khalti बाट तिर्नुहोस्", "Choose Your Plan":"आफ्नो योजना छान्नुहोस्", "Admin Subscriptions":"एड्मिन सदस्यता", "Active Subs":"सक्रिय सदस्यता", "Expired Subs":"समाप्त सदस्यता", "Monthly Sub Revenue":"मासिक सदस्यता आम्दानी", "Renewed":"नवीकरण भयो", "Plan Updated":"योजना अपडेट भयो",
  "Request Payout":"भुक्तानी अनुरोध","Payout Requests":"भुक्तानी अनुरोधहरू","Available Balance":"उपलब्ध मौज्दात","Min Payout":"न्यूनतम भुक्तानी","Approve Payout":"भुक्तानी स्वीकृत","Reject Payout":"भुक्तानी अस्वीकार","Paid":"भुक्तानी भयो","Requested":"अनुरोध गरिएको","Payout History":"भुक्तानी इतिहास","Block Date":"मिति बन्द गर्नुहोस्","Availability Overrides":"उपलब्धता ओभरराइड","Network & Devices":"नेटवर्क","Network":"नेटवर्क","Order":"अर्डर","Book Installation":"जडान बुक गर्नुहोस्","Router Setup":"राउटर सेटअप","CCTV Camera":"CCTV क्यामेरा","Smart TV":"स्मार्ट टिभी","Network Cable":"नेटवर्क केबल","Solar Setup":"सोलर सेटअप","Home Automation":"घर स्वचालन"
};
const EN_TXT = Object.fromEntries(Object.entries(NE_TXT).map(([k,v]) => [v,k]));
function useLanguageAutoTranslate(lang) {
  useEffect(() => {
    const root = document.getElementById('root');
    if (!root) return;
    let busy = false;
    const translate = () => {
      if (busy) return; busy = true;
      const map = lang === 'ne' ? NE_TXT : EN_TXT;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      const entries = Object.entries(map).sort((a,b)=>b[0].length-a[0].length);
      nodes.forEach(n => {
        const raw = n.nodeValue || ''; const trimmed = raw.trim();
        if (!trimmed || trimmed.length > 140) return;
        let out = map[trimmed];
        if (!out) {
          out = trimmed;
          entries.forEach(([a,b]) => { out = out.split(a).join(b); });
          if (out === trimmed) out = null;
        }
        if (out) n.nodeValue = raw.replace(trimmed, out);
      });
      root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(el => {
        const raw = el.getAttribute('placeholder') || '';
        if (!raw || raw.length > 140) return;
        let out = map[raw] || raw;
        entries.forEach(([a,b]) => { out = out.split(a).join(b); });
        if (out !== raw) el.setAttribute('placeholder', out);
      });
      document.documentElement.lang = lang === 'ne' ? 'ne' : 'en';
      busy = false;
    };
    translate();
    const mo = new MutationObserver(() => setTimeout(translate, 40));
    mo.observe(root, { childList: true, subtree: true, characterData: true, attributes:true, attributeFilter:['placeholder'] });
    return () => mo.disconnect();
  }, [lang]);
}
function LanguageToggle({ lang, setLang, dark=false }) {
  return React.createElement("button", {
    title: "Switch English / Nepali",
    style: { border: "1px solid " + (dark ? "#E5E7EB" : "rgba(255,255,255,.35)"), background: dark ? "#FFFFFF" : "rgba(255,255,255,.18)", color: dark ? "#A52A24" : "#FFFFFF", borderRadius: 999, padding: "6px 10px", fontSize: 11, fontWeight: 900, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" },
    onClick: () => setLang(lang === "en" ? "ne" : "en")
  }, lang === "en" ? "नेपाली" : "EN");
}

// ── SHARED CHAT + DEMO DATA HELPERS ─────────────────────────────
function maskPhoneNumbers(text){
  return String(text || '').replace(/(\+?977[- ]?)?(98\d{8}|97\d{8}|96\d{8}|0?1[- ]?\d{7}|\b\d{10}\b)/g, '**********');
}
function readLS(key, fallback){ try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); } catch(e){ return fallback; } }
function writeLS(key, value){ try { localStorage.setItem(key, JSON.stringify(value)); } catch(e){} }

// ── V4 INTEGRATED LIVE SYSTEM HELPERS ─────────────────────────────
const GSV4 = {
  areas: { thamel:{x:27,y:18}, baneshwor:{x:64,y:46}, lalitpur:{x:48,y:72}, bhaktapur:{x:82,y:58}, kathmandu:{x:50,y:34}, pokhara:{x:18,y:78}},
  normArea(v){ return String(v||'kathmandu').toLowerCase().replace(/[^a-z]/g,'') || 'kathmandu'; },
  point(area){ const k=this.normArea(area); return this.areas[k] || this.areas.kathmandu; },
  dist(a,b){ const A=this.point(a), B=this.point(b); return Math.round(Math.sqrt((A.x-B.x)**2+(A.y-B.y)**2)); },
  room(id){ return 'g8_chat_' + id; },
  addNotif(target, title, body, icon='🔔', meta={}){
    const item={id:'N-'+Date.now()+'-'+Math.random().toString(36).slice(2,6), target, title, body:maskPhoneNumbers(body), icon, read:false, createdAt:new Date().toISOString(), ...meta};
    writeLS('g8_notifications', [item, ...readLS('g8_notifications', [])].slice(0,250));
    return item;
  },
  markWorkerLive(worker, status='Online'){
    if(!worker) return;
    const id=String(worker.email||worker.phone||worker.name||'worker').toLowerCase();
    const item={id, name:worker.name||'Worker', phone:worker.phone||'', email:worker.email||'', service:worker.service||'', area:worker.area||worker.location||'kathmandu', status, online:status==='Online', busy:status==='Busy', emergency:!!worker.emergency, lastSeen:new Date().toISOString(), updatedAt:new Date().toLocaleTimeString()};
    const all=readLS('g8_live_workers', []);
    writeLS('g8_live_workers',[item, ...all.filter(x=>x.id!==id)].slice(0,100));
    return item;
  },
  getLiveForProvider(p){
    const all=readLS('g8_live_workers', []);
    const key=String((p&&p.email)||'').toLowerCase();
    const nm=String((p&&p.name)||'').toLowerCase();
    return all.find(x=>(key && String(x.email||'').toLowerCase()===key) || (nm && String(x.name||'').toLowerCase()===nm)) || null;
  },
  saveWorkerFile(worker, label, file){
    if(!worker || !file) return;
    const reader=new FileReader();
    reader.onload=e=>{
      const id=String(worker.email||worker.phone||worker.name||'worker').toLowerCase();
      const all=readLS('g8_worker_documents', {});
      const docs=all[id]||{workerId:id,workerName:worker.name||'Worker',items:[],status:'pending'};
      docs.items=[{label,name:file.name,type:file.type,size:file.size,data:e.target.result,uploadedAt:new Date().toISOString()},...(docs.items||[]).filter(x=>x.label!==label)];
      docs.status='pending';
      all[id]=docs; writeLS('g8_worker_documents', all);
      if(String(label).toLowerCase().includes('portfolio')){
        const pf=readLS('g8_worker_portfolio', []);
        writeLS('g8_worker_portfolio',[{id:'PF-'+Date.now(),workerId:id,workerName:worker.name||'Worker',title:file.name,image:e.target.result,createdAt:new Date().toISOString()},...pf].slice(0,80));
      }
      GSV4.addNotif('admin','Worker document uploaded',(worker.name||'Worker')+' uploaded '+label,'📄',{workerId:id});
      alert(label+' uploaded for admin review.');
    };
    reader.readAsDataURL(file);
  },
  getUnread(target){ return readLS('g8_notifications', []).filter(n=>(n.target==='all'||n.target===target)&&!n.read).length; }
};
function sameWorker(booking, worker){
  if(!booking || !worker) return false;
  const a = String(booking.workerEmail || booking.provEmail || '').toLowerCase();
  const b = String(worker.email || '').toLowerCase();
  const pn = String(booking.prov || booking.providerName || '').toLowerCase();
  const wn = String(worker.name || '').toLowerCase();
  const svc = String(booking.svcId || booking.serviceId || booking.svc || '').toLowerCase();
  const wsvc = String(worker.service || '').toLowerCase();
  return (a && b && a===b) || (pn && wn && pn===wn) || (!a && !pn && svc && wsvc && svc.includes(wsvc));
}
function chatDealParties(thread){
  if(thread && thread.type === 'rental') return ['customer','owner'];
  if(thread && thread.type === 'roadside') return ['customer','workshop'];
  if(thread && thread.type === 'instant_delivery') return ['customer','provider'];
  return ['customer','worker'];
}
function chatOriginalPrice(thread){
  const v = Number((thread && (thread.originalPrice || thread.rent || thread.price || thread.budget || thread.amount || thread.finalPrice || thread.currentOffer)) || 0);
  return isNaN(v) ? 0 : v;
}
function chatCommission(amount){ return Math.round(Number(amount || 0) * 0.10); }
function chatCanAttachImage(thread){ return thread && (thread.type === 'rental' || thread.type === 'roadside' || thread.type === 'instant_delivery'); }
function g8MockDistanceKm(a,b){ const ax=Number((a&&a.x)||50), ay=Number((a&&a.y)||50), bx=Number((b&&b.x)||50), by=Number((b&&b.y)||50); return Math.max(0.4, Math.round(Math.sqrt(Math.pow(ax-bx,2)+Math.pow(ay-by,2))*1.8)/10); }
function g8WorkshopFallbacks(){ return [
  {id:'WS-DEMO-1',shopName:'Highway Rescue Workshop',ownerName:'Ramesh Auto',phone:'9810001111',type:'Car/Bike/Towing',area:'Baneshwor',services:['roadside','car','bike','towing','battery','tyre'],location:{label:'Baneshwor Ring Road',x:62,y:45},status:'approved',roadsideEligible:true,etaMin:18,trustBadge:'Verified Roadside'},
  {id:'WS-DEMO-2',shopName:'Valley Mobile Mechanics',ownerName:'Suman Garage',phone:'9820002222',type:'Bike/Scooter/EV',area:'Lalitpur',services:['roadside','bike','scooter','ev','tyre'],location:{label:'Lalitpur Main Road',x:49,y:70},status:'approved',roadsideEligible:true,etaMin:25,trustBadge:'Mobile Mechanic'},
  {id:'WS-DEMO-3',shopName:'North Route Towing & Repair',ownerName:'Kiran Workshop',phone:'9830003333',type:'Towing/Truck/Car',area:'Kathmandu',services:['roadside','towing','truck','car','battery'],location:{label:'Kathmandu North Route',x:42,y:22},status:'approved',roadsideEligible:true,etaMin:32,trustBadge:'Emergency Towing'}
];}
function g8ReadWorkshops(){ const saved=readLS('g8_workshops', []); const merged=[...saved, ...g8WorkshopFallbacks().filter(f=>!saved.some(w=>w.id===f.id))]; return merged; }
function g8FindNearestWorkshops(loc, max){ return g8ReadWorkshops().filter(w=>w.status==='approved' && w.roadsideEligible!==false).map(w=>Object.assign({},w,{distanceKm:g8MockDistanceKm(loc,w.location||{}),etaMin:w.etaMin||Math.round(12+g8MockDistanceKm(loc,w.location||{})*5)})).sort((a,b)=>a.distanceKm-b.distanceKm).slice(0,max||3); }
function updateChatThreadDeal(threadId, patch){
  const threads = readLS('g8_chat_threads', []);
  const next = threads.map(t => t.id === threadId ? Object.assign({}, t, patch, { dealUpdatedAt:new Date().toISOString() }) : t);
  writeLS('g8_chat_threads', next);
  return next.find(t => t.id === threadId) || {};
}


// --- Reviews + Disputes workflow helpers ---
function g8MergeRecords(list){
  const seen = new Set();
  return (list || []).filter(x => {
    const id = String((x && x.id) || '');
    if(!id || seen.has(id)) return false;
    seen.add(id); return true;
  });
}
function g8ReadAllDisputes(){
  return g8MergeRecords([...(readLS('g8_dsp', []) || []), ...(readLS('g8_admin_disputes', []) || [])]);
}
function g8ReadAllReviews(){
  return g8MergeRecords([...(readLS('g8_reviews', []) || []), ...(readLS('g8_admin_reviews', []) || [])]);
}
function g8SaveDisputeCase(d){
  const rec = Object.assign({ id:'DSP-'+Date.now()+'-'+Math.random().toString(36).slice(2,5), status:'open', createdAt:new Date().toISOString() }, d || {});
  rec.bkId = rec.bkId || rec.bookingId || rec.chatId || rec.serviceId || rec.id;
  rec.cust = rec.cust || (rec.customerDetails && rec.customerDetails.name) || rec.customer || 'Customer';
  rec.custPh = rec.custPh || (rec.customerDetails && rec.customerDetails.phone) || rec.customerPhone || '';
  rec.prov = rec.prov || (rec.workerDetails && rec.workerDetails.name) || rec.worker || rec.provider || 'Worker/Provider';
  rec.provPh = rec.provPh || (rec.workerDetails && rec.workerDetails.phone) || rec.workerPhone || rec.providerPhone || '';
  rec.service = rec.service || rec.serviceType || rec.typeLabel || 'Service';
  rec.amt = Number(rec.amt || rec.finalPrice || rec.amount || rec.originalPrice || rec.startingOffer || 0);
  rec.priority = rec.priority || (String(rec.reason||'').toLowerCase().includes('unsafe') ? 'high' : 'medium');
  rec.adminOnly = true;
  ['g8_dsp','g8_admin_disputes'].forEach(key => {
    const all = readLS(key, []);
    writeLS(key, [rec, ...all.filter(x => x.id !== rec.id)].slice(0,500));
  });
  try { GSV4.addNotif('admin', 'New dispute opened', (rec.reportedByLabel || rec.cust || 'User') + ' reported ' + (rec.reason || 'a problem'), '⚖️', { disputeId:rec.id, bookingId:rec.bkId, chatId:rec.chatId }); } catch(e) {}
  try { g8Audit('Dispute opened', { disputeId:rec.id, reportedBy:rec.reportedByRole||rec.reportedByLabel||'', against:rec.againstRole||'', service:rec.service, bkId:rec.bkId, stage:rec.stage||'' }); } catch(e) {}
  return g8ReadAllDisputes();
}
function g8SaveReviewRecord(r){
  const rec = Object.assign({ id:'REV-'+Date.now()+'-'+Math.random().toString(36).slice(2,5), status:'approved', label:'Verified Service', createdAt:new Date().toISOString() }, r || {});
  ['g8_reviews','g8_admin_reviews'].forEach(key => {
    const all = readLS(key, []);
    writeLS(key, [rec, ...all.filter(x => x.id !== rec.id && x.bookingId !== rec.bookingId)].slice(0,500));
  });
  try { g8Audit('Customer review submitted', { reviewId:rec.id, bookingId:rec.bookingId, worker:rec.workerName||'', rating:rec.rating, tags:rec.tags||[] }); } catch(e) {}
  return g8ReadAllReviews();
}
function g8ThreadCustomerDetails(thread){
  return {
    name:(thread && (thread.customer || thread.customerName || thread.renter)) || 'Customer',
    phone:(thread && (thread.customerPhone || thread.custPh || thread.renterPhone)) || '',
    email:(thread && (thread.customerEmail || thread.renterEmail)) || '',
    address:(thread && (thread.customerAddress || thread.location || (thread.liveLocation && thread.liveLocation.label) || thread.addr)) || 'Service location not provided',
    accountId:(thread && (thread.customerId || thread.customerPhone || thread.customer)) || 'mock-customer',
    role:'customer'
  };
}
function g8ThreadWorkerDetails(thread){
  const isRoad = thread && thread.type === 'roadside';
  const isInstant = thread && thread.type === 'instant_delivery';
  const isRental = thread && thread.type === 'rental';
  return {
    name:(thread && (thread.workshopName || thread.providerName || thread.worker || thread.owner || thread.workerName)) || (isRental ? 'Rental Owner' : isRoad ? 'Workshop' : isInstant ? 'Provider' : 'Worker'),
    phone:(thread && (thread.workshopPhone || thread.providerPhone || thread.workerPhone || thread.ownerPhone)) || '',
    email:(thread && (thread.workerEmail || thread.ownerEmail || thread.providerEmail)) || '',
    address:(thread && (thread.workshopAddress || thread.providerAddress || thread.workerAddress || thread.ownerAddress || thread.area)) || 'Work area not provided',
    accountId:(thread && (thread.workshopId || thread.providerId || thread.workerId || thread.workerEmail || thread.ownerPhone || thread.workerPhone)) || 'mock-provider',
    verificationStatus:(thread && (thread.verificationStatus || thread.trustBadge)) || (isRoad ? 'Verified Roadside Workshop' : isInstant ? 'Verified Instant Provider' : 'Mock verified'),
    role:isRental ? 'owner' : isRoad ? 'workshop' : isInstant ? 'provider' : 'worker'
  };
}
function g8CreateChatDisputeCase(thread, reporterRole, reason, details, resolution, evidence){
  const finalPrice = Number((thread && thread.finalPrice) || 0);
  const parties = chatDealParties(thread || {});
  const reporterSide = (thread && thread.type === 'roadside' && reporterRole === 'worker') ? 'workshop' : (thread && thread.type === 'instant_delivery' && reporterRole === 'worker') ? 'provider' : (parties.includes(reporterRole) ? reporterRole : (reporterRole === 'owner' ? 'owner' : reporterRole === 'worker' ? 'worker' : 'customer'));
  const againstSide = parties.find(p => p !== reporterSide) || (reporterSide === 'customer' ? 'worker/provider' : 'customer');
  const customerDetails = g8ThreadCustomerDetails(thread || {});
  const workerDetails = g8ThreadWorkerDetails(thread || {});
  const record = {
    id:'DSP-'+Date.now()+'-'+Math.random().toString(36).slice(2,5),
    status:'open',
    stage: finalPrice ? 'deal_dispute' : 'negotiation_dispute',
    disputeType: finalPrice ? 'Deal Dispute' : 'Negotiation Dispute',
    reportedByRole: reporterSide,
    reportedByLabel: reporterSide === 'customer' ? customerDetails.name : workerDetails.name,
    againstRole: againstSide,
    bookingId:(thread && (thread.bookingRef || thread.id)) || '',
    bkId:(thread && (thread.bookingRef || thread.id)) || '',
    chatId:(thread && thread.id) || '',
    requirementId:(thread && thread.requirementId) || '',
    listingId:(thread && thread.listingId) || '',
    roadsideId:(thread && thread.roadsideId) || '',
    instantId:(thread && thread.instantId) || '',
    service:(thread && (thread.service || thread.title || thread.type)) || 'Chat service',
    reason:reason || 'Other',
    custIssue: reporterSide === 'customer' ? (details || reason || 'Customer opened dispute') : '',
    workerReply: reporterSide !== 'customer' ? (details || reason || 'Worker/provider opened dispute') : '',
    details:details || '',
    requestedAction:resolution || 'Admin review',
    evidence:evidence ? '1 file uploaded' : 'No evidence uploaded',
    evidencePhoto:evidence || '',
    customerDetails,
    workerDetails,
    cust:customerDetails.name,
    custPh:customerDetails.phone,
    prov:workerDetails.name,
    provPh:workerDetails.phone,
    amt:Number(finalPrice || (thread && (thread.currentOffer || thread.originalPrice || thread.amount || thread.budget)) || 0),
    finalPrice:finalPrice,
    originalPrice:Number((thread && (thread.originalPrice || thread.amount || thread.budget || thread.currentOffer)) || 0),
    commissionAmount: finalPrice ? chatCommission(finalPrice) : 0,
    chatHistory:readLS('g8_chat_' + ((thread && thread.id) || ''), []),
    priceHistory:(thread && thread.priceHistory) || [],
    createdAt:new Date().toISOString()
  };
  const all = g8SaveDisputeCase(record);
  if(thread && thread.id){
    updateChatThreadDeal(thread.id, { disputeOpen:true, disputeId:record.id, disputeStatus:'open', priceStatus: finalPrice ? (thread.priceStatus || 'locked') : 'paused_dispute', lastMessage:'⚖️ Dispute reported: '+record.reason, lastAt:Date.now() });
    const key = 'g8_chat_' + thread.id;
    const msgs = readLS(key, []);
    writeLS(key, msgs.concat([{ id:Date.now()+2, role:'system', senderRole:'system', type:'dispute_notice', text:'⚖️ Dispute reported. Admin review pending. Price finalization is paused until admin reviews.', time:new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), createdAt:Date.now(), trackedAt:new Date().toISOString(), threadId:thread.id, disputeId:record.id }]));
  }
  return { record, all };
}


// --- GharSewa mock lifecycle/privacy helpers v20 ---
const G8_MAX_ACTIVE_DEAL_CHATS = 5;
function g8NowISO(){ return new Date().toISOString(); }
function g8Audit(action, meta){
  try {
    const logs = readLS('g8_admin_activity_log', []);
    logs.unshift(Object.assign({ id:'LOG-'+Date.now()+'-'+Math.random().toString(36).slice(2,6), action, at:g8NowISO() }, meta||{}));
    writeLS('g8_admin_activity_log', logs.slice(0,800));
  } catch(e){}
}
function g8IsActiveDealThread(t){
  return t && !t.hiddenFromUsers && !t.adminDeleted && !['closed','rejected','cancelled','deleted','history','matched_other','matched_closed'].includes(String(t.status||'open')) && !t.finalPrice;
}
function g8ActiveThreadsForRequirement(reqId){ return readLS('g8_chat_threads', []).filter(t => t.type==='requirement' && t.requirementId===reqId && g8IsActiveDealThread(t)); }
function g8ActiveThreadsForRental(listingId){ return readLS('g8_chat_threads', []).filter(t => t.type==='rental' && t.listingId===listingId && g8IsActiveDealThread(t)); }
function g8CloseOtherDealThreads(thread, reason){
  if(!thread) return;
  const now=g8NowISO();
  const threads = readLS('g8_chat_threads', []);
  const next = threads.map(t => {
    const same = thread.type==='requirement' ? (t.type==='requirement' && t.requirementId===thread.requirementId) : (thread.type==='rental' && t.type==='rental' && t.listingId===thread.listingId);
    if(same && t.id !== thread.id && !['closed','rejected','deleted','history','matched_closed'].includes(String(t.status||''))){
      try { const mk='g8_chat_'+t.id; const msgs=readLS(mk, []); writeLS(mk, msgs.concat([{id:Date.now()+Math.floor(Math.random()*999), role:'system', senderRole:'system', type:'closed_notice', text:'This conversation is closed. '+(reason||'The post was matched with another party.')+' It remains visible as history only.', time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}), createdAt:Date.now(), trackedAt:now, threadId:t.id}])); } catch(e){}
      return Object.assign({}, t, { status:'matched_closed', closedAt:now, closedReason:reason||'matched_with_another_party', readOnly:true, historyOnly:true, hiddenFromFeed:true, lastMessage:'Closed: matched with another party', lastAt:Date.now() });
    }
    return t;
  });
  writeLS('g8_chat_threads', next);
}
function g8FinalizeMatchedDeal(thread, amount){
  if(!thread || !(thread.type==='requirement' || thread.type==='rental' || thread.type==='roadside' || thread.type==='instant_delivery')) return;
  const now=g8NowISO(); const commission=chatCommission(amount||thread.finalPrice||0);
  if(thread.type==='requirement'){
    const reqs=readLS('g8_requirements', []);
    writeLS('g8_requirements', reqs.map(r => r.id===thread.requirementId ? Object.assign({}, r, { status:'matched', matchedAt:now, hiddenFromFeed:true, assignedWorker:thread.worker||'', assignedWorkerPhone:thread.workerPhone||'', matchedChatId:thread.id, finalPrice:Number(amount||0), commissionAmount:commission, lifecycle:'matched' }) : r));
    g8CloseOtherDealThreads(thread, 'Customer finalized with another worker.');
    g8Audit('Requirement matched and removed from public feed', { requirementId:thread.requirementId, threadId:thread.id, finalPrice:Number(amount||0), commissionAmount:commission, worker:thread.worker||'', customer:thread.customer||'' });
  }
  if(thread.type==='roadside'){
    writeLS('g8_roadside_requests', readLS('g8_roadside_requests', []).map(r => r.id===thread.roadsideId ? Object.assign({}, r, { status:'matched', matchedAt:now, matchedChatId:thread.id, finalPrice:Number(amount||0), commissionAmount:commission, workshopId:thread.workshopId||'', workshopName:thread.workshopName||thread.worker||'', lifecycle:'matched' }) : r));
    g8Audit('Roadside assistance price locked', { roadsideId:thread.roadsideId, threadId:thread.id, finalPrice:Number(amount||0), commissionAmount:commission, workshop:thread.workshopName||thread.worker||'', customer:thread.customer||'' });
  }
  if(thread.type==='instant_delivery'){
    writeLS('g8_instant_requests', readLS('g8_instant_requests', []).map(r => r.id===thread.instantId ? Object.assign({}, r, { status:'matched', matchedAt:now, matchedChatId:thread.id, finalPrice:Number(amount||0), commissionAmount:commission, providerId:thread.providerId||'', providerName:thread.providerName||thread.worker||'', lifecycle:'matched' }) : r));
    g8Audit('Instant service price locked', { instantId:thread.instantId, service:thread.service||'', threadId:thread.id, finalPrice:Number(amount||0), commissionAmount:commission, provider:thread.providerName||thread.worker||'', customer:thread.customer||'' });
  }
  if(thread.type==='rental'){
    const listings=readLS('g8_rental_listings', []);
    writeLS('g8_rental_listings', listings.map(l => l.id===thread.listingId ? Object.assign({}, l, { status:'matched', matchedAt:now, hiddenFromFeed:true, matchedChatId:thread.id, matchedTenant:thread.customer||thread.renter||'', finalPrice:Number(amount||0), commissionAmount:commission, lifecycle:'matched' }) : l));
    writeLS('g8_rental_inquiries', readLS('g8_rental_inquiries', []).map(i => i.listingId===thread.listingId ? Object.assign({}, i, { status: i.chatId===thread.id ? 'matched' : 'closed_matched_other' }) : i));
    g8CloseOtherDealThreads(thread, 'Owner finalized with another renter.');
    g8Audit('Rental matched and removed from public feed', { listingId:thread.listingId, threadId:thread.id, finalPrice:Number(amount||0), commissionAmount:commission, owner:thread.owner||'', renter:thread.customer||thread.renter||'' });
  }
}
function g8RejectDealThread(threadId, reason){
  const now=g8NowISO();
  const threads=readLS('g8_chat_threads', []); const t=threads.find(x=>x.id===threadId); if(!t) return;
  writeLS('g8_chat_threads', threads.map(x=>x.id===threadId?Object.assign({},x,{status:'rejected',closedAt:now,closedReason:reason||'rejected_by_customer',readOnly:true,historyOnly:true,lastMessage:'Conversation rejected and moved to history',lastAt:Date.now()}):x));
  try { const key='g8_chat_'+threadId; const msgs=readLS(key, []); writeLS(key, msgs.concat([{id:Date.now(),role:'system',senderRole:'system',type:'rejected_notice',text:'Conversation closed by customer/owner. This is now read-only history. The post remains open for other available slots.',time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),createdAt:Date.now(),trackedAt:now,threadId}])); } catch(e){}
  if(t.type==='requirement'){
    writeLS('g8_requirements', readLS('g8_requirements', []).map(r=> r.id===t.requirementId ? Object.assign({}, r, { offers:(r.offers||[]).map(o=>o.chatId===threadId?Object.assign({},o,{status:'rejected',rejectedAt:now}):o), status: (r.status==='matched'||r.status==='assigned') ? r.status : 'open' }) : r));
  }
  if(t.type==='rental'){
    writeLS('g8_rental_inquiries', readLS('g8_rental_inquiries', []).map(i=> i.chatId===threadId ? Object.assign({}, i, { status:'rejected', rejectedAt:now }) : i));
  }
  g8Audit('Conversation rejected; slot reopened', { threadId, type:t.type, requirementId:t.requirementId||'', listingId:t.listingId||'', reason:reason||'rejected_by_customer' });
}
function g8CanStartRequirementChat(reqId, workerKey){
  const threads=readLS('g8_chat_threads', []);
  const existing=threads.find(t=>t.type==='requirement' && t.requirementId===reqId && (t.workerEmail===workerKey || t.workerPhone===workerKey || t.worker===workerKey));
  if(existing) return { ok:true, existing };
  const active=g8ActiveThreadsForRequirement(reqId);
  return { ok: active.length < G8_MAX_ACTIVE_DEAL_CHATS, activeCount:active.length, max:G8_MAX_ACTIVE_DEAL_CHATS };
}
function g8CanStartRentalChat(listingId, renterKey){
  const threads=readLS('g8_chat_threads', []);
  const existing=threads.find(t=>t.type==='rental' && t.listingId===listingId && (t.customerPhone===renterKey || t.customer===renterKey || t.renter===renterKey));
  if(existing) return { ok:true, existing };
  const active=g8ActiveThreadsForRental(listingId);
  return { ok: active.length < G8_MAX_ACTIVE_DEAL_CHATS, activeCount:active.length, max:G8_MAX_ACTIVE_DEAL_CHATS };
}

function ChatPanel({ bookingId, role, title, onBack }){
  const key = 'g8_chat_' + bookingId;
  const [msgs,setMsgs] = React.useState(() => readLS(key, []));
  const [txt,setTxt] = React.useState('');
  const [offerAmt,setOfferAmt] = React.useState('');
  const [thread,setThread] = React.useState(() => readLS('g8_chat_threads', []).find(t => t.id === bookingId) || {});
  const [showReport,setShowReport] = React.useState(false);
  const [reportReason,setReportReason] = React.useState('');
  const [reportDetails,setReportDetails] = React.useState('');
  const [reportResolution,setReportResolution] = React.useState('Admin review');
  const [reportEvidence,setReportEvidence] = React.useState('');
  const relatedReq = thread.requirementId ? readLS('g8_requirements', []).find(r => r.id === thread.requirementId) : null;
  const isClosedHistory = !!(thread.readOnly || thread.historyOnly || ['closed','deleted','rejected','matched_closed','history','cancelled'].includes(String(thread.status||'').toLowerCase()) || (relatedReq && ['closed','completed','deleted','cancelled'].includes(String(relatedReq.status || '').toLowerCase())));
  const parties = chatDealParties(thread);
  const myDealRole = (thread.type==='roadside' && role==='worker') ? 'workshop' : (thread.type==='instant_delivery' && role==='worker') ? 'provider' : (parties.includes(role) ? role : (role === 'owner' ? 'owner' : role === 'worker' ? 'worker' : 'customer'));
  const otherParty = parties.find(x => x !== myDealRole) || (thread.type === 'rental' ? 'owner' : (thread.type === 'instant_delivery' ? 'provider' : 'worker'));
  const roleLabel = (r) => r === 'owner' ? 'Owner' : r === 'worker' ? 'Worker' : r === 'workshop' ? 'Workshop' : r === 'provider' ? 'Provider' : r === 'admin' ? 'Admin' : r === 'system' ? 'System' : 'Customer';
  const originalPrice = chatOriginalPrice(thread);
  const finalPrice = Number(thread.finalPrice || 0);
  const currentOffer = Number(thread.currentOffer || finalPrice || originalPrice || 0);
  const canAttach = chatCanAttachImage(thread) && !isClosedHistory && !finalPrice;
  const disputeOpen = !!thread.disputeOpen || String(thread.disputeStatus || '').toLowerCase() === 'open';
  const chatReportReasons = role === 'customer' ? ['Worker/provider asked off-platform payment','Worker/provider increased price unfairly','Worker/provider not responding','Worker/provider behaved badly','Worker/provider gave false information','Worker/provider refused final price lock','Unsafe behavior','Other'] : ['Customer abusing/spamming','Customer asking off-platform deal','Fake location/details','Price manipulation','Unsafe job request','Customer not responding','Customer refused final price lock','Other'];
  const markRead = () => {
    const threads = readLS('g8_chat_threads', []);
    const next = threads.map(t => t.id === bookingId ? Object.assign({}, t, { [role + 'ReadAt']: Date.now() }) : t);
    writeLS('g8_chat_threads', next);
    const fresh = next.find(t => t.id === bookingId);
    if(fresh) setThread(fresh);
  };
  React.useEffect(() => {
    markRead();
    const t=setInterval(()=>{ setMsgs(readLS(key, [])); const fresh=readLS('g8_chat_threads', []).find(x=>x.id===bookingId)||{}; setThread(fresh); markRead(); }, 900);
    return () => clearInterval(t);
  }, [key, role, bookingId]);
  const appendMsg = (msg, lastMessage) => {
    const next = [...readLS(key, []), msg];
    writeLS(key, next); setMsgs(next);
    const threads = readLS('g8_chat_threads', []);
    const exists = threads.some(t => t.id === bookingId);
    const meta = { id:bookingId, title:title || 'Chat', status:'open', createdAt:new Date().toISOString() };
    const updated = exists
      ? threads.map(t => t.id === bookingId ? Object.assign({}, t, { lastMessage:lastMessage || msg.text || 'Attachment', lastRole:role, lastAt:Date.now(), [role + 'ReadAt']:Date.now() }) : t)
      : [Object.assign({}, meta, { lastMessage:lastMessage || msg.text || 'Attachment', lastRole:role, lastAt:Date.now(), [role + 'ReadAt']:Date.now() }), ...threads];
    writeLS('g8_chat_threads', updated);
    const fresh = updated.find(t => t.id === bookingId); if(fresh) setThread(fresh);
  };
  const notify = (kind) => {
    if(thread.type === 'rental'){
      GSV4.addNotif('admin', kind || 'Rental chat message', 'Open Admin Chats to review the rental conversation.', '🏠', {bookingId, listingId:thread.listingId});
      GSV4.addNotif('customers', kind || 'New rental chat message', 'Open Chats to view the rental message.', '💬', {bookingId, listingId:thread.listingId});
    } else {
      const target = role === 'worker' || role === 'owner' ? 'customers' : 'workers';
      GSV4.addNotif(target, kind || 'New chat message', 'Open Chats to view the private message.', '💬', {bookingId, requirementId:thread.requirementId, listingId:thread.listingId, roadsideId:thread.roadsideId, instantId:thread.instantId});
      GSV4.addNotif('admin', kind || 'Chat message', 'Open Admin Chats to review the conversation.', '👁️', {bookingId, requirementId:thread.requirementId, listingId:thread.listingId, roadsideId:thread.roadsideId, instantId:thread.instantId});
    }
  };
  const submitChatDispute = () => {
    if(!reportReason){ alert('Please choose a dispute reason.'); return; }
    if(!String(reportDetails || '').trim()){ alert('Please explain the issue for admin.'); return; }
    const result = g8CreateChatDisputeCase(thread, role, reportReason, reportDetails.trim(), reportResolution, reportEvidence);
    const fresh = readLS('g8_chat_threads', []).find(x=>x.id===bookingId) || Object.assign({}, thread, { disputeOpen:true, disputeId:result.record.id });
    setThread(fresh);
    setMsgs(readLS(key, []));
    setShowReport(false); setReportReason(''); setReportDetails(''); setReportResolution('Admin review'); setReportEvidence('');
    alert('Dispute sent to admin. Admin can see full customer and worker/provider details.');
  };
  const send = () => {
    const clean = maskPhoneNumbers(txt.trim());
    if(!clean || isClosedHistory) return;
    const msg = { id:Date.now(), role, text:clean, time:new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), createdAt:Date.now(), senderRole:role, threadId:bookingId, requirementId:thread.requirementId||'', trackedAt:new Date().toISOString() };
    appendMsg(msg, clean); setTxt(''); notify();
  };
  const sendImage = (file) => {
    if(!file || !chatCanAttachImage(thread) || isClosedHistory) return;
    if(!file.type || !file.type.startsWith('image/')) { alert('Please attach an image file.'); return; }
    const reader = new FileReader();
    reader.onload = e => {
      const msg = { id:Date.now(), role, senderRole:role, type:'image', text:'Image attachment', imageData:e.target.result, imageName:file.name, imageType:file.type, time:new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), createdAt:Date.now(), trackedAt:new Date().toISOString(), threadId:bookingId, listingId:thread.listingId||'', roadsideId:thread.roadsideId||'', instantId:thread.instantId||'' };
      appendMsg(msg, '📷 Image attached'); notify(thread.type === 'roadside' ? 'Roadside image attached' : (thread.type === 'instant_delivery' ? 'Instant service image attached' : 'Rental image attached'));
    };
    reader.readAsDataURL(file);
  };
  const addPriceHistory = (baseThread, entry) => {
    const old = (baseThread && Array.isArray(baseThread.priceHistory)) ? baseThread.priceHistory : [];
    return old.concat([Object.assign({ at:new Date().toISOString(), by:myDealRole }, entry)]);
  };
  const proposePrice = () => {
    const amount = Number(String(offerAmt).replace(/[^0-9.]/g,''));
    if(!amount || amount <= 0) { alert('Enter a valid price.'); return; }
    if(isClosedHistory || finalPrice) return;
    if(disputeOpen){ alert('Dispute is open. Price finalization is paused until admin review.'); return; }
    if(!(thread.type === 'rental' || thread.type === 'requirement' || thread.type === 'roadside' || thread.type === 'instant_delivery')) { alert('Price negotiation is available for Rent a Space, Work Posting, Roadside Assistance, and active Instant Service chats.'); return; }
    const proposalId = 'PR-'+Date.now();
    const msg = { id:Date.now(), role, senderRole:role, type:'price_proposal', proposalId, proposedBy:myDealRole, amount, acceptedBy:[], rejectedBy:[], status:'proposed', text:'Price proposal: '+fmt(amount), time:new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), createdAt:Date.now(), trackedAt:new Date().toISOString(), threadId:bookingId };
    appendMsg(msg, '💰 Price proposed: '+fmt(amount));
    const fresh = updateChatThreadDeal(bookingId, { currentOffer:amount, priceStatus:'negotiating', finalPrice:0, commissionAmount:0, lastProposalId:proposalId, originalPrice: originalPrice || amount, priceHistory:addPriceHistory(thread,{ action:'proposed', proposalId, amount }) });
    setThread(fresh); setOfferAmt(''); g8Audit('Price proposed in chat', { threadId:bookingId, type:thread.type||'', requirementId:thread.requirementId||'', listingId:thread.listingId||'', roadsideId:thread.roadsideId||'', instantId:thread.instantId||'', by:myDealRole, amount }); notify('Price proposal');
  };
  const acceptProposal = (m) => {
    if(isClosedHistory || finalPrice || !m || !m.proposalId) return;
    if(disputeOpen){ alert('Dispute is open. Price finalization is paused until admin review.'); return; }
    if(!(thread.type === 'rental' || thread.type === 'requirement' || thread.type === 'roadside' || thread.type === 'instant_delivery')) return;
    const proposedBy = m.proposedBy || (thread.type==='roadside' && (m.senderRole === 'worker' || m.role === 'worker') ? 'workshop' : (thread.type==='instant_delivery' && (m.senderRole === 'worker' || m.role === 'worker') ? 'provider' : (m.role || (m.senderRole === 'owner' ? 'owner' : m.senderRole === 'worker' ? (thread.type==='instant_delivery'?'provider':'worker') : 'customer'))));
    const otherSide = parties.find(p => p !== proposedBy) || otherParty;
    const existingAccepted = Array.isArray(m.acceptedBy) ? m.acceptedBy : [];
    const otherHasAccepted = existingAccepted.includes(otherSide);
    const isProposer = myDealRole === proposedBy;
    if(existingAccepted.includes(myDealRole)) return;
    if(isProposer && !otherHasAccepted){
      alert('Waiting for the other party to accept first. After they accept, you can confirm and lock the final price.');
      return;
    }
    const accepted = Array.from(new Set([...existingAccepted, myDealRole]));
    const allAccepted = parties.every(p => accepted.includes(p));
    const nextStatus = allAccepted ? 'locked' : (isProposer ? 'proposer_confirmed' : 'awaiting_proposer_confirm');
    const nextMsgs = readLS(key, []).map(x => x.proposalId === m.proposalId ? Object.assign({}, x, { proposedBy, acceptedBy:accepted, status:nextStatus }) : x);
    const sysText = allAccepted
      ? '✅ Final price locked by both parties: '+fmt(m.amount)
      : '✅ '+roleLabel(myDealRole)+' accepted '+fmt(m.amount)+'. Waiting for '+roleLabel(proposedBy).toLowerCase()+' final confirmation.';
    const sys = { id:Date.now()+1, role:'system', senderRole:'system', type:allAccepted?'price_locked':'price_accept', amount:m.amount, proposalId:m.proposalId, text:sysText, time:new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), createdAt:Date.now()+1, trackedAt:new Date().toISOString(), threadId:bookingId };
    nextMsgs.push(sys); writeLS(key, nextMsgs); setMsgs(nextMsgs);
    const hist = addPriceHistory(thread,{ action:allAccepted?'locked':'accepted', proposalId:m.proposalId, amount:m.amount, acceptedBy:accepted.slice(), status:nextStatus });
    const patch = allAccepted
      ? { currentOffer:m.amount, finalPrice:m.amount, commissionAmount:chatCommission(m.amount), priceStatus:'locked', priceLockedAt:new Date().toISOString(), lockedProposalId:m.proposalId, originalPrice: originalPrice || m.amount, lastMessage:'✅ Final price locked: '+fmt(m.amount), lastAt:Date.now(), priceHistory:hist }
      : { currentOffer:m.amount, priceStatus:'awaiting_proposer_confirm', originalPrice: originalPrice || m.amount, lastMessage:'✅ Price accepted, waiting final confirmation', lastAt:Date.now(), priceHistory:hist };
    const fresh = updateChatThreadDeal(bookingId, patch); setThread(fresh); notify(allAccepted?'Final price locked':'Price accepted');
    if(allAccepted){
      g8Audit('Final price locked by both parties', { threadId:bookingId, type:thread.type||'', requirementId:thread.requirementId||'', listingId:thread.listingId||'', roadsideId:thread.roadsideId||'', instantId:thread.instantId||'', amount:m.amount, commissionAmount:chatCommission(m.amount) });
      try { g8FinalizeMatchedDeal(Object.assign({}, fresh, { id:bookingId }), m.amount); } catch(e) { console.warn('mock lifecycle finalize failed', e); }
    }
  };
  const closeThread = () => {
    const ok = window.confirm('Close this chat? Messages will remain visible in testing history.');
    if(!ok) return;
    const threads = readLS('g8_chat_threads', []).map(t => t.id === bookingId ? Object.assign({}, t, { status:'closed', closedAt:new Date().toISOString() }) : t);
    writeLS('g8_chat_threads', threads);
    onBack && onBack();
  };
  const wrap={background:'#fff',border:'1px solid #E5E7EB',borderRadius:16,padding:12,margin:12};
  const dealBg = finalPrice ? '#ECFDF5' : '#FFFBEB';
  const dealColor = finalPrice ? '#047857' : '#92400E';
  const roadsideLoc = thread.type === 'roadside' ? (thread.liveLocation || thread.customerLocation || null) : null;
  const renderMessage = (m) => {
    const own = m.role===role;
    if(m.type === 'location_card'){
      const loc = m.location || roadsideLoc || thread.liveLocation || {};
      const near = thread.nearest || [];
      return React.createElement('div',{key:m.id,style:{textAlign:'center',margin:'10px 0'}},
        React.createElement('div',{style:{display:'inline-block',maxWidth:'92%',textAlign:'left',background:'#EFF6FF',border:'1px solid #93C5FD',borderRadius:14,padding:10,color:'#1E3A8A'}},
          React.createElement('div',{style:{fontSize:12,fontWeight:900,marginBottom:5}},'📍 Live Location Shared'),
          React.createElement('div',{style:{fontSize:11,lineHeight:1.5}},m.text || 'Customer shared roadside location.'),
          React.createElement('div',{style:{fontSize:11,lineHeight:1.5,marginTop:4}},'Location: '+((loc&&loc.label)||thread.location||'Mock GPS location')),
          near.length>0 && React.createElement('div',{style:{fontSize:10,color:'#1D4ED8',marginTop:6}},'Nearest checked: '+near.map(w=>(w.shopName||'Workshop')+' · '+(w.distanceKm||'~')+' km').join(' | ')),
          React.createElement('div',{style:{fontSize:9,opacity:.7,marginTop:6}},'Visible only to customer, assigned workshop, and admin audit.')
        ));
    }
    if(m.type === 'price_proposal'){
      const accepted = m.acceptedBy || [];
      const proposedBy = m.proposedBy || (thread.type==='roadside' && (m.senderRole === 'worker' || m.role === 'worker') ? 'workshop' : (thread.type==='instant_delivery' && (m.senderRole === 'worker' || m.role === 'worker') ? 'provider' : (m.role || (m.senderRole === 'owner' ? 'owner' : m.senderRole === 'worker' ? (thread.type==='instant_delivery'?'provider':'worker') : 'customer'))));
      const otherSide = parties.find(p => p !== proposedBy) || otherParty;
      const otherHasAccepted = accepted.includes(otherSide);
      const isProposer = myDealRole === proposedBy;
      const status = m.status || (accepted.length ? 'awaiting_proposer_confirm' : 'proposed');
      const canAccept = !finalPrice && !isClosedHistory && parties.includes(myDealRole) && !accepted.includes(myDealRole) && (!isProposer || otherHasAccepted);
      const waitingText = finalPrice ? 'Locked' : (status==='locked' ? 'Locked' : (otherHasAccepted && !accepted.includes(proposedBy) ? 'Waiting proposer final confirm' : 'Waiting for other party'));
      return React.createElement('div',{key:m.id,style:{display:'flex',justifyContent:own?'flex-end':'flex-start',margin:'8px 0'}},
        React.createElement('div',{style:{maxWidth:'86%',background:'#FFF7ED',border:'1px solid #FDBA74',borderRadius:14,padding:10,color:'#111827'}},
          React.createElement('div',{style:{fontSize:11,fontWeight:900,color:'#C2410C',marginBottom:5}},'💰 Recorded Price Proposal'),
          React.createElement('div',{style:{fontSize:20,fontWeight:900,color:'#111827'}},fmt(m.amount)),
          React.createElement('div',{style:{fontSize:10,color:'#6B7280',marginTop:4}},'Proposed by: '+roleLabel(proposedBy)),
          React.createElement('div',{style:{fontSize:10,color:'#6B7280',marginTop:2}},'Accepted by: '+(accepted.join(', ')||'none')+' · '+waitingText),
          canAccept && React.createElement('button',{style:{marginTop:8,border:'none',background:'#16A34A',color:'#fff',borderRadius:10,padding:'8px 12px',fontWeight:900,cursor:'pointer'},onClick:()=>acceptProposal(m)},isProposer?'Confirm & Lock':'Accept Price'),
          !canAccept && !finalPrice && !isClosedHistory && isProposer && !otherHasAccepted && React.createElement('div',{style:{fontSize:10,color:'#92400E',fontWeight:800,marginTop:8}},'Waiting for the other party to accept first.'),
          !finalPrice && !isClosedHistory && React.createElement('button',{style:{marginTop:8,marginLeft:6,border:'1px solid #FDBA74',background:'#fff',color:'#C2410C',borderRadius:10,padding:'8px 12px',fontWeight:900,cursor:'pointer'},onClick:()=>setOfferAmt(String(m.amount))},'Counter'),
          React.createElement('div',{style:{fontSize:9,opacity:.7,marginTop:6}},roleLabel(m.proposedBy || m.role || m.senderRole)+' · '+m.time)
        ));
    }
    if(m.type === 'price_locked' || m.type === 'price_accept'){
      return React.createElement('div',{key:m.id,style:{textAlign:'center',margin:'10px 0'}},React.createElement('span',{style:{display:'inline-block',background:m.type==='price_locked'?'#DCFCE7':'#E0F2FE',color:m.type==='price_locked'?'#166534':'#075985',borderRadius:12,padding:'7px 12px',fontSize:12,fontWeight:900}},m.text));
    }
    if(m.type === 'image'){
      return React.createElement('div',{key:m.id,style:{display:'flex',justifyContent:own?'flex-end':'flex-start',margin:'7px 0'}},
        React.createElement('div',{style:{maxWidth:'78%',background:own?'#A52A24':'#FFFFFF',color:own?'#FFFFFF':'#111827',border:'1px solid #E5E7EB',borderRadius:14,padding:8}},
          React.createElement('img',{src:m.imageData,alt:m.imageName||'attachment',style:{maxWidth:'100%',borderRadius:10,display:'block',marginBottom:6}}),
          React.createElement('div',{style:{fontSize:10,opacity:.8}},'📷 '+(m.imageName||(thread.type==='roadside'?'Roadside image':'Rental image'))),
          React.createElement('div',{style:{fontSize:9,opacity:.7,marginTop:4}},(m.role==='owner'?'Owner':m.role==='worker'?'Workshop':'Customer')+' · '+m.time)));
    }
    return React.createElement('div',{key:m.id,style:{display:'flex',justifyContent:own?'flex-end':'flex-start',margin:'7px 0'}},
      React.createElement('div',{style:{maxWidth:'78%',background:own?'#A52A24':'#FFFFFF',color:own?'#FFFFFF':'#111827',border:'1px solid #E5E7EB',borderRadius:14,padding:'8px 10px'}},
        React.createElement('div',{style:{fontSize:12,lineHeight:1.35,whiteSpace:'pre-wrap'}},m.text),
        React.createElement('div',{style:{fontSize:9,opacity:.7,marginTop:4}},(m.role==='worker'?'Worker':m.role==='owner'?'Owner':m.role==='admin'?'Admin':m.role==='system'?'System':'Customer')+' · '+(m.time||''))));
  };
  return React.createElement('div',{style:{padding:'12px 14px 0'}},
    React.createElement('button',{style:{border:'none',background:'none',fontWeight:900,marginBottom:10,cursor:'pointer'},onClick:onBack},'← Back'),
    React.createElement('div',{style:wrap},
      React.createElement('div',{style:{display:'flex',justifyContent:'space-between',gap:8,alignItems:'flex-start'}},
        React.createElement('div',null,
          React.createElement('div',{style:{fontSize:18,fontWeight:900,marginBottom:4}},'💬 '+(title || thread.title || 'Requirement Chat')),
          React.createElement('div',{style:{fontSize:11,color:'#6B7280',marginBottom:8}},(thread.type==='rental' ? 'Rental '+(thread.listingId||'')+' · ' : thread.type==='roadside' ? 'Roadside '+(thread.roadsideId||'')+' · ' : thread.type==='instant_delivery' ? 'Instant '+(thread.instantId||'')+' · ' : (thread.requirementId?'Requirement '+thread.requirementId+' · ':''))+'Status: '+(thread.status || 'open'))
        ),
        React.createElement('div',{style:{display:'flex',gap:6,flexWrap:'wrap',justifyContent:'flex-end'}},
          !isClosedHistory && React.createElement('button',{style:{border:'1px solid #FDBA74',background:'#FFF7ED',color:'#C2410C',borderRadius:10,padding:'7px 10px',fontWeight:900,cursor:'pointer'},onClick:()=>setShowReport(v=>!v)},'Report Problem'),
          React.createElement('button',{style:{border:'1px solid #FCA5A5',background:'#FEF2F2',color:'#B91C1C',borderRadius:10,padding:'7px 10px',fontWeight:900,cursor:'pointer'},onClick:closeThread},'Close')
        )
      ),
      (thread.type==='roadside' || thread.type==='instant_delivery') && React.createElement('div',{style:{background:'#EFF6FF',border:'1px solid #BFDBFE',borderRadius:14,padding:10,marginBottom:10}},
        React.createElement('div',{style:{fontSize:12,fontWeight:900,color:'#1D4ED8',marginBottom:6}},thread.type==='roadside'?'📍 Live Location Shared':'📍 Delivery Location Shared'),
        React.createElement('div',{style:{fontSize:11,color:'#374151',lineHeight:1.5}},'Customer location: '+((roadsideLoc&&roadsideLoc.label)||thread.location||'Mock delivery location')),
        React.createElement('div',{style:{fontSize:11,color:'#374151',lineHeight:1.5}},(thread.type==='roadside'?'Nearest workshop: ':'Selected provider: ')+(thread.workshopName||thread.providerName||thread.worker||'Verified provider')+(thread.distanceKm?' · '+thread.distanceKm+' km':'')+(thread.etaMin?' · ETA '+thread.etaMin+' min':'')),
        React.createElement('div',{style:{fontSize:10,color:'#6B7280',marginTop:5}},'Mock mode: real app will use GPS + backend matching.')),
      thread.type==='instant_delivery' && React.createElement('div',{style:{background:'#F8FAFC',border:'1px solid #CBD5E1',borderRadius:14,padding:10,marginBottom:10}},
        React.createElement('div',{style:{fontSize:12,fontWeight:900,color:'#334155',marginBottom:6}},'📦 Request Details Attached'),
        React.createElement('div',{style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,fontSize:11,color:'#374151'}},
          React.createElement('div',null,React.createElement('b',null,'Service: '),thread.service||'Instant Service'),
          React.createElement('div',null,React.createElement('b',null,'Provider: '),thread.providerName||thread.worker||'Selected provider'),
          React.createElement('div',null,React.createElement('b',null,'Item: '),thread.item||'Not specified'),
          React.createElement('div',null,React.createElement('b',null,'Quantity: '),thread.qty||'Not specified'),
          React.createElement('div',null,React.createElement('b',null,'Time: '),thread.deliveryTime||'ASAP'),
          String(thread.service||'').toLowerCase().includes('gas') ? React.createElement('div',null,React.createElement('b',null,'Exchange: '),(thread.exchange==='yes'?'Yes':'No')) : React.createElement('div',null,React.createElement('b',null,'Photos: '),String((thread.photos||[]).length||0)+' attached')
        ),
        thread.note && React.createElement('div',{style:{fontSize:11,color:'#475569',marginTop:8,lineHeight:1.5}},React.createElement('b',null,'Note: '),thread.note),
        React.createElement('div',{style:{fontSize:9,color:'#64748B',marginTop:8}},'Visible only to customer, selected provider, and admin audit.')
      ),
      React.createElement('div',{style:{background:dealBg,border:'1px solid '+(finalPrice?'#86EFAC':'#FCD34D'),borderRadius:14,padding:10,marginBottom:10}},
        React.createElement('div',{style:{fontSize:12,fontWeight:900,color:dealColor,marginBottom:6}},thread.type==='rental'?'🏠 Rental Deal Price':(thread.type==='roadside'?'🚗 Roadside Repair Deal Price':(thread.type==='instant_delivery'?'⚡ Instant Service Deal Price':'🛠 Work Deal Price'))),
        React.createElement('div',{style:{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6,textAlign:'center'}},
          React.createElement('div',null,React.createElement('div',{style:{fontSize:9,color:'#6B7280'}},thread.type==='rental'?'Original Rent':(thread.type==='roadside'?'Initial Estimate':(thread.type==='instant_delivery'?'Starting Offer':'Original Budget'))),React.createElement('div',{style:{fontSize:12,fontWeight:900}},fmt(originalPrice))),
          React.createElement('div',null,React.createElement('div',{style:{fontSize:9,color:'#6B7280'}},finalPrice?'Final Price':'Current Offer'),React.createElement('div',{style:{fontSize:12,fontWeight:900,color:dealColor}},fmt(finalPrice||currentOffer))),
          React.createElement('div',null,React.createElement('div',{style:{fontSize:9,color:'#6B7280'}},'Commission 10%'),React.createElement('div',{style:{fontSize:12,fontWeight:900}},fmt(chatCommission(finalPrice||currentOffer))))),
        React.createElement('div',{style:{fontSize:10,color:'#6B7280',marginTop:6,textAlign:'center'}},finalPrice?'✅ Final price locked by both parties. Admin keeps this record.':(thread.priceStatus==='awaiting_proposer_confirm'?'One party accepted. Waiting for proposer final confirmation.':'Both parties must press Accept before final price locks.'))
      ),
      React.createElement('div',{style:{fontSize:11,color:'#6B7280',marginBottom:10}},'Phone numbers are hidden as **********. Price proposals are recorded for admin audit.'),
      disputeOpen && React.createElement('div',{style:{background:'#FEF3C7',border:'1px solid #F59E0B',borderRadius:14,padding:10,marginBottom:10,color:'#92400E',fontSize:11,fontWeight:800,lineHeight:1.45}},'⚖️ Dispute open. Admin review pending. Chat is preserved and price finalization is paused.'),
      showReport && React.createElement('div',{style:{background:'#FFF7ED',border:'1px solid #FDBA74',borderRadius:14,padding:10,marginBottom:10}},
        React.createElement('div',{style:{fontSize:13,fontWeight:900,color:'#9A3412',marginBottom:8}},'Report Problem to Admin'),
        React.createElement('div',{style:{display:'flex',gap:6,flexWrap:'wrap',marginBottom:8}},chatReportReasons.map(r=>React.createElement('button',{key:r,style:{border:'1px solid '+(reportReason===r?'#EA580C':'#FED7AA'),background:reportReason===r?'#EA580C':'#FFFFFF7A',color:reportReason===r?'#fff':'#9A3412',borderRadius:999,padding:'6px 9px',fontSize:10,fontWeight:900,cursor:'pointer'},onClick:()=>setReportReason(r)},r))),
        React.createElement('textarea',{style:{width:'100%',border:'1px solid #FED7AA',borderRadius:12,padding:'9px 10px',fontFamily:'inherit',minHeight:70,boxSizing:'border-box',marginBottom:8},placeholder:'Explain what happened. Admin will receive the full chat, price history, customer details and worker/provider details.',value:reportDetails,onChange:e=>setReportDetails(e.target.value)}),
        React.createElement('select',{style:{width:'100%',border:'1px solid #FED7AA',borderRadius:12,padding:'9px 10px',fontFamily:'inherit',marginBottom:8},value:reportResolution,onChange:e=>setReportResolution(e.target.value)},['Admin review','Warn the other party','Lock this chat','Allow negotiation to continue','Cancel deal','Other action'].map(x=>React.createElement('option',{key:x,value:x},x))),
        React.createElement('div',{style:{display:'flex',gap:8,alignItems:'center',marginBottom:8}},
          React.createElement('label',{style:{border:'1px solid #FDBA74',background:'#FFFBEB',color:'#9A3412',borderRadius:10,padding:'8px 10px',fontWeight:900,cursor:'pointer',fontSize:11}},'Upload proof',React.createElement('input',{type:'file',accept:'image/*',style:{display:'none'},onChange:e=>{ const f=e.target.files&&e.target.files[0]; if(!f) return; const reader=new FileReader(); reader.onload=ev=>setReportEvidence(ev.target.result); reader.readAsDataURL(f); e.target.value=''; }})),
          React.createElement('span',{style:{fontSize:10,color:'#9A3412'}},reportEvidence?'1 image attached':'Optional evidence')),
        reportEvidence && React.createElement('img',{src:reportEvidence,style:{width:'100%',maxHeight:140,objectFit:'cover',borderRadius:12,marginBottom:8}}),
        React.createElement('div',{style:{display:'flex',gap:8}},React.createElement('button',{style:{flex:1,border:'1px solid #FDBA74',background:'#fff',color:'#9A3412',borderRadius:10,padding:'9px',fontWeight:900},onClick:()=>setShowReport(false)},'Cancel'),React.createElement('button',{style:{flex:1,border:'none',background:'#EA580C',color:'#fff',borderRadius:10,padding:'9px',fontWeight:900},onClick:submitChatDispute},'Submit Dispute'))
      ),
      React.createElement('div',{style:{height:300,overflowY:'auto',background:'#F9FAFB',borderRadius:14,padding:10,marginBottom:10}},
        msgs.length===0 ? React.createElement('div',{style:{textAlign:'center',color:'#6B7280',paddingTop:110}},'No messages yet.') : msgs.map(renderMessage)
      ),
      isClosedHistory
        ? React.createElement('div',{style:{background:'#FEF2F2',color:'#991B1B',padding:10,borderRadius:12,fontWeight:800,textAlign:'center'}},'This chat is now read-only history because the requirement/listing is closed.')
        : React.createElement('div',null,
            !finalPrice && (thread.type==='rental' || thread.type==='requirement' || thread.type==='roadside' || thread.type==='instant_delivery') && React.createElement('div',{style:{display:'flex',gap:8,marginBottom:8}},
              React.createElement('input',{style:{flex:1,border:'1px solid #FCD34D',borderRadius:12,padding:'10px 12px',fontFamily:'inherit'},placeholder:'Propose final price (NPR)',value:offerAmt,onChange:e=>setOfferAmt(e.target.value),inputMode:'numeric'}),
              React.createElement('button',{style:{border:'none',borderRadius:12,padding:'0 12px',background:'#F97316',color:'#fff',fontWeight:900},onClick:proposePrice},'Propose')),
            React.createElement('div',{style:{display:'flex',gap:8}},
              canAttach && React.createElement('label',{style:{border:'1px solid #BFDBFE',background:'#EFF6FF',color:'#1D4ED8',borderRadius:12,padding:'11px 12px',fontWeight:900,cursor:'pointer'}},'📷',React.createElement('input',{type:'file',accept:'image/*',style:{display:'none'},onChange:e=>{ if(e.target.files&&e.target.files[0]) sendImage(e.target.files[0]); e.target.value=''; }})),
              React.createElement('input',{style:{flex:1,border:'1px solid #E5E7EB',borderRadius:12,padding:'11px 12px',fontFamily:'inherit'},placeholder:'Type message...',value:txt,onChange:e=>setTxt(e.target.value),onKeyDown:e=>{if(e.key==='Enter')send();}}),
              React.createElement('button',{style:{border:'none',borderRadius:12,padding:'0 16px',background:'#A52A24',color:'#fff',fontWeight:900},onClick:send},'Send')
            )
          )
    )
  );
}

function getChatThreadsForRole(role, user, worker){
  let threads = readLS('g8_chat_threads', []);
  try {
    const orphanThreads = Object.keys(localStorage).filter(k => k.startsWith('g8_chat_REQCHAT-')).map(k => ({ id:k.replace('g8_chat_',''), title:'Requirement Chat', status:'open', createdAt:new Date().toISOString() }));
    orphanThreads.forEach(o => { if(!threads.some(t => t.id === o.id)) threads.push(o); });
  } catch(e) {}
  const phone = String((user && user.phone) || (worker && worker.phone) || '').toLowerCase();
  const email = String((user && user.email) || (worker && worker.email) || '').toLowerCase();
  const name = String((user && user.name) || (worker && worker.name) || '').toLowerCase();
  return threads.filter(t => {
    if(t && (t.hiddenFromUsers || t.adminDeleted)) return false;
    if(role === 'customer'){
      const c = String(t.customerPhone || t.customer || '').toLowerCase();
      const owner = String(t.ownerPhone || t.workerPhone || t.owner || t.worker || '').toLowerCase();
      if(t.type === 'rental') return !phone || c.includes(phone) || owner.includes(phone) || c.includes(name) || owner.includes(name);
      // Local testing: show requirement chat threads reliably even if older posts did not store customer phone.
      return t.requirementId || !phone || c.includes(phone) || c.includes(name) || t.customer === 'Customer';
    }
    if(role === 'worker'){
      const w = String(t.workerPhone || t.workerEmail || t.worker || t.workshopPhone || t.workshopName || '').toLowerCase();
      return !phone || w.includes(phone) || w.includes(email) || w.includes(name);
    }
    return true;
  });
}
function unreadForThread(t, role){
  const msgs = readLS('g8_chat_' + t.id, []);
  const readAt = Number(t[role + 'ReadAt'] || 0);
  return msgs.filter(m => m.role !== role && Number(m.createdAt || m.id || 0) > readAt).length;
}
function chatUserSide(t, user){
  const phone = String((user && user.phone) || '').toLowerCase();
  const name = String((user && user.name) || '').toLowerCase();
  if(t && t.type === 'rental'){
    const owner = String(t.ownerPhone || t.workerPhone || t.owner || t.worker || '').toLowerCase();
    if((phone && owner.includes(phone)) || (name && owner.includes(name))) return 'owner';
  }
  return 'customer';
}
function chatCounterpartName(t, role, user){
  if(t && t.type === 'rental'){
    const side = role === 'owner' ? 'owner' : chatUserSide(t, user);
    return side === 'owner' ? (t.customer || t.renter || 'Interested renter') : (t.owner || t.worker || 'Owner');
  }
  if(t && t.type === 'roadside') return role === 'worker' ? (t.customer || 'Customer') : (t.workshopName || t.worker || 'Workshop');
  if(t && t.type === 'instant_delivery') return role === 'worker' || role === 'provider' ? (t.customer || 'Customer') : (t.providerName || t.worker || 'Provider');
  return role === 'worker' ? (t.customer || 'Customer') : (t.worker || 'Worker');
}
function upsertChatThread(meta){
  const threads = readLS('g8_chat_threads', []);
  const exists = threads.some(t => t.id === meta.id);
  const next = exists ? threads.map(t => t.id === meta.id ? Object.assign({}, t, meta) : t) : [meta, ...threads];
  writeLS('g8_chat_threads', next);
  return meta;
}
function ChatInbox({ role, user, worker, onOpen, title }){
  const [threads,setThreads] = React.useState(() => getChatThreadsForRole(role, user, worker));
  React.useEffect(() => { const timer=setInterval(()=>setThreads(getChatThreadsForRole(role, user, worker)), 900); return ()=>clearInterval(timer); }, [role, user && user.phone, user && user.name, worker && worker.phone, worker && worker.name]);
  const card={background:'#fff',border:'1px solid #E5E7EB',borderRadius:16,padding:14,marginBottom:12};
  return React.createElement('div',{style:{padding:'18px 14px 0'}},
    React.createElement('h2',{style:{margin:'0 0 6px',fontSize:22,color:'#20110D'}},title || 'Chats'),
    React.createElement('div',{style:{fontSize:13,color:'#6B7280',marginBottom:12}},'All work, rental, and booking conversations appear here during testing.'),
    threads.length===0
      ? React.createElement('div',{style:Object.assign({},card,{textAlign:'center',color:'#6B7280',padding:30})},'No active chats yet.')
      : threads.map(t => {
          const unread = unreadForThread(t, role);
          const label = chatCounterpartName(t, role, user);
          return React.createElement('div',{key:t.id,style:card,onClick:()=>onOpen(t),},
            React.createElement('div',{style:{display:'flex',justifyContent:'space-between',gap:8}},
              React.createElement('div',{style:{fontSize:15,fontWeight:900,color:'#111827'}},'💬 '+label),
              unread>0 && React.createElement('span',{style:{background:'#B91C1C',color:'#fff',borderRadius:20,padding:'2px 8px',fontSize:11,fontWeight:900}},unread+' new')
            ),
            React.createElement('div',{style:{fontSize:12,color:'#6B7280',marginTop:4}},(t.type==='rental'?'🏠 Rental':t.type==='roadside'?'🚗 Roadside':t.type==='instant_delivery'?'⚡ Instant':t.type==='booking'?'📋 Booking':'📢 Requirement')+' · '+(t.title || t.instantId || t.roadsideId || t.requirementId || t.id)),
            (t.type==='rental' || t.type==='requirement' || t.type==='roadside' || t.type==='instant_delivery') && React.createElement('div',{style:{display:'flex',gap:6,marginTop:6,flexWrap:'wrap'}},
              React.createElement('span',{style:{fontSize:10,fontWeight:900,background:'#FEF3C7',color:'#92400E',borderRadius:8,padding:'3px 7px'}},'Original '+fmt(Number(t.originalPrice||t.budget||0))),
              React.createElement('span',{style:{fontSize:10,fontWeight:900,background:t.finalPrice?'#DCFCE7':'#E0F2FE',color:t.finalPrice?'#166534':'#075985',borderRadius:8,padding:'3px 7px'}},(t.finalPrice?'Final ':'Offer ')+fmt(Number(t.finalPrice||t.currentOffer||t.originalPrice||0))),
              React.createElement('span',{style:{fontSize:10,fontWeight:900,background:'#F3E8FF',color:'#6B21A8',borderRadius:8,padding:'3px 7px'}},'10% '+fmt(chatCommission(Number(t.finalPrice||t.currentOffer||t.originalPrice||0))))),
            React.createElement('div',{style:{fontSize:12,color:'#374151',marginTop:6,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}},t.lastMessage || 'Open chat'),
            React.createElement('div',{style:{fontSize:10,color:'#6B7280',marginTop:6}},'Status: '+(t.finalPrice?'price locked · ':'')+(t.status || 'open'))
          );
        })
  );
}


(function(){
  try {
    const notes = JSON.parse(localStorage.getItem('g8_notifications') || '[]');
    const cleaned = notes.map(n => {
      if (n && n.title === 'New chat message') return Object.assign({}, n, { body: 'Open Chats to view the private message.' });
      if (n && n.title === 'Worker interested') return Object.assign({}, n, { body: 'A worker responded to your requirement. Open Chats to view.' });
      return n;
    });
    localStorage.setItem('g8_notifications', JSON.stringify(cleaned));
  } catch(e) {}
})();


function adminChatThreads(){
  try {
    const threads = readLS("g8_chat_threads", []);
    const orphanThreads = Object.keys(localStorage).filter(k => k.startsWith("g8_chat_REQCHAT-")).map(k => ({ id:k.replace("g8_chat_",""), title:"Requirement Chat", status:"open" }));
    orphanThreads.forEach(o => { if(!threads.some(t => t.id === o.id)) threads.push(o); });
    return threads;
  } catch(e) { return []; }
}
function adminChatMessages(threadId){
  try { return readLS("g8_chat_" + threadId, []); } catch(e) { return []; }
}
function adminCloseChatThread(threadId){
  const threads = adminChatThreads().map(t => t.id === threadId ? Object.assign({}, t, { status:"closed", closedReason:"closed_by_admin", closedAt:new Date().toISOString() }) : t);
  writeLS("g8_chat_threads", threads);
}
function adminDeleteChatThread(threadId){
  const ok = window.confirm("Hide this chat from customer/worker portals but keep it in admin records?");
  if(!ok) return false;
  const now = new Date().toISOString();
  writeLS("g8_chat_threads", adminChatThreads().map(t => t.id === threadId ? Object.assign({}, t, {
    status:"deleted",
    hiddenFromUsers:true,
    adminDeleted:true,
    deletedBy:"admin",
    deletedAt:now,
    closedAt:now,
    closedReason:"deleted_by_admin_kept_for_record"
  }) : t));
  const msgs = readLS("g8_chat_" + threadId, []);
  if(msgs && msgs.length){
    writeLS("g8_chat_" + threadId, msgs.concat([{
      id:Date.now(), role:"admin", senderRole:"admin", text:"Chat hidden from user portals by admin. Record kept for audit.",
      time:new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}), createdAt:Date.now(), trackedAt:now, threadId
    }]));
  }
  try { GSV4.addNotif("all","Chat removed","Admin removed a chat from user portals. Record kept in admin.","🗑️",{bookingId:threadId}); } catch(e) {}
  return true;
}
function adminCopyChatAudit(threadId){
  const t = adminChatThreads().find(x => x.id === threadId) || {};
  const msgs = adminChatMessages(threadId);
  const lineFor = (m,i) => {
    let detail = m.text || "";
    if(m.type === "image") detail = "[IMAGE] " + (m.imageName || "Rental image attached");
    if(m.type === "price_proposal") detail = "[PRICE PROPOSAL] " + fmt(Number(m.amount||0)) + " proposedBy=" + (m.proposedBy || m.role || "") + " acceptedBy=" + ((m.acceptedBy||[]).join(",")||"none") + " status=" + (m.status || "proposed");
    if(m.type === "price_locked") detail = "[FINAL PRICE LOCKED] " + fmt(Number(m.amount||0));
    return (i+1)+". ["+(m.trackedAt||m.time||"")+"] "+(m.senderRole||m.role||"user")+" / ID "+(m.id||"")+": "+detail;
  };
  const text = "GharSewa Chat Audit\nThread: " + threadId + "\nType: " + (t.type || "") + "\nRequirement: " + (t.requirementId || "") + "\nListing: " + (t.listingId || "") + "\nCustomer: " + (t.customer || "") + "\nWorker/Owner: " + (t.worker || t.owner || "") + "\nOriginal Price: " + fmt(Number(t.originalPrice||t.budget||0)) + "\nFinal Price: " + fmt(Number(t.finalPrice||0)) + "\nCommission 10%: " + fmt(Number(t.commissionAmount||chatCommission(t.finalPrice||0))) + "\nStatus: " + (t.status || "open") + "\n\n" + msgs.map(lineFor).join("\n");
  if(navigator.clipboard){ navigator.clipboard.writeText(text); }
  alert("Chat audit copied to clipboard if browser allowed it.");
}

function adminSoftDeleteRentalListing(listingId){
  const ok = window.confirm("Hide this rental listing from customer portal but keep full record in admin?");
  if(!ok) return false;
  const now = new Date().toISOString();
  const listings = readLS("g8_rental_listings", []);
  writeLS("g8_rental_listings", listings.map(l => l.id === listingId ? Object.assign({}, l, {
    status:"deleted", hiddenFromUsers:true, adminDeleted:true, deletedBy:"admin", deletedAt:now, adminUpdatedAt:now
  }) : l));
  writeLS("g8_chat_threads", readLS("g8_chat_threads", []).map(t => t.listingId === listingId ? Object.assign({}, t, {
    status:"deleted", hiddenFromUsers:true, adminDeleted:true, deletedBy:"admin", deletedAt:now, closedAt:now, closedReason:"rental_deleted_by_admin_kept_for_record"
  }) : t));
  try { GSV4.addNotif("customers","Rental listing removed","Admin removed a rental listing from public portal. Record is kept.","🏠",{listingId}); } catch(e) {}
  return true;
}
function isUserHiddenRecord(x){ return !!(x && (x.hiddenFromUsers || x.adminDeleted || String(x.status||"").toLowerCase()==="deleted")); }

// ── CONSTANTS ──────────────────────────────────────────────────────
const COMMISSION = 0.10, TDS = 0.015, VAT = 0.13, PPR = 0.01, P2N = 0.5;
const REF_POINTS = 100, MIN_PAYOUT = 500;
const PROMO = { "GHARSEWA200": 200, "WELCOME100": 100, "DASHAIN150": 150, "RENT500": 500, "VILLA1000": 1000 };
const SERVICES = [
    { id: "plumbing", icon: "🔧", label: "Plumbing Repair", labelNe: "धारा/पाइप मर्मत", group: "water", pF: 500, pt: "job" },
    { id: "bathroom", icon: "🚿", label: "Bathroom Fitting", labelNe: "बाथरुम फिटिङ", group: "water", pF: 1500, pt: "job" },
    { id: "tankcleaning", icon: "🪣", label: "Water Tank Cleaning", labelNe: "ट्याङ्की सफाई", group: "water", pF: 1000, pt: "tank" },
    { id: "tanker", icon: "🚚", label: "Water Tanker Delivery", labelNe: "ट्याङ्कर डेलिभरी", group: "water", pF: 800, pt: "trip" },
    { id: "drain", icon: "🌊", label: "Drain Unblocking", labelNe: "ढल सफाई", group: "water", pF: 500, pt: "job" },
    { id: "geyser", icon: "♨️", label: "Geyser/Water Heater", labelNe: "गिजर मर्मत", group: "water", pF: 500, pt: "job" },
    { id: "electrical", icon: "⚡", label: "Electrical Wiring", labelNe: "बिजुली तार जडान", group: "electrical", pF: 500, pt: "job" },
    { id: "switch", icon: "🔌", label: "Switch/Socket Repair", labelNe: "स्विच/सकेट मर्मत", group: "electrical", pF: 300, pt: "pt" },
    { id: "lighting", icon: "💡", label: "Light/Fan Installation", labelNe: "बत्ती/पंखा जडान", group: "electrical", pF: 300, pt: "item" },
    { id: "inverter", icon: "🔋", label: "Inverter/UPS Service", labelNe: "इन्भर्टर मर्मत", group: "electrical", pF: 500, pt: "job" },
    { id: "solar", icon: "☀️", label: "Solar Panel Service", labelNe: "सोलार प्यानल", group: "electrical", pF: 1000, pt: "job" },
    { id: "generator", icon: "⚙️", label: "Generator Repair", labelNe: "जेनेरेटर मर्मत", group: "electrical", pF: 1000, pt: "job" },
    { id: "furniture", icon: "🪑", label: "Furniture Repair", labelNe: "फर्निचर मर्मत", group: "furniture", pF: 500, pt: "item" },
    { id: "assembly", icon: "📦", label: "Furniture Assembly", labelNe: "फर्निचर जोड्ने", group: "furniture", pF: 500, pt: "item" },
    { id: "doorwindow", icon: "🚪", label: "Door/Window Repair", labelNe: "ढोका/झ्याल मर्मत", group: "furniture", pF: 500, pt: "job" },
    { id: "carpentry", icon: "🪚", label: "Carpentry/Woodwork", labelNe: "काठको काम", group: "furniture", pF: 800, pt: "job" },
    { id: "lockkey", icon: "🔐", label: "Lock/Key Service", labelNe: "ताला/साँचो सर्भिस", group: "furniture", pF: 300, pt: "job" },
    { id: "cleaning", icon: "🧹", label: "Home Deep Cleaning", labelNe: "घर सफाई (डिप)", group: "cleaning", pF: 2000, pt: "session" },
    { id: "bathclean", icon: "🛁", label: "Bathroom Deep Clean", labelNe: "बाथरुम सफाई", group: "cleaning", pF: 800, pt: "bathroom" },
    { id: "pestcontrol", icon: "🪲", label: "Pest Control", labelNe: "कीरा नियन्त्रण", group: "cleaning", pF: 1500, pt: "home" },
    { id: "carpet", icon: "🧺", label: "Carpet/Sofa Shampooing", labelNe: "कार्पेट धुलाई", group: "cleaning", pF: 500, pt: "item" },
    { id: "disinfect", icon: "🧴", label: "Disinfection", labelNe: "कीटाणु नाश", group: "cleaning", pF: 1500, pt: "home" },
    { id: "carwash", icon: "🚗", label: "Car Wash at Home", labelNe: "घरमै गाडी धुलाई", group: "cleaning", pF: 300, pt: "car" },
    { id: "ac", icon: "❄️", label: "AC Repair/Service", labelNe: "एसी मर्मत/सर्भिस", group: "appliance", pF: 800, pt: "job" },
    { id: "fridge", icon: "🧊", label: "Refrigerator Repair", labelNe: "फ्रिज मर्मत", group: "appliance", pF: 500, pt: "job" },
    { id: "washing", icon: "👕", label: "Washing Machine Repair", labelNe: "वासिङ मेसिन मर्मत", group: "appliance", pF: 500, pt: "job" },
    { id: "tv", icon: "📺", label: "TV/Electronics Repair", labelNe: "टिभी मर्मत", group: "appliance", pF: 500, pt: "job" },
    { id: "computer", icon: "💻", label: "Computer/Laptop Repair", labelNe: "कम्प्युटर मर्मत", group: "appliance", pF: 500, pt: "job" },
    { id: "wifi", icon: "🌐", label: "WiFi/Networking Setup", labelNe: "वाइफाइ सेटअप", group: "appliance", pF: 500, pt: "job" },
    { id: "painting", icon: "🎨", label: "Wall Painting", labelNe: "रंगरोगन", group: "construction", pF: 1500, pt: "sqft" },
    { id: "tiling", icon: "🪨", label: "Tile/Flooring Work", labelNe: "टाइल/भुइँ काम", group: "construction", pF: 1200, pt: "sqft" },
    { id: "waterproof", icon: "🌧️", label: "Waterproofing", labelNe: "पानी चुहावट ठीक", group: "construction", pF: 1000, pt: "sqft" },
    { id: "masonry", icon: "🧱", label: "Masonry/Cement Work", labelNe: "ढलान/मसला काम", group: "construction", pF: 800, pt: "day" },
    { id: "cctv", icon: "📹", label: "CCTV Installation", labelNe: "क्यामेरा जडान", group: "security", pF: 2000, pt: "setup" },
    { id: "smartlock", icon: "🔏", label: "Smart Lock Install", labelNe: "स्मार्ट लक जडान", group: "security", pF: 1500, pt: "lock" },
    { id: "alarm", icon: "🚨", label: "Home Alarm System", labelNe: "अलार्म सिस्टम", group: "security", pF: 3000, pt: "setup" },
    { id: "automation", icon: "🤖", label: "Home Automation", labelNe: "स्मार्ट होम सेटअप", group: "security", pF: 5000, pt: "job" },
    { id: "gardening", icon: "🌿", label: "Gardening/Landscaping", labelNe: "बगैचा मर्मत", group: "outdoor", pF: 500, pt: "session" },
    { id: "roofrepair", icon: "🏚️", label: "Roof Repair/Cleaning", labelNe: "छाना मर्मत/सफाई", group: "outdoor", pF: 1500, pt: "job" },
    { id: "moving", icon: "🚛", label: "Home Shifting/Moving", labelNe: "सामान सार्ने सेवा", group: "outdoor", pF: 2500, pt: "move" },
    { id: "grill", icon: "⛓️", label: "Iron Grill/Gate Work", labelNe: "फलाम ग्रिल काम", group: "outdoor", pF: 1500, pt: "job" },
];
const GROUPS = [
    { id: "water", label: "Water & Plumbing", icon: "💧", color: "#1565C0" },
    { id: "electrical", label: "Electrical", icon: "⚡", color: "#F57F17" },
    { id: "furniture", label: "Furniture & Wood", icon: "🪑", color: "#5D4037" },
    { id: "cleaning", label: "Cleaning", icon: "🧹", color: "#2D6A4F" },
    { id: "appliance", label: "Appliance Repair", icon: "🔧", color: "#6A1B9A" },
    { id: "construction", label: "Construction", icon: "🏗️", color: "#E65100" },
    { id: "security", label: "Devices & Smart Home", icon: "📱", color: "#C62828" },
    { id: "outdoor", label: "Outdoor & Moving", icon: "🌿", color: "#1B5E20" },
];
const AREAS = [
    { id: "thamel", name: "Thamel", ne: "थमेल" },
    { id: "baneshwor", name: "Baneshwor", ne: "बानेश्वर" },
    { id: "newroad", name: "New Road", ne: "नयाँ सडक" },
    { id: "lalitpur", name: "Lalitpur", ne: "ललितपुर" },
    { id: "bhaktapur", name: "Bhaktapur", ne: "भक्तपुर" },
    { id: "patan", name: "Patan", ne: "पाटन" },
    { id: "koteshwor", name: "Koteshwor", ne: "कोटेश्वर" },
    { id: "balaju", name: "Balaju", ne: "बालाजु" },
    { id: "chabahil", name: "Chabahil", ne: "चाबहिल" },
    { id: "kirtipur", name: "Kirtipur", ne: "कीर्तिपुर" },
];
const PLANS = [
    { id: "basic", name: "Basic", price: 500, color: "#6B7280", features: ["Profile listing", "10 bookings/mo", "Email support", "Verified badge"] },
    { id: "standard", name: "Standard", price: 1000, color: "#1565C0", rec: true, features: ["Priority listing", "Unlimited bookings", "SMS+Email", "Pro badge", "Analytics"] },
    { id: "premium", name: "Premium", price: 2000, color: "#7B1FA2", features: ["Top of search", "Unlimited bookings", "24/7 support", "Elite badge", "Featured"] },
];
const planInfo = id => PLANS.find(p => p.id === id) || PLANS[1];
// Demo subscription state per provider, keyed by provider id. In the real app this
// comes from each worker's actual g8_worker_sub. Here we simulate three states so
// the enforcement logic (filter, featured boost) has something real to act on.
const PROVIDER_SUB_STATE = {}; // populated below after PROVIDERS is defined
const getProviderSub = (providerId) => PROVIDER_SUB_STATE[providerId] || { plan: "basic", status: "active", expires: addDaysISO(30) };
const isSubActive = (sub) => sub.status === "active" && daysLeft(sub.expires) > 0;
const addDaysISO = days => new Date(Date.now() + days * 86400000).toISOString().slice(0,10);
const daysLeft = date => Math.max(0, Math.ceil((new Date(date) - new Date()) / 86400000));
const PROVIDERS = [
    { id: 1, name: "Ram Bahadur Tamang", ne: "राम बहादुर तामाङ", service: "plumbing", rating: 4.8, reviews: 47, jobs: 234, price: 800, area: "thamel", avail: true, img: "🔧", badge: "elite", exp: 8, bio: "Plumbing and bathroom fitting specialist with 8 years of experience.", skills: ["Pipe Repair", "Bathroom Fitting", "Drain Unblocking"], days: [1, 2, 3, 4, 5, 6], hrs: { s: "7:00", e: "18:00" } },
    { id: 2, name: "Sita Sharma", ne: "सीता शर्मा", service: "cleaning", rating: 4.9, reviews: 89, jobs: 456, price: 600, area: "baneshwor", avail: true, img: "🧹", badge: "elite", exp: 5, bio: "Deep cleaning and eco-friendly products specialist.", skills: ["Deep Cleaning", "Carpet Shampooing", "Disinfection"], days: [1, 2, 3, 4, 5], hrs: { s: "8:00", e: "17:00" } },
    { id: 3, name: "Dinesh Maharjan", ne: "दिनेश महर्जन", service: "ac", rating: 4.7, reviews: 62, jobs: 312, price: 2000, area: "koteshwor", avail: true, img: "❄️", badge: "elite", exp: 9, bio: "AC installation and repair expert. All brands serviced.", skills: ["AC Install", "AC Repair", "Gas Refill"], days: [0, 1, 2, 3, 4, 5, 6], hrs: { s: "8:00", e: "20:00" } },
    { id: 4, name: "Rajan Poudel", ne: "राजन पौडेल", service: "solar", rating: 4.9, reviews: 55, jobs: 203, price: 2000, area: "lalitpur", avail: true, img: "☀️", badge: "elite", exp: 9, bio: "Solar panel installation and maintenance expert.", skills: ["Solar Install", "Maintenance", "Inverter Setup"], days: [1, 2, 3, 4, 5, 6], hrs: { s: "8:00", e: "18:00" } },
    
    { id: 101, name: "CCTV Nepal Pro", ne: "सिसिटिभी नेपाल प्रो", service: "security", rating: 4.9, reviews: 88, jobs: 420, price: 1800, area: "baneshwor", avail: true, img: "📹", badge: "elite", exp: 8, bio: "CCTV installation, DVR/NVR setup and remote monitoring specialist.", skills: ["CCTV Install","IP Camera","DVR Setup"] },
    { id: 102, name: "Nirajan Network", ne: "निराजन नेटवर्क", service: "security", rating: 4.8, reviews: 64, jobs: 310, price: 1500, area: "koteshwor", avail: true, img: "🌐", badge: "pro", exp: 7, bio: "WiFi, router and office networking expert.", skills: ["WiFi Setup","Router Config","LAN Network"] },
    { id: 103, name: "Kathmandu Devices & Security", ne: "काठमाडौं सेक्युरिटी", service: "security", rating: 4.7, reviews: 95, jobs: 500, price: 2500, area: "thamel", avail: true, img: "👮", badge: "elite", exp: 12, bio: "Professional residential and commercial security guards.", skills: ["Guard Service","Night Patrol","Event Security"] },
    { id: 104, name: "Smart Home Nepal", ne: "स्मार्ट होम नेपाल", service: "security", rating: 4.9, reviews: 52, jobs: 180, price: 2200, area: "lalitpur", avail: true, img: "🏠", badge: "pro", exp: 6, bio: "Smart locks, doorbells and home automation systems.", skills: ["Smart Lock","Alexa Setup","Home Automation"] },

{ id: 5, name: "Bikash Rai", ne: "विकाश राई", service: "electrical", rating: 4.7, reviews: 38, jobs: 189, price: 1200, area: "bhaktapur", avail: false, img: "⚡", badge: "pro", exp: 10, bio: "Licensed electrician. Solar, inverter and wiring specialist.", skills: ["Wiring", "Solar Panel", "Inverter"], days: [1, 2, 3, 4, 5, 6], hrs: { s: "9:00", e: "19:00" } },
    { id: 6, name: "Suresh KC", ne: "सुरेश के.सी.", service: "carpentry", rating: 4.8, reviews: 19, jobs: 87, price: 1500, area: "patan", avail: true, img: "🪚", badge: "pro", exp: 12, bio: "Custom furniture and woodwork. 12 years of experience.", skills: ["Furniture Repair", "Door/Window", "Carpentry"], days: [1, 2, 3, 4, 5], hrs: { s: "7:00", e: "16:00" } },
    { id: 7, name: "Kamala Gurung", ne: "कमला गुरुङ", service: "painting", rating: 4.6, reviews: 24, jobs: 123, price: 2500, area: "lalitpur", avail: true, img: "🎨", badge: "basic", exp: 6, bio: "Interior and exterior painting specialist.", skills: ["Interior Paint", "Exterior Paint", "Texture"], days: [1, 2, 3, 4, 5, 6], hrs: { s: "8:00", e: "17:00" } },
    { id: 8, name: "Sunita Basnet", ne: "सुनिता बस्नेत", service: "cleaning", rating: 4.5, reviews: 31, jobs: 98, price: 700, area: "chabahil", avail: true, img: "🧴", badge: "basic", exp: 3, bio: "Home cleaning and pest control services.", skills: ["Deep Cleaning", "Pest Control", "Disinfection"], days: [1, 2, 3, 4, 5], hrs: { s: "8:00", e: "16:00" } },
    { id: 9, name: "Gopal Thapa", ne: "गोपाल थापा", service: "plumbing", rating: 4.4, reviews: 15, jobs: 67, price: 600, area: "kirtipur", avail: true, img: "🔩", badge: "basic", exp: 4, bio: "Plumbing and drain unblocking at affordable rates.", skills: ["Plumbing", "Drain Unblocking", "Pipe Work"], days: [1, 2, 3, 4, 5, 6], hrs: { s: "8:00", e: "17:00" } },
    { id: 10, name: "Hari Prasad Oli", ne: "हरि प्रसाद ओली", service: "tiling", rating: 4.8, reviews: 41, jobs: 167, price: 1800, area: "baneshwor", avail: true, img: "🪨", badge: "elite", exp: 11, bio: "Floor and wall tiling, marble work specialist.", skills: ["Floor Tiling", "Wall Tiling", "Marble Work"], days: [1, 2, 3, 4, 5], hrs: { s: "8:00", e: "17:00" } },
];
// Derive a realistic subscription state per provider from their badge tier.
// A small, deterministic subset (every 7th provider) is given an EXPIRED
// subscription so the enforcement logic below has something real to filter.
PROVIDERS.forEach((p, i) => {
    const planFromBadge = p.badge === "elite" ? "premium" : p.badge === "pro" ? "standard" : "basic";
    const expired = (i % 7 === 6); // deterministic, not random, so the demo is reproducible
    PROVIDER_SUB_STATE[p.id] = {
        plan: planFromBadge,
        status: expired ? "expired" : "active",
        expires: expired ? "2026-01-01" : addDaysISO(15 + (i % 20)),
    };
});
// GharSewa Rent-a-Space: user-posted listings (localStorage only in demo)
// Commission: NPR 1,500 deducted from seller on successful deal
const GHARSEWA_RENTAL_COMMISSION = 1500;
const RENTAL_TYPES = [
    { id: "single_room", label: "Single Room",  icon: "🛏️",  desc: "One furnished or unfurnished room" },
    { id: "flat",        label: "Flat",          icon: "🏢",  desc: "Self-contained apartment unit" },
    { id: "1bhk",        label: "1 BHK",         icon: "🏠",  desc: "1 bedroom, hall, kitchen" },
    { id: "2bhk",        label: "2 BHK",         icon: "🏡",  desc: "2 bedrooms, hall, kitchen" },
    { id: "villa",       label: "Villa",          icon: "🏰",  desc: "Standalone villa or bungalow" },
];
// Keep RENTALS / RTYPES / RDURS as empty stubs so old references don't break
const RENTALS = [];
const RTYPES  = RENTAL_TYPES.map(t => ({ id: t.id, label: t.label, icon: t.icon }));
const RDURS   = [{ id: "monthly", label: "Per Month", icon: "🗓️" }];
const LEVELS = [
    { name: "Bronze", min: 0, color: "#CD7F32", icon: "🥉" },
    { name: "Silver", min: 500, color: "#9E9E9E", icon: "🥈" },
    { name: "Gold", min: 1500, color: "#F4A636", icon: "🥇" },
    { name: "Platinum", min: 3000, color: "#1565C0", icon: "💎" },
];
const S_LBL = { upcoming: "Upcoming", confirmed: "Confirmed", in_progress: "In Progress", completed: "Completed", cancelled: "Cancelled" };
const S_ICN = { upcoming: "📋", confirmed: "✅", in_progress: "🔧", completed: "🎉", cancelled: "❌" };
const S_COL = { upcoming: ["#E3F2FD", "#1565C0"], confirmed: ["#E8F5E9", "#2D6A4F"], in_progress: ["#FFF3E0", "#E65100"], completed: ["#E8F5E9", "#2D6A4F"], cancelled: ["#FFEBEE", "#C62828"] };
const CANCEL_R = [{ id: "schedule", l: "Schedule changed" }, { id: "found", l: "Found another provider" }, { id: "expensive", l: "Too expensive" }, { id: "emergency", l: "Personal emergency" }, { id: "mistake", l: "Booked by mistake" }, { id: "other", l: "Other" }];
const SUPP_C = [{ id: "booking", l: "Booking Issue", i: "📅" }, { id: "payment", l: "Payment Problem", i: "💳" }, { id: "provider", l: "Provider Complaint", i: "👷" }, { id: "refund", l: "Refund Request", i: "💰" }, { id: "rental", l: "Rental Issue", i: "🏠" }, { id: "other", l: "Other", i: "💬" }];
const getLv = p => [...LEVELS].reverse().find(l => p >= l.min) || LEVELS[0];
const getNextLv = p => LEVELS.find(l => l.min > p);
const genCode = ph => "GS" + (ph || "0000").slice(-4).toUpperCase() + Math.floor(Math.random() * 90 + 10);
const fmt = n => "NPR " + (n || 0).toLocaleString();
const svcLbl = id => { var _a; return ((_a = SERVICES.find(s => s.id === id)) === null || _a === void 0 ? void 0 : _a.label) || id; };
const aName = id => { var _a; return ((_a = AREAS.find(a => a.id === id)) === null || _a === void 0 ? void 0 : _a.name) || id; };
const getRef = date => { const h = (new Date(date) - new Date()) / 3600000; if (h >= 24)
    return { pct: 100, label: "Full Refund" }; if (h >= 6)
    return { pct: 50, label: "50% Refund" }; return { pct: 0, label: "No Refund" }; };
function BookingTracker({ status, reviewed }) {
    const steps = ["upcoming", "confirmed", "in_progress", "completed", "review"];
    const labels = ["Pending", "Confirmed", "In Progress", "Completed", "Review"];
    const idx = reviewed ? 4 : Math.max(0, steps.indexOf(status));
    return React.createElement("div", { style: { display: "flex", gap: 4, margin: "10px 0 8px" } }, steps.map((st, i) => React.createElement("div", { key: st, style: { flex: 1, textAlign: "center" } },
        React.createElement("div", { style: { height: 7, borderRadius: 8, background: i <= idx ? C.green : "#E5E7EB", marginBottom: 4 } }),
        React.createElement("div", { style: { fontSize: 8, color: i <= idx ? C.green : C.muted, fontWeight: 800 } }, labels[i]))));
}
const rRateV = (r, dt) => dt === "daily" ? r.dR : dt === "weekly" ? r.wR : r.mR;
const rRateL = (r, dt) => dt === "daily" ? fmt(r.dR) + "/night" : dt === "weekly" ? fmt(r.wR) + "/week" : fmt(r.mR) + "/month";
const C = {
    red: "#B71C1C", redL: "#E53935", orange: "#E8660A",
    green: "#2D6A4F", gbg: "#E8F5E9", gbr: "#C8E6C9",
    cream: "#FDF8F3", border: "#EDE0D4", text: "#2C1810",
    muted: "#888", surface: "#FAF4EE", blue: "#1565C0",
    purple: "#7B1FA2", pbg: "#F3E5F5", gold: "#F4A636", white: "#FFFFFF",
    wg: "#1B4332", wl: "#2D6A4F", ad: "#0D47A1", al: "#E3F2FD", abr: "#BBDEFB",
};
// Dark mode color swaps — used as DC = darkMode ? DARK_C : C
const DARK_C = {
    red: "#EF5350", redL: "#EF9A9A", orange: "#FFA726",
    green: "#4CAF50", gbg: "#1B5E20", gbr: "#2E7D32",
    cream: "#121212", border: "#333", text: "#F5F5F5",
    muted: "#AAA", surface: "#1E1E1E", blue: "#64B5F6",
    purple: "#CE93D8", pbg: "#1A0033", gold: "#FFD54F", white: "#1E1E1E",
    wg: "#1B5E20", wl: "#2E7D32", ad: "#1565C0", al: "#0D2137", abr: "#1A3A5C",
};
// ── ADMIN SHELL ───────────────────────────────────────────────────
function AdminShell({ onLogout }) {
    const [sc, setSc] = useState("dashboard");
    const [pending, setPending] = useState([
        { id: "P01", name: "Bikash KC", svc: "plumbing", area: "thamel", ph: "9841111111", date: "2025-01-15" },
        { id: "P02", name: "Suman Rai", svc: "electrical", area: "baneshwor", ph: "9852222222", date: "2025-01-16" },
        { id: "P03", name: "Gita Tamang", svc: "cleaning", area: "lalitpur", ph: "9863333333", date: "2025-01-17" },
        { id: "P04", name: "Rohan Shrestha", svc: "painting", area: "patan", ph: "9874444444", date: "2025-01-18" },
        { id: "P05", name: "Maya Gurung", svc: "ac", area: "koteshwor", ph: "9885555555", date: "2025-01-19" },
    ]);
    const [disputes, setDisputes] = useState([
        { id: "D01", bkId: "GS-1198", cust: "Anita Rai", custPh: "9847001111", prov: "Ram B. Tamang", provPh: "9863333333", service: "Plumbing Repair", reason: "Work not completed", custIssue: "Customer says the pipe is still leaking after payment.", workerReply: "Worker says a replacement part is needed and was not included in the first price.", requestedAction: "Partial refund or free revisit", priority: "high", evidence: "2 photos uploaded", amt: 1800, status: "open" },
        { id: "D02", bkId: "GS-1175", cust: "Suresh KC", custPh: "9857002222", prov: "Sita Sharma", provPh: "9874444444", service: "Home Deep Cleaning", reason: "Provider arrived late", custIssue: "Customer says worker arrived 2 hours late without notice.", workerReply: "Worker says traffic delay and customer was informed by phone.", requestedAction: "Discount on booking", priority: "medium", evidence: "Call log available", amt: 2500, status: "open" },
        { id: "D03", bkId: "GS-1102", cust: "Bikram Rai", custPh: "9867003333", prov: "Hari P. Oli", provPh: "9817004444", service: "Tile/Flooring", reason: "Quality was poor", custIssue: "Customer reported uneven finishing.", workerReply: "Worker accepted minor finishing issue.", requestedAction: "Refund", priority: "low", evidence: "Before/after photos", amt: 4500, status: "resolved", note: "Partial refund issued" },
    ]);
    const [promos, setPromos] = useState([
        { code: "GHARSEWA200", val: 200, used: 47, limit: 200, exp: "2025-03-31", active: true },
        { code: "WELCOME100", val: 100, used: 189, limit: 500, exp: "2025-06-30", active: true },
        { code: "RENT500", val: 500, used: 23, limit: 100, exp: "2025-04-30", active: true },
    ]);
    const [selBk, setSelBk] = useState(null);
    const [selDsp, setSelDsp] = useState(null);
    const [resNote, setResNote] = useState("");
    const [newPromo, setNewPromo] = useState({ code: "", val: "", limit: "", exp: "" });
    const [promoOk, setPromoOk] = useState(false);
    const [bcMsg, setBcMsg] = useState("");
    const [bcTarget, setBcTarget] = useState("all");
    const [bcSent, setBcSent] = useState(false);
    const [userSearch, setUserSearch] = useState("");
    const [subSearch, setSubSearch] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [users, setUsers] = useState([
        { id: "U01", name: "Rajesh Maharjan", ph: "9841111111", role: "customer", bks: 12, joined: "2024-10-15", status: "active" },
        { id: "U02", name: "Sunita Thapa", ph: "9852222222", role: "customer", bks: 5, joined: "2024-11-20", status: "active" },
        { id: "U03", name: "Ram B. Tamang", ph: "9863333333", role: "provider", bks: 234, plan: "premium", subStatus: "active", subExpires: addDaysISO(18), joined: "2024-08-01", status: "active" },
        { id: "U04", name: "Sita Sharma", ph: "9874444444", role: "provider", bks: 456, plan: "standard", subStatus: "active", subExpires: addDaysISO(5), joined: "2024-07-15", status: "active" },
    ]);
    useEffect(() => {
        try {
            const apps = JSON.parse(localStorage.getItem("g8_worker_apps") || "[]");
            const mapped = apps.filter(a => a.status === "pending").map(a => ({ id: a.id, name: a.name, svc: a.service, area: a.area, ph: a.phone, email: a.email, price: a.price, exp: a.exp, plan: a.plan, date: a.date || new Date().toISOString().slice(0,10), app: true }));
            setPending(prev => [...mapped.filter(a => !prev.some(p => p.id === a.id)), ...prev]);
            const approvedUsers = apps.filter(a => a.status === "approved").map(a => ({ id: "U-" + a.id, name: a.name, ph: a.phone, email: a.email, role: "provider", bks: 0, plan: a.plan || "standard", joined: a.date || new Date().toISOString().slice(0,10), status: "active" }));
            const customers = JSON.parse(localStorage.getItem("g8_admin_customers") || "[]").map(c => ({ id: "C-" + c.id, name: c.name, ph: c.phone, role: "customer", bks: c.bks || 0, joined: c.joined || new Date().toISOString().slice(0,10), status: c.status || "active", address: c.address || "Kathmandu, Nepal" }));
            const liveBks = JSON.parse(localStorage.getItem("g8_admin_bookings") || "[]");
            const liveRentals = JSON.parse(localStorage.getItem("g8_admin_rentals") || "[]");
            const liveSubs = JSON.parse(localStorage.getItem("g8_admin_customer_subscriptions") || "[]");
            setUsers(prev => {
                const merged = [...customers, ...approvedUsers, ...prev];
                return merged.filter((u, i, arr) => arr.findIndex(x => x.id === u.id || (x.ph && u.ph && x.ph === u.ph && x.role === u.role)) === i);
            });
            setAdminBks(prev => {
                const merged = [...liveBks, ...liveRentals, ...prev];
                return merged.filter((b, i, arr) => arr.findIndex(x => x.id === b.id) === i);
            });
            if (liveSubs.length) {
                setUsers(prev => liveSubs.reduce((list, sub) => list.map(u => u.ph === sub.phone ? Object.assign({}, u, { plan: sub.plan, subStatus: sub.status || "active", subExpires: sub.expires || addDaysISO(30) }) : u), prev));
            }
            const liveDisputes = g8ReadAllDisputes();
            if (liveDisputes.length) setDisputes(prev => g8MergeRecords([...liveDisputes, ...prev]));
        } catch(e) {}
    }, []);
    const approveWorker = (p) => {
        const apps = JSON.parse(localStorage.getItem("g8_worker_apps") || "[]");
        const updated = apps.map(a => a.id === p.id ? Object.assign({}, a, { status: "approved", approvedAt: new Date().toISOString() }) : a);
        localStorage.setItem("g8_worker_apps", JSON.stringify(updated));
        const app = updated.find(a => a.id === p.id) || p;
        setPending(list => list.filter(x => x.id !== p.id));
        setUsers(list => [{ id: "U-" + p.id, name: app.name, ph: app.phone || p.ph, email: app.email || p.email, role: "provider", bks: 0, plan: app.plan || "standard", joined: new Date().toISOString().slice(0,10), status: "active" }, ...list]);
        alert("Worker approved. They can now login with email and password.");
    };
    const rejectWorker = (p) => {
        const apps = JSON.parse(localStorage.getItem("g8_worker_apps") || "[]");
        localStorage.setItem("g8_worker_apps", JSON.stringify(apps.map(a => a.id === p.id ? Object.assign({}, a, { status: "rejected" }) : a)));
        setPending(list => list.filter(x => x.id !== p.id));
    };
    const [adminCats, setAdminCats] = useState([
        {id:"water",icon:"💧",name:"Water & Plumbing",nameNp:"पानी र प्लम्बिङ",minAmt:500,active:true,order:1},
        {id:"electrical",icon:"⚡",name:"Electrical & Wiring",nameNp:"बिजुली र तार",minAmt:500,active:true,order:2},
        {id:"furniture",icon:"🪑",name:"Furniture & Woodwork",nameNp:"फर्निचर र काठ काम",minAmt:500,active:true,order:3},
        {id:"cleaning",icon:"🧹",name:"Cleaning & Hygiene",nameNp:"सफाई र स्वच्छता",minAmt:1000,active:true,order:4},
        {id:"appliance",icon:"🔧",name:"Appliance Repair",nameNp:"उपकरण मर्मत",minAmt:800,active:true,order:5},
        {id:"construction",icon:"🏗️",name:"Construction & Finishing",nameNp:"निर्माण र फिनिसिङ",minAmt:2000,active:true,order:6},
        {id:"security",icon:"🔒",name:"Security & Smart Home",nameNp:"सुरक्षा",minAmt:1500,active:true,order:7},
        {id:"outdoor",icon:"🌿",name:"Outdoor & Moving",nameNp:"बाहिरी काम र सार्ने",minAmt:800,active:true,order:8},
    ]);
    const [adminAreas, setAdminAreas] = useState([
        {id:"thamel",name:"Thamel",nameNp:"थमेल",city:"Kathmandu",active:true},
        {id:"baneshwor",name:"Baneshwor",nameNp:"बानेश्वर",city:"Kathmandu",active:true},
        {id:"koteshwor",name:"Koteshwor",nameNp:"कोटेश्वर",city:"Kathmandu",active:true},
        {id:"new-road",name:"New Road",nameNp:"नयाँ सडक",city:"Kathmandu",active:true},
        {id:"patan",name:"Patan / Lalitpur",nameNp:"पाटन / ललितपुर",city:"Lalitpur",active:true},
        {id:"bhaktapur",name:"Bhaktapur",nameNp:"भक्तपुर",city:"Bhaktapur",active:true},
        {id:"baluwatar",name:"Baluwatar",nameNp:"बालुवाटार",city:"Kathmandu",active:true},
        {id:"maharajgunj",name:"Maharajgunj",nameNp:"महाराजगञ्ज",city:"Kathmandu",active:true},
        {id:"lazimpat",name:"Lazimpat",nameNp:"लाजिम्पाट",city:"Kathmandu",active:true},
        {id:"gwarko",name:"Gwarko",nameNp:"ग्वार्को",city:"Lalitpur",active:true},
    ]);
    const [newCat, setNewCat] = useState({icon:"",name:"",nameNp:"",minAmt:"500"});
    const [newArea, setNewArea] = useState({name:"",nameNp:"",city:"Kathmandu"});
    const [editCatId, setEditCatId] = useState(null);
    const [refundState, setRefundState] = useState({});
    const [adminBks, setAdminBks] = useState([
        { id: "GS-1247", cust: "Rajesh M.", prov: "Ram B. Tamang", svc: "Plumbing Repair", amt: 1200, comm: 120, status: "completed", type: "service" },
        { id: "GS-1246", cust: "Sunita T.", prov: "Sita Sharma", svc: "Home Deep Cleaning", amt: 3500, comm: 350, status: "confirmed", type: "service" },
        { id: "GS-1245", cust: "Bikram R.", prov: "Dinesh Maharjan", svc: "AC Repair", amt: 2000, comm: 200, status: "in_progress", type: "service" },
        { id: "GS-1244", cust: "Kamala S.", prov: "Hari P. Oli", svc: "Tile/Flooring", amt: 4500, comm: 450, status: "upcoming", type: "service" },
        { id: "GS-1243", cust: "Deepak J.", prov: "Rajan Poudel", svc: "Solar Panel", amt: 3000, comm: 300, status: "completed", type: "service" },
        { id: "GS-1242", cust: "Anita R.", prov: "Bikash Rai", svc: "Electrical Wiring", amt: 1800, comm: 0, status: "cancelled", type: "service" },
    ]);
    const [adminReqs, setAdminReqs] = useState(() => readLS("g8_requirements", []));
    const [adminPayouts, setAdminPayouts] = useState(() => readLS("g8_payout_requests", []));
    useEffect(() => { const t=setInterval(()=>setAdminPayouts(readLS("g8_payout_requests", [])), 1500); return () => clearInterval(t); }, []);
    useEffect(() => { const t=setInterval(()=>setAdminReqs(readLS("g8_requirements", [])), 1200); return () => clearInterval(t); }, []);
    const revenue = [
        { m: "Aug", gmv: 45000, comm: 4500 }, { m: "Sep", gmv: 67000, comm: 6700 },
        { m: "Oct", gmv: 89000, comm: 8900 }, { m: "Nov", gmv: 134000, comm: 13400 },
        { m: "Dec", gmv: 178000, comm: 17800 }, { m: "Jan", gmv: 234000, comm: 23400 },
    ];
    const chip = (bg, col, txt) => React.createElement("span", { style: { display: "inline-flex", alignItems: "center", padding: "2px 9px", borderRadius: 12, fontSize: 10, fontWeight: 700, background: bg, color: col } }, txt);
    const inp = { width: "100%", border: `1px solid ${C.abr}`, borderRadius: 11, padding: "10px 12px", fontSize: 13, fontFamily: "inherit", outline: "none", color: C.text, boxSizing: "border-box" };
    const card = { background: C.white, borderRadius: 16, padding: 14, marginBottom: 10, boxShadow: "0 2px 10px rgba(0,0,0,.05)", border: `1px solid ${C.abr}` };
    const btnP = { background: C.ad, border: "none", color: C.white, padding: "10px 0", borderRadius: 11, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", flex: 1 };
    const btnG = { background: C.green, border: "none", color: C.white, padding: "10px 0", borderRadius: 11, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", flex: 1 };
    const btnR = { background: "#FFEBEE", border: "1px solid #FFCDD2", color: C.red, padding: "10px 0", borderRadius: 11, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", flex: 1 };
    const [tick, setTick] = useState(0);
    const adminChatCount = (()=>{
        const reqCount = adminChatThreads().length;
        const bkCount = (()=>{ try { return JSON.parse(localStorage.getItem("g8_admin_bookings")||"[]").filter(b=>["confirmed","in_progress","completed"].includes(b.status)).length; } catch(e){ return 0; } })();
        const custBkCount = (()=>{ try { return JSON.parse(localStorage.getItem("g8_bks")||"[]").filter(b=>["confirmed","in_progress","completed"].includes(b.status)&&(JSON.parse(localStorage.getItem("g8_chat_"+b.id)||"[]")).length>0).length; } catch(e){ return 0; } })();
        const all = [...adminChatThreads(), ...(()=>{ try { return JSON.parse(localStorage.getItem("g8_admin_bookings")||"[]").filter(b=>["confirmed","in_progress","completed"].includes(b.status)).map(b=>({id:b.id})); } catch(e){return[];} })()];
        return all.filter((t,i,arr)=>arr.findIndex(x=>x.id===t.id)===i).length;
    })();
    const nav = [
        { id: "dashboard", icon: "📊", l: "Overview" },
        { id: "verify", icon: "👤", l: "Verify", badge: pending.length },
        { id: "bookings", icon: "📋", l: "Bookings" },
        { id: "requirements", icon: "📢", l: "Reqs", badge: adminReqs.length },
        { id: "chats", icon: "💬", l: "Chats", badge: adminChatCount },
        { id: "disputes", icon: "⚖️", l: "Disputes", badge: disputes.filter(d => d.status === "open").length },
        { id: "reviews", icon: "⭐", l: "Reviews", badge: g8ReadAllReviews().length },
        { id: "revenue", icon: "💰", l: "Finance" },
        { id: "subs", icon: "💳", l: "Subs" },
        { id: "users", icon: "👥", l: "Users" },
        { id: "tools", icon: "⚙️", l: "Tools" },
        { id: "logs", icon: "🛡️", l: "Logs", badge: readLS("g8_admin_activity_log", []).length },
        { id: "payouts", icon: "💸", l: "Payouts", badge: 0 },
        { id: "rentals", icon: "🏠", l: "Rentals" },
        { id: "workshops", icon: "🚗", l: "Workshops", badge: readLS("g8_workshops", []).filter(w=>w.status==="pending").length },
    ];
    
    
    const [selectedAdminChat, setSelectedAdminChat] = useState(null);
    const [adminPhotoIdx, setAdminPhotoIdx] = useState({});
    const [viewDoc,       setViewDoc]       = useState(null);
    const [rejectReason,  setRejectReason]  = useState("");
    const [showRejectBox, setShowRejectBox] = useState(false);
    // Admin chat detail state — must live here to follow Rules of Hooks
    const [adminChatMsgs, setAdminChatMsgs] = useState([]);
    const [adminChatMsg,  setAdminChatMsg]  = useState("");
    const [chatFilter,    setChatFilter]    = useState("all");
    const adminChatBottomRef = React.useRef(null);
    const adminChatKey = selectedAdminChat ? ("g8_chat_" + selectedAdminChat.id) : null;
    // Live-refresh chat messages when a thread is selected
    React.useEffect(() => {
        if (!adminChatKey) return;
        const load = () => { try { setAdminChatMsgs(JSON.parse(localStorage.getItem(adminChatKey)||"[]")); } catch(e){} };
        load();
        const t = setInterval(load, 800);
        return () => clearInterval(t);
    }, [adminChatKey]);
    // Auto-scroll to bottom when messages change
    React.useEffect(() => {
        if (adminChatBottomRef.current) adminChatBottomRef.current.scrollIntoView({ behavior:"smooth" });
    }, [adminChatMsgs.length]);
    const renderAdminChatDetail = () => {
        const t = selectedAdminChat || {};
        const msgs = adminChatMsgs;
        const isClosed = t.status === "closed";

        const sendAdminMsg = () => {
            const clean = adminChatMsg.trim();
            if (!clean || isClosed) return;
            const now = new Date();
            const msg = { id: Date.now(), role:"admin", senderRole:"admin", text:clean,
                time: now.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}),
                createdAt: now.toISOString(), trackedAt: now.toISOString(), sentAt: now.toISOString(), threadId: t.id };
            const updated = [...msgs, msg];
            try { localStorage.setItem(adminChatKey, JSON.stringify(updated)); } catch(e) {}
            try {
                const threads = JSON.parse(localStorage.getItem("g8_chat_threads")||"[]");
                const meta = Object.assign({}, t, { lastMessage:clean, lastRole:"admin", lastAt:Date.now() });
                const exists = threads.some(th => th.id === t.id);
                const next = exists ? threads.map(th => th.id===t.id ? meta : th) : [meta,...threads];
                localStorage.setItem("g8_chat_threads", JSON.stringify(next));
            } catch(e) {}
            setAdminChatMsgs(updated);
            setAdminChatMsg("");
        };

        const roleName  = r => r==="customer"?"👤 Customer":r==="owner"?"🏠 Owner":r==="worker"?"👷 Worker":r==="admin"?"🛡 Admin":"User";
        const roleBg    = r => r==="customer"?"#1565C0":r==="owner"?"#7B1FA2":r==="worker"?"#2D6A4F":r==="admin"?"#E65100":"#6B7280";
        const roleBubBg = r => r==="customer"?"#E3F2FD":r==="owner"?"#F3E5F5":r==="worker"?"#E8F5E9":r==="admin"?"#FFF3E0":"#F5F5F5";

        const fmtDT = m => {
            const iso = m.createdAt || m.trackedAt;
            if (iso) { try { const d=new Date(typeof iso==="number"?iso:iso); return d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"})+" · "+d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}); } catch(e){} }
            return m.time || "";
        };

        const groupedByDate = msgs.reduce((acc, m) => {
            let label = "Unknown Date";
            const iso = m.createdAt || m.trackedAt;
            if (iso) { try { label = new Date(typeof iso==="number"?iso:iso).toLocaleDateString("en-GB",{weekday:"short",day:"2-digit",month:"short",year:"numeric"}); } catch(e){} }
            if (!acc[label]) acc[label] = [];
            acc[label].push(m);
            return acc;
        }, {});

        return React.createElement("div", { style:{display:"flex",flexDirection:"column",height:"100vh",background:"#F0F4FF"} },
            // Header
            React.createElement("div", { style:{background:"linear-gradient(135deg,"+C.ad+",#1976D2)",padding:"12px 14px 10px",flexShrink:0} },
                React.createElement("button", { style:{border:"none",background:"rgba(255,255,255,.2)",color:C.white,borderRadius:8,padding:"5px 12px",fontSize:11,fontWeight:800,cursor:"pointer",marginBottom:8},
                    onClick:()=>{ setSelectedAdminChat(null); setAdminChatMsgs([]); setAdminChatMsg(""); } }, "← Back"),
                React.createElement("div", { style:{fontSize:14,fontWeight:900,color:C.white,marginBottom:4} },
                    (t.type==="booking"?"📋 Booking Chat":t.type==="rental"?"🏠 Rental Chat":t.type==="roadside"?"🚗 Roadside Chat":t.type==="instant_delivery"?"⚡ Instant Service Chat":"📢 Requirement Chat")+" — "+(t.id||"").slice(-12)),
                React.createElement("div", { style:{display:"flex",gap:12,fontSize:11,color:"rgba(255,255,255,.85)",flexWrap:"wrap"} },
                    React.createElement("span",null,"👤 "+(t.customer||"Customer")+(t.customerPhone?" · "+t.customerPhone:"")),
                    React.createElement("span",null,(t.type==="rental"?"🏠 ":"👷 ")+(t.owner||t.worker||(t.type==="rental"?"Owner":"Worker"))+((t.ownerPhone||t.workerPhone)?" · "+(t.ownerPhone||t.workerPhone):""))),
                React.createElement("div", { style:{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"} },
                    chip(C.white, isClosed?C.red:C.green, isClosed?"🔒 Closed":"🟢 Active"),
                    chip(C.white, C.muted, msgs.length+" messages"),
                    t.requirementId && chip(C.white, C.purple, "Req: "+t.requirementId))),
            // Deal / commission record
            (t.type==="rental" || t.type==="requirement" || t.type==="roadside" || t.type==="instant_delivery") && React.createElement("div", { style:{background:t.finalPrice?"#ECFDF5":"#FFFBEB",borderBottom:"1px solid "+(t.finalPrice?"#86EFAC":"#FCD34D"),padding:"9px 14px",flexShrink:0} },
                React.createElement("div",{style:{fontSize:11,fontWeight:900,color:t.finalPrice?"#047857":"#92400E",marginBottom:6}}, t.type==="rental"?"🏠 Rental Price Record":t.type==="roadside"?"🚗 Roadside Price Record":t.type==="instant_delivery"?"⚡ Instant Price Record":"🛠 Work Price Record"),
                React.createElement("div",{style:{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:6,textAlign:"center"}},
                    React.createElement("div",null,React.createElement("div",{style:{fontSize:8,color:C.muted}},"Original"),React.createElement("div",{style:{fontSize:11,fontWeight:900}},fmt(Number(t.originalPrice||t.budget||t.price||0)))),
                    React.createElement("div",null,React.createElement("div",{style:{fontSize:8,color:C.muted}},t.finalPrice?"Final":"Current"),React.createElement("div",{style:{fontSize:11,fontWeight:900}},fmt(Number(t.finalPrice||t.currentOffer||t.originalPrice||0)))),
                    React.createElement("div",null,React.createElement("div",{style:{fontSize:8,color:C.muted}},"Commission 10%"),React.createElement("div",{style:{fontSize:11,fontWeight:900}},fmt(chatCommission(Number(t.finalPrice||t.currentOffer||t.originalPrice||0))))),
                    React.createElement("div",null,React.createElement("div",{style:{fontSize:8,color:C.muted}},"Status"),React.createElement("div",{style:{fontSize:11,fontWeight:900,color:t.finalPrice?C.green:C.orange}},t.finalPrice?"Locked":"Negotiating")))),
            // Legend
            React.createElement("div", { style:{display:"flex",gap:12,padding:"6px 14px",background:"rgba(255,255,255,.85)",borderBottom:"1px solid "+C.abr,flexShrink:0} },
                [["customer","👤 Customer","#1565C0"],["worker","👷 Worker","#2D6A4F"],["admin","🛡 Admin","#E65100"]].map(([r,l,col])=>
                    React.createElement("div",{key:r,style:{display:"flex",alignItems:"center",gap:5,fontSize:10,color:C.muted,fontWeight:700}},
                        React.createElement("div",{style:{width:12,height:12,borderRadius:3,background:col}}), l))),
            // Messages
            React.createElement("div", { style:{flex:1,overflowY:"auto",padding:"12px 14px"} },
                msgs.length===0
                    ? React.createElement("div",{style:{textAlign:"center",color:C.muted,paddingTop:60}},
                        React.createElement("div",{style:{fontSize:44,marginBottom:10}},"💬"),
                        React.createElement("div",{style:{fontWeight:700}},"No messages in this thread yet"))
                    : Object.entries(groupedByDate).map(([date,dayMsgs])=>
                        React.createElement(React.Fragment,{key:date},
                            React.createElement("div",{style:{textAlign:"center",margin:"14px 0 10px"}},
                                React.createElement("span",{style:{background:"#E0E7FF",color:C.ad,borderRadius:10,padding:"3px 12px",fontSize:10,fontWeight:800}},date)),
                            dayMsgs.map((m,i)=>{
                                const role = m.senderRole||m.role||"user";
                                const isRight = role==="admin";
                                const timeStr = (()=>{ const iso=m.createdAt||m.trackedAt; if(iso){try{return new Date(typeof iso==="number"?iso:iso).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});}catch(e){}} return m.time||""; })();
                                return React.createElement("div",{key:m.id||i,style:{display:"flex",justifyContent:isRight?"flex-end":"flex-start",marginBottom:10}},
                                    React.createElement("div",{style:{maxWidth:"78%"}},
                                        React.createElement("div",{style:{fontSize:9,color:C.muted,fontWeight:800,marginBottom:3,textAlign:isRight?"right":"left"}}, roleName(role)),
                                        React.createElement("div",{style:{background:roleBubBg(role),border:"1px solid "+roleBg(role)+"44",borderRadius:isRight?"16px 4px 16px 16px":"4px 16px 16px 16px",padding:"9px 13px"}},
                                            m.type==="image"
                                              ? React.createElement("div",null,
                                                  React.createElement("img",{src:m.imageData,alt:m.imageName||"attachment",style:{maxWidth:"100%",borderRadius:10,display:"block",marginBottom:6}}),
                                                  React.createElement("div",{style:{fontSize:11,fontWeight:800,color:C.text}},"📷 "+(m.imageName||(t.type==="roadside"?"Roadside image":t.type==="instant_delivery"?"Instant service image":"Rental image"))))
                                              : m.type==="price_proposal"
                                                ? React.createElement("div",{style:{background:"#FFF7ED",border:"1px solid #FDBA74",borderRadius:10,padding:8}},
                                                    React.createElement("div",{style:{fontSize:10,fontWeight:900,color:"#C2410C"}},"💰 PRICE PROPOSAL"),
                                                    React.createElement("div",{style:{fontSize:18,fontWeight:900,color:C.text}},fmt(m.amount||0)),
                                                    React.createElement("div",{style:{fontSize:10,color:C.muted}},"Proposed by: "+(m.proposedBy||m.role||"unknown")),
                                                    React.createElement("div",{style:{fontSize:10,color:C.muted}},"Accepted by: "+((m.acceptedBy||[]).join(", ")||"none")),
                                                    React.createElement("div",{style:{fontSize:10,color:C.muted}},"Status: "+(m.status||"proposed")))
                                                : (m.type==="price_locked"||m.type==="price_accept")
                                                  ? React.createElement("div",{style:{fontSize:13,fontWeight:900,color:m.type==="price_locked"?C.green:C.ad}},m.text||"")
                                                  : React.createElement("div",{style:{fontSize:13,color:C.text,lineHeight:1.5,whiteSpace:"pre-wrap"}},m.text||""),
                                            React.createElement("div",{style:{fontSize:9,color:C.muted,marginTop:5,textAlign:"right",fontFamily:"monospace"}},
                                                "📅 "+(fmtDT(m)||timeStr)))));
                            }))),
                React.createElement("div",{ref:adminChatBottomRef})),
            // Input area
            React.createElement("div", { style:{background:C.white,borderTop:"1px solid "+C.abr,padding:"10px 14px",flexShrink:0} },
                isClosed
                    ? React.createElement("div",{style:{textAlign:"center",color:C.red,fontWeight:800,fontSize:12,padding:"10px 0"}},"🔒 This chat is closed — read-only audit view")
                    : React.createElement("div",null,
                        React.createElement("div",{style:{display:"flex",gap:8,marginBottom:8}},
                            React.createElement("textarea",{
                                style:{flex:1,border:"1px solid "+C.abr,borderRadius:14,padding:"10px 14px",fontSize:13,fontFamily:"inherit",outline:"none",resize:"none",minHeight:44,maxHeight:110,lineHeight:1.5},
                                placeholder:"Admin message — visible to both customer and worker...",
                                value:adminChatMsg,
                                onChange:e=>setAdminChatMsg(e.target.value),
                                onKeyDown:e=>{ if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendAdminMsg();} }}),
                            React.createElement("button",{
                                style:{background:adminChatMsg.trim()?C.ad:C.border,border:"none",color:C.white,borderRadius:14,padding:"0 18px",fontSize:22,fontWeight:900,cursor:adminChatMsg.trim()?"pointer":"not-allowed",alignSelf:"flex-end",minHeight:44},
                                onClick:sendAdminMsg},"↑")),
                        React.createElement("div",{style:{display:"flex",gap:6}},
                            React.createElement("button",{style:{flex:1,border:"1px solid #FFE082",background:"#FFFDE7",color:"#E65100",borderRadius:10,padding:"7px 0",fontSize:10,fontWeight:800,cursor:"pointer"},
                                onClick:()=>{ if(window.confirm("Close this chat? Messages remain for audit.")) { adminCloseChatThread(t.id); setSelectedAdminChat(Object.assign({},t,{status:"closed"})); setTick(x=>x+1); } }}, "🔒 Close Chat"),
                            React.createElement("button",{style:{flex:1,border:"1px solid "+C.abr,background:C.white,color:C.ad,borderRadius:10,padding:"7px 0",fontSize:10,fontWeight:800,cursor:"pointer"},
                                onClick:()=>adminCopyChatAudit(t.id)}, "📋 Copy Audit"),
                            React.createElement("button",{style:{flex:1,border:"1px solid #FFCDD2",background:"#FFEBEE",color:C.red,borderRadius:10,padding:"7px 0",fontSize:10,fontWeight:800,cursor:"pointer"},
                                onClick:()=>{ if(adminDeleteChatThread(t.id)) { setSelectedAdminChat(null); setAdminChatMsgs([]); setTick(x=>x+1); } }}, "🗑 Hide from Users")))));
    };

    const renderAdminChats = () => {
        if (selectedAdminChat) return renderAdminChatDetail();

        // Gather all threads: requirement chats + booking chats
        const reqThreads = (()=>{ try {
            const stored = JSON.parse(localStorage.getItem("g8_chat_threads") || "[]");
            const orphans = Object.keys(localStorage).filter(k=>k.startsWith("g8_chat_REQCHAT-")).map(k=>({id:k.replace("g8_chat_",""),title:"Requirement Chat",type:"requirement",status:"open",createdAt:""}));
            return [...stored.map(t=>Object.assign({},t,{type:t.type||"requirement"})),...orphans.filter(o=>!stored.some(s=>s.id===o.id))];
        } catch(e){return [];}})();

        const bookingThreads = (()=>{ try {
            const bks = JSON.parse(localStorage.getItem("g8_admin_bookings") || "[]");
            return bks.filter(b=>["confirmed","in_progress","completed","upcoming"].includes(b.status)).map(b=>({id:b.id,type:"booking",title:(b.svc||"Booking")+" — "+b.id,bookingRef:b.id,service:b.svc,customer:b.cust,customerPhone:b.ph||b.custPh||"",worker:b.prov,workerPhone:b.provPh||"",status:b.status==="completed"?"closed":"open",createdAt:b.date||""}));
        } catch(e){return [];}})();

        const customerBkThreads = (()=>{ try {
            const bks = JSON.parse(localStorage.getItem("g8_bks") || "[]");
            return bks.filter(b=>["confirmed","in_progress","completed"].includes(b.status)&&adminChatMessages(b.id).length>0).map(b=>({id:b.id,type:"booking",title:(b.svc||"Booking")+" — "+b.id,bookingRef:b.id,service:b.svc,customer:b.cust||"Customer",customerPhone:b.ph||"",worker:b.prov||"Worker",workerPhone:b.provPh||"",status:b.status==="completed"?"closed":"open",createdAt:b.date||""}));
        } catch(e){return [];}})();

        const allThreads = [...reqThreads,...bookingThreads,...customerBkThreads].filter((t,i,arr)=>arr.findIndex(x=>x.id===t.id)===i);
        // chatFilter and setChatFilter are declared in AdminShell scope
        const filtered = allThreads.filter(t=>{
            if(chatFilter==="booking") return t.type==="booking";
            if(chatFilter==="requirement") return t.type==="requirement";
            if(chatFilter==="rental") return t.type==="rental";
            if(chatFilter==="roadside") return t.type==="roadside";
            if(chatFilter==="closed") return t.status==="closed";
            return true;
        });
        const totalMsgs = allThreads.reduce((s,t)=>s+adminChatMessages(t.id).length,0);
        const openCount = allThreads.filter(t=>t.status!=="closed").length;
        const bkCount   = allThreads.filter(t=>t.type==="booking").length;
        const reqCount  = allThreads.filter(t=>t.type==="requirement").length;
        const rentalCount  = allThreads.filter(t=>t.type==="rental").length;
        const roadsideCount  = allThreads.filter(t=>t.type==="roadside").length;
        const filterTab = (id,label,count) => React.createElement("button",{style:{flex:1,border:"none",borderRadius:10,padding:"8px 4px",fontWeight:800,fontSize:10,cursor:"pointer",background:chatFilter===id?C.ad:C.white,color:chatFilter===id?C.white:C.muted},onClick:()=>setChatFilter(id)}, label+(count>0?" ("+count+")":""));

        return React.createElement("div", { style: { padding: "12px 14px 0" } },
            React.createElement("div", { style: { fontSize: 20, fontWeight: 900, color: C.text, marginBottom: 4 } }, "💬 All Chats"),
            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8, marginBottom: 12 } },
                React.createElement("div", { style: Object.assign({}, card, { textAlign:"center", padding:10 }) }, React.createElement("b", { style:{fontSize:18,color:C.ad} }, allThreads.length), React.createElement("div", { style:{color:C.muted,fontSize:9,fontWeight:700} }, "THREADS")),
                React.createElement("div", { style: Object.assign({}, card, { textAlign:"center", padding:10 }) }, React.createElement("b", { style:{fontSize:18,color:C.green} }, totalMsgs), React.createElement("div", { style:{color:C.muted,fontSize:9,fontWeight:700} }, "MESSAGES")),
                React.createElement("div", { style: Object.assign({}, card, { textAlign:"center", padding:10 }) }, React.createElement("b", { style:{fontSize:18,color:C.orange} }, openCount), React.createElement("div", { style:{color:C.muted,fontSize:9,fontWeight:700} }, "ACTIVE"))),
            React.createElement("div", { style: { display: "flex", gap: 6, marginBottom: 12, background: C.surface, borderRadius: 12, padding: 4 } },
                filterTab("all",         "All",       allThreads.length),
                filterTab("booking",     "📋 Booking", bkCount),
                filterTab("requirement", "📢 Request", reqCount),
                filterTab("rental",      "🏠 Rental", rentalCount),
                filterTab("roadside",    "🚗 Roadside", roadsideCount),
                filterTab("closed",      "🔒 Closed",  allThreads.filter(t=>t.status==="closed").length)),
            filtered.length === 0
                ? React.createElement("div", { style: Object.assign({}, card, { textAlign:"center", padding:40, color:C.muted }) },
                    React.createElement("div", { style:{fontSize:40} }, "💬"),
                    React.createElement("div", { style:{marginTop:8,fontWeight:700} }, "No chats in this category yet"))
                : filtered.map(t => {
                    const msgs = adminChatMessages(t.id);
                    const last = msgs[msgs.length-1];
                    const isBooking = t.type==="booking";
                    const isRental = t.type==="rental";
                    const isRoadside = t.type==="roadside";
                    const userMsgCount = msgs.filter(m=>m.role!=="admin").length;
                    return React.createElement("div", { key:t.id, style:Object.assign({},card,{cursor:"pointer",borderLeft:"4px solid "+(isBooking?C.ad:(isRental?"#1565C0":(isRoadside?"#DC2626":C.purple))),marginBottom:10}), onClick:()=>setSelectedAdminChat(t) },
                        React.createElement("div", { style:{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:8} },
                            React.createElement("div", { style:{flex:1,minWidth:0} },
                                React.createElement("div", { style:{display:"flex",alignItems:"center",gap:6,marginBottom:3} },
                                    React.createElement("span", { style:{fontSize:10,fontWeight:900,color:C.white,background:isBooking?C.ad:(isRental?"#1565C0":(isRoadside?"#DC2626":C.purple)),borderRadius:6,padding:"2px 7px"} }, isBooking?"📋 BOOKING":(isRental?"🏠 RENTAL":(isRoadside?"🚗 ROADSIDE":"📢 REQUEST"))),
                                    t.status==="closed"&&React.createElement("span", { style:{fontSize:10,fontWeight:900,color:C.red,background:"#FFEBEE",borderRadius:6,padding:"2px 7px"} }, "🔒 CLOSED")),
                                React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"} }, t.title||t.id),
                                React.createElement("div", { style:{fontSize:10,color:C.muted,marginTop:3,lineHeight:1.6} },
                                    "👤 "+(t.customer||"Customer")+(t.customerPhone?"  **********":"")+"   "+(isRental?"🏠 ":(isRoadside?"🚗 ":"👷 "))+(t.owner||t.workshopName||t.worker||(isRental?"Owner":(isRoadside?"Workshop":"Worker")))+((t.ownerPhone||t.workerPhone||t.workshopPhone)?"  **********":""))),
                            React.createElement("div", { style:{textAlign:"right",flexShrink:0} },
                                React.createElement("div", { style:{fontSize:10,color:C.muted} }, msgs.length+" msg"),
                                userMsgCount>0&&React.createElement("div", { style:{fontSize:9,fontWeight:900,color:C.white,background:C.red,borderRadius:10,padding:"2px 6px",marginTop:3} }, userMsgCount+" msg"))),
                        last
                            ? React.createElement("div", { style:{background:C.surface,borderRadius:10,padding:"8px 12px"} },
                                React.createElement("div", { style:{fontSize:9,color:C.muted,fontWeight:700,marginBottom:2} }, (last.senderRole||last.role||"user").toUpperCase()+"  ·  "+(last.time||last.trackedAt||"")),
                                React.createElement("div", { style:{fontSize:12,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"} }, last.text||""))
                            : React.createElement("div", { style:{fontSize:11,color:C.muted,fontStyle:"italic"} }, "No messages yet"));
                }));
    };

const renderAdminWorkshops = () => {
        const workshops = g8ReadWorkshops();
        const reqs = readLS("g8_roadside_requests", []);
        const updateWorkshop = (id, patch) => {
            const saved = readLS("g8_workshops", []);
            const exists = saved.some(w=>w.id===id);
            const next = exists ? saved.map(w=>w.id===id?Object.assign({},w,patch,{reviewedAt:new Date().toISOString()}):w) : [Object.assign({}, workshops.find(w=>w.id===id)||{}, patch, {reviewedAt:new Date().toISOString()}), ...saved];
            writeLS("g8_workshops", next); setTick(x=>x+1);
        };
        return React.createElement("div", { style: { padding: "12px 14px 0" } },
            React.createElement("div", { style: { fontSize: 20, fontWeight: 900, color: C.text, marginBottom: 4 } }, "🚗 Workshop Verification"),
            React.createElement("div", { style: { fontSize: 12, color: C.muted, marginBottom: 12 } }, "Verify shops before they receive Roadside Assistance live-location chats."),
            React.createElement("div", { style: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:12 } },
              React.createElement("div", { style:Object.assign({},card,{textAlign:"center",padding:10}) }, React.createElement("div",{style:{fontSize:20,fontWeight:900,color:C.ad}},workshops.length), React.createElement("div",{style:{fontSize:9,color:C.muted,fontWeight:800}},"TOTAL")),
              React.createElement("div", { style:Object.assign({},card,{textAlign:"center",padding:10}) }, React.createElement("div",{style:{fontSize:20,fontWeight:900,color:C.orange}},workshops.filter(w=>w.status==="pending").length), React.createElement("div",{style:{fontSize:9,color:C.muted,fontWeight:800}},"PENDING")),
              React.createElement("div", { style:Object.assign({},card,{textAlign:"center",padding:10}) }, React.createElement("div",{style:{fontSize:20,fontWeight:900,color:C.green}},reqs.length), React.createElement("div",{style:{fontSize:9,color:C.muted,fontWeight:800}},"ROAD REQUESTS"))),
            workshops.map(w => React.createElement("div", { key:w.id, style:Object.assign({},card,{borderLeft:"4px solid "+(w.status==="approved"?C.green:w.status==="rejected"?C.red:C.orange)}) },
              React.createElement("div", { style:{display:"flex",justifyContent:"space-between",gap:8,alignItems:"flex-start"} },
                React.createElement("div", null,
                  React.createElement("div", { style:{fontSize:15,fontWeight:900,color:C.text} }, "🚗 "+(w.shopName||"Unnamed Workshop")),
                  React.createElement("div", { style:{fontSize:11,color:C.muted,lineHeight:1.6} }, "Owner: "+(w.ownerName||"—")+" · Phone: "+(w.phone?"**********":"—")),
                  React.createElement("div", { style:{fontSize:11,color:C.muted,lineHeight:1.6} }, "Type: "+(w.type||"—")+" · Area: "+(w.area||"—")),
                  React.createElement("div", { style:{fontSize:11,color:C.muted,lineHeight:1.6} }, "Location: "+((w.location&&w.location.label)||"—"))),
                chip(w.status==="approved"?C.gbg:(w.status==="rejected"?"#FFEBEE":"#FFF8E1"), w.status==="approved"?C.green:(w.status==="rejected"?C.red:C.orange), (w.status||"draft").toUpperCase())),
              React.createElement("div", { style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:8} },
                chip("#E3F2FD", C.ad, (w.roadsideEligible!==false?"Roadside eligible":"Not roadside")),
                chip("#F3E8FF", C.purple, ((w.documents||[]).length)+" docs"),
                chip("#ECFDF5", C.green, "ETA "+(w.etaMin||"mock")+" min")),
              (w.documents||[]).length>0 && React.createElement("div", { style:{marginTop:8,display:"grid",gridTemplateColumns:"1fr 1fr",gap:6} }, (w.documents||[]).slice(0,4).map(d=>React.createElement("div",{key:d.id||d.name,style:{fontSize:10,padding:7,border:"1px solid "+C.abr,borderRadius:8,background:C.surface}},"📎 "+(d.kind||d.name)))),
              React.createElement("div", { style:{display:"flex",gap:8,marginTop:10} },
                React.createElement("button", { style:Object.assign({},btnG,{fontSize:11}), onClick:()=>{updateWorkshop(w.id,{status:"approved",roadsideEligible:true,trustBadge:"Verified Roadside"}); g8Audit("Workshop approved",{workshopId:w.id,shopName:w.shopName}); GSV4.addNotif("workers","Workshop approved",(w.shopName||"Workshop")+" can now receive Roadside Assistance requests.","✅",{workshopId:w.id});} }, "Approve"),
                React.createElement("button", { style:Object.assign({},btnR,{fontSize:11}), onClick:()=>{const reason=window.prompt("Reject reason","Documents incomplete")||"Rejected by admin"; updateWorkshop(w.id,{status:"rejected",rejectReason:reason,roadsideEligible:false}); g8Audit("Workshop rejected",{workshopId:w.id,reason});} }, "Reject"),
                React.createElement("button", { style:Object.assign({},btnP,{fontSize:11}), onClick:()=>alert("Mock contact to "+(w.shopName||"workshop")+". Phone hidden in UI for privacy.") }, "Contact"))
            )),
            reqs.length>0 && React.createElement("div", { style:{fontSize:16,fontWeight:900,color:C.text,margin:"16px 0 8px"} }, "📍 Roadside Requests"),
            reqs.slice(0,20).map(r=>React.createElement("div",{key:r.id,style:card},
              React.createElement("div",{style:{fontSize:13,fontWeight:900,color:C.text}},r.vehicle+" · "+r.problem),
              React.createElement("div",{style:{fontSize:11,color:C.muted,marginTop:4}},"Customer: "+(r.customer||"Customer")+" · Workshop: "+(r.workshopName||"—")),
              React.createElement("div",{style:{fontSize:11,color:C.muted,marginTop:4}},"Location: "+(r.location||"—")),
              React.createElement("div",{style:{fontSize:10,color:C.green,fontWeight:800,marginTop:6}},"Nearest workshops recorded for audit.")))
        );
    };

const renderUserModal = () => {
        if (!selectedUser) return null;
        const email = selectedUser.name.toLowerCase().replaceAll(" ", ".") + "@gharsewa.com";
        const isProvider = selectedUser.role === "provider";
        const history = (isProvider
            ? adminBks.filter(b => b.prov === selectedUser.name).concat([{ id: "GS-1199", cust: "Anita R.", prov: selectedUser.name, svc: selectedUser.name.includes("Ram") ? "Drain Unblocking" : "Bathroom Deep Clean", amt: 1800, status: "completed" }])
            : adminBks.filter(b => b.cust.startsWith(selectedUser.name.split(" ")[0])).concat([{ id: "GS-1188", cust: selectedUser.name, prov: "Ram B. Tamang", svc: "Electrical Wiring", amt: 1500, status: "completed" }])
        ).slice(0, 4);
        const detailRows = [["Phone", selectedUser.ph], ["Email", email], ["Role", selectedUser.role], ["Joined", selectedUser.joined], ["Status", selectedUser.status], ["Address", isProvider ? "Kathmandu service area" : "Kathmandu, Nepal"]];
        const extraRows = isProvider
            ? [["Plan", selectedUser.plan || "basic"], ["Verification", "ID verified ✅"], ["Main Service", selectedUser.name.includes("Ram") ? "Plumbing Repair" : "Home Deep Cleaning"], ["Experience", selectedUser.name.includes("Ram") ? "5 years" : "7 years"], ["Completed Jobs", Math.max(0, selectedUser.bks - 8)], ["Earnings", fmt(selectedUser.bks * 850)], ["Rating", "4.8 ⭐"]]
            : [["Total Spent", fmt(selectedUser.bks * 1200)], ["Requirements Posted", selectedUser.id === "U01" ? 3 : 1], ["Completed Bookings", Math.max(0, selectedUser.bks - 1)], ["Cancelled", selectedUser.id === "U01" ? 1 : 0], ["Loyalty Points", selectedUser.bks * 12], ["Preferred Payment", "eSewa / Khalti"], ["Rating", "4.6 ⭐"]];
        const row = ([a, b]) => React.createElement("div", { key: a, style: { display: "flex", justifyContent: "space-between", gap: 10, borderBottom: "1px solid " + C.al, padding: "8px 0", fontSize: 11 } }, React.createElement("span", { style: { color: C.muted, fontWeight: 700 } }, a), React.createElement("span", { style: { color: C.text, fontWeight: 800, textAlign: "right" } }, b));
        return React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 999, display: "flex", alignItems: "flex-end", justifyContent: "center" }, onClick: () => setSelectedUser(null) },
            React.createElement("div", { style: { width: "100%", maxWidth: 430, maxHeight: "88vh", overflowY: "auto", background: "#F0F4FF", borderRadius: "22px 22px 0 0", padding: 16, boxSizing: "border-box" }, onClick: e => e.stopPropagation() },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 } },
                    React.createElement("div", null, React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: C.text } }, selectedUser.name), React.createElement("div", { style: { fontSize: 11, color: C.muted } }, isProvider ? "Provider full history" : "Customer full history")),
                    React.createElement("button", { style: { border: "none", background: C.white, color: C.red, borderRadius: 12, padding: "8px 12px", fontWeight: 800, cursor: "pointer" }, onClick: () => setSelectedUser(null) }, "✕")),
                React.createElement("div", { style: card },
                    React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center", marginBottom: 8 } },
                        React.createElement("div", { style: { width: 54, height: 54, borderRadius: 27, background: isProvider ? C.gbg : C.al, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 } }, isProvider ? "👷" : "👤"),
                        React.createElement("div", null, React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.text } }, selectedUser.name), React.createElement("div", { style: { fontSize: 11, color: C.muted } }, selectedUser.bks + " bookings"), chip(selectedUser.status === "active" ? C.gbg : "#FFEBEE", selectedUser.status === "active" ? C.green : C.red, selectedUser.status))),
                    detailRows.map(row)),
                React.createElement("div", { style: card }, React.createElement("div", { style: { fontSize: 13, fontWeight: 900, color: C.text, marginBottom: 6 } }, isProvider ? "Provider Details" : "Customer Details"), extraRows.map(row)),
                React.createElement("div", { style: card },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 900, color: C.text, marginBottom: 6 } }, "Booking History"),
                    history.map(b => React.createElement("div", { key: b.id, style: { padding: "9px 0", borderBottom: "1px solid " + C.al } }, React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 800, color: C.text } }, React.createElement("span", null, b.id + " · " + b.svc), React.createElement("span", null, fmt(b.amt))), React.createElement("div", { style: { fontSize: 10, color: C.muted, marginTop: 2 } }, "Customer: " + b.cust + " · Provider: " + b.prov + " · " + b.status))),
                    React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { width: "100%", marginTop: 10 }), onClick: () => alert("Full report opened") }, "Generate Full Report")),
                React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 8 } }, React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { fontSize: 11 }), onClick: () => alert("Message option opened") }, "Message User"), React.createElement("button", { style: Object.assign(Object.assign({}, btnR), { fontSize: 11 }), onClick: () => { setUsers(us => us.map(x => x.id === selectedUser.id ? Object.assign(Object.assign({}, x), { status: x.status === "active" ? "banned" : "active" }) : x)); setSelectedUser(Object.assign(Object.assign({}, selectedUser), { status: selectedUser.status === "active" ? "banned" : "active" })); } }, selectedUser.status === "active" ? "Ban User" : "Unban User"))));
    };
    return (React.createElement("div", { style: { fontFamily: "system-ui,sans-serif", background: "#F0F4FF", minHeight: "100vh", maxWidth: 430, margin: "0 auto" } },
        React.createElement("div", { style: { background: `linear-gradient(135deg,${C.ad},#1976D2)`, padding: "13px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 400 } },
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
                React.createElement("span", { style: { fontSize: 22 } }, "\uD83D\uDEE1\uFE0F"),
                React.createElement("div", null,
                    React.createElement("div", { style: { fontSize: 16, fontWeight: 800, color: C.white } }, "GharSewa Admin"),
                    React.createElement("div", { style: { fontSize: 9, color: "rgba(255,255,255,.7)" } }, "Control Panel"))),
            pending.length > 0 && React.createElement("div", { style: { background: "rgba(255,165,0,.9)", borderRadius: 10, padding: "3px 10px", fontSize: 11, fontWeight: 800, color: C.white } }, "⚠️ " + pending.length)),
        React.createElement("div", { style: { paddingBottom: 82 } },
            sc === "dashboard" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 } }, [
                    [23, "Today Bookings", "📅", "#1565C0"],
                    [1247, "Total Bookings", "📋", "#2D6A4F"],
                    [pending.length, "Pending Verify", "⚠️", "#E65100"],
                    [67, "Active Providers", "👷", "#7B1FA2"],
                    [fmt(2340000), "Total GMV", "💸", "#0D47A1"],
                    [fmt(234000), "Commission", "✂️", "#1B5E20"],
                ].map(([v, l, i, col]) => (React.createElement("div", { key: l, style: { background: C.white, borderRadius: 14, padding: "12px 14px", border: "1px solid " + col + "22" } },
                    React.createElement("div", { style: { fontSize: 9, color: C.muted, fontWeight: 700, textTransform: "uppercase", marginBottom: 3 } }, i + " " + l),
                    React.createElement("div", { style: { fontSize: v.toString().length > 7 ? 12 : 16, fontWeight: 800, color: col } }, v))))),
                React.createElement("div", { style: Object.assign(Object.assign({}, card), { background: "linear-gradient(135deg,#E3F2FD,#FFFFFF)", border: "1px solid " + C.abr }) },
                    React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: C.text, marginBottom: 10 } }, "📊 Business Control Center"),
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 } }, [[users.length, "Users"], [adminBks.length, "Bookings"], [adminReqs.filter(r => r.status !== "closed").length, "Open Req"]].map(x => React.createElement("div", { key: x[1], style: { background: C.white, borderRadius: 12, padding: 9, textAlign: "center", border: "1px solid " + C.abr } }, React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.ad } }, x[0]), React.createElement("div", { style: { fontSize: 9, color: C.muted, fontWeight: 800 } }, x[1])))),
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 } },
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { fontSize: 10, padding: 9 }), onClick: () => setSc("users") }, "Manage Users"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { fontSize: 10, padding: 9 }), onClick: () => setSc("verify") }, "Verify Workers"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { fontSize: 10, padding: 9 }), onClick: () => setSc("requirements") }, "Track Req"))),
                React.createElement("div", { style: card },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 12 } }, "📈 User Growth (Last 6 Months)"),
                    React.createElement("svg", { viewBox: "0 0 340 100", style: { width: "100%", height: 100, display: "block" } },
                        [[1,"Jan",12],[2,"Feb",19],[3,"Mar",28],[4,"Apr",45],[5,"May",67],[6,"Jun",users.length||84]].map((m,i,arr)=>{
                            const x=10+i*54; const maxV=Math.max(...arr.map(a=>a[2]),1);
                            const custH=Math.max(3,Math.round((m[2]/maxV)*70));
                            const y=80-custH;
                            return React.createElement(React.Fragment,{key:m[1]},
                                React.createElement("rect",{x:x,y:y,width:18,height:custH,rx:4,fill:C.ad,opacity:0.8}),
                                React.createElement("rect",{x:x+20,y:y+Math.round(custH*0.3),width:18,height:Math.round(custH*0.7),rx:4,fill:C.green,opacity:0.8}),
                                React.createElement("text",{x:x+18,y:95,textAnchor:"middle",fontSize:8,fill:C.muted,fontFamily:"system-ui",fontWeight:"700"},m[1]));
                        })),
                    React.createElement("div",{style:{display:"flex",gap:16,fontSize:10,color:C.muted,fontWeight:700,marginTop:6}},
                        React.createElement("span",null,React.createElement("span",{style:{display:"inline-block",width:10,height:10,background:C.ad,borderRadius:2,marginRight:4}}),"Customers"),
                        React.createElement("span",null,React.createElement("span",{style:{display:"inline-block",width:10,height:10,background:C.green,borderRadius:2,marginRight:4}}),"Workers"))),
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 8 } }, "Top Services"),
                [["Plumbing Repair", "🔧", 347], ["Home Deep Cleaning", "🧹", 289], ["AC Repair", "❄️", 234], ["Electrical Wiring", "⚡", 198], ["Tile/Flooring", "🪨", 167]].map(([name, ic, cnt]) => (React.createElement("div", { key: name, style: Object.assign(Object.assign({}, card), { padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }) },
                    React.createElement("div", { style: { display: "flex", gap: 8, alignItems: "center" } },
                        React.createElement("span", { style: { fontSize: 18 } }, ic),
                        React.createElement("span", { style: { fontSize: 12, fontWeight: 700, color: C.text } }, name)),
                    React.createElement("div", { style: { display: "flex", gap: 8, alignItems: "center" } },
                        React.createElement("div", { style: { width: 50, height: 5, background: "#EEE", borderRadius: 3, overflow: "hidden" } },
                            React.createElement("div", { style: { width: (cnt / 347 * 100) + "%", height: "100%", background: C.ad, borderRadius: 3 } })),
                        React.createElement("span", { style: { fontSize: 12, fontWeight: 700, color: C.ad } }, cnt))))))),
            sc === "verify" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { fontSize: 17, fontWeight: 900, color: C.text, marginBottom: 4 } }, "Provider Verification Queue"),
                React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 12 } }, pending.length + " pending review"),
                pending.length === 0
                ? React.createElement("div", { style: { textAlign: "center", padding: "48px 0", color: C.muted } },
                    React.createElement("div", { style: { fontSize: 48 } }, "✅"),
                    React.createElement("div", { style: { fontSize: 16, fontWeight: 700, marginTop: 10 } }, "All Clear — No pending applications"))
                : pending.map(p => {
                    const docKey = "g8_worker_docs_" + (p.email || p.ph || "w");
                    let docs = {};
                    try { docs = JSON.parse(localStorage.getItem(docKey) || "{}"); } catch(e) {}
                    const DOC_LABELS = [
                        { key: "cit_front",  label: "Citizenship — Front", req: true },
                        { key: "cit_back",   label: "Citizenship — Back",  req: true },
                        { key: "selfie",     label: "Selfie / Face Photo", req: true },
                        { key: "work_cert",  label: "Work Experience Cert",req: false },
                        { key: "skill_cert", label: "Skill Certificate",   req: false },
                        { key: "passport",   label: "Passport",            req: false },
                        { key: "nat_id",     label: "National ID",         req: false },
                        { key: "licence",    label: "Driving Licence",     req: false },
                    ];
                    const uploadedKeys = Object.keys(docs);
                    const requiredUploaded = ["cit_front","cit_back","selfie"].filter(k => docs[k]).length;
                    // viewDoc, rejectReason, showRejectBox are declared in AdminShell scope
                    // they track state for the currently-interacted provider card
                    return React.createElement("div", { key: p.id, style: Object.assign({}, card, { marginBottom: 16, border: "1px solid " + C.abr }) },
                        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 } },
                            React.createElement("div", null,
                                React.createElement("div", { style: { fontSize: 15, fontWeight: 800, color: C.text } }, p.name),
                                React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "📞 " + p.ph + (p.email ? " · ✉️ " + p.email : "")),
                                React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "📅 Applied: " + p.date)),
                            chip("#FFF3E0", "#E65100", "⏳ Pending")),
                        React.createElement("div", { style: { display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" } },
                            chip(C.al, C.ad, "🔧 " + svcLbl(p.svc)),
                            chip(C.al, C.ad, "📍 " + aName(p.area)),
                            p.plan && chip("#F3E5F5", "#7B1FA2", "💳 " + (p.plan || "standard"))),
                        React.createElement("div", { style: { fontSize: 12, fontWeight: 800, color: C.text, marginBottom: 8 } },
                            "📄 Submitted Documents (" + uploadedKeys.length + " uploaded · " + requiredUploaded + "/3 required)"),
                        requiredUploaded < 3 && React.createElement("div", { style: { background: "#FFEBEE", border: "1px solid #FFCDD2", borderRadius: 10, padding: "8px 12px", marginBottom: 10, fontSize: 11, color: C.red, fontWeight: 700 } },
                            "⚠️ Missing required documents: " + ["cit_front","cit_back","selfie"].filter(k => !docs[k]).map(k => ({ cit_front:"Citizenship Front", cit_back:"Citizenship Back", selfie:"Selfie" })[k]).join(", ")),
                        uploadedKeys.length === 0 && React.createElement("div", { style: { background: "#F5F5F5", borderRadius: 10, padding: "10px 14px", marginBottom: 10, fontSize: 11, color: C.muted, textAlign: "center" } },
                            "No documents uploaded yet. Worker must upload from their Verification tab."),
                        DOC_LABELS.filter(d => docs[d.key]).map(d => React.createElement("div", { key: d.key, style: { display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid " + C.surface } },
                            docs[d.key].url && docs[d.key].url.startsWith("data:image")
                                ? React.createElement("img", { src: docs[d.key].url, style: { width: 52, height: 52, objectFit: "cover", borderRadius: 8, border: "1px solid " + C.border, flexShrink: 0, cursor: "pointer" }, onClick: () => setViewDoc(docs[d.key]) })
                                : React.createElement("div", { style: { width: 52, height: 52, borderRadius: 8, background: "#E3F2FD", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 } }, "📄"),
                            React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                                React.createElement("div", { style: { fontSize: 12, fontWeight: 800, color: C.text } }, d.label + (d.req ? " ★" : "")),
                                React.createElement("div", { style: { fontSize: 10, color: C.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, docs[d.key].name),
                                React.createElement("div", { style: { fontSize: 9, color: C.muted } }, "Uploaded: " + docs[d.key].savedAt)),
                            React.createElement("button", { style: { border: "1px solid " + C.ad, background: C.white, color: C.ad, borderRadius: 7, padding: "4px 10px", fontSize: 10, fontWeight: 800, cursor: "pointer" },
                                onClick: () => setViewDoc(docs[d.key]) }, "View"))),
                        viewDoc && React.createElement("div", { style: { position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,.85)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 },
                            onClick: () => setViewDoc(null) },
                            React.createElement("div", { style: { position: "relative", maxWidth: 400, width: "100%" }, onClick: e => e.stopPropagation() },
                                React.createElement("button", { style: { position: "absolute", top: -36, right: 0, background: "rgba(255,255,255,.2)", border: "none", color: "#fff", borderRadius: 8, padding: "4px 10px", fontSize: 13, cursor: "pointer", fontWeight: 800 }, onClick: () => setViewDoc(null) }, "✕ Close"),
                                viewDoc.url && viewDoc.url.startsWith("data:image")
                                    ? React.createElement("img", { src: viewDoc.url, style: { width: "100%", borderRadius: 12, maxHeight: "70vh", objectFit: "contain" } })
                                    : React.createElement("div", { style: { background: C.white, borderRadius: 12, padding: 20, textAlign: "center" } },
                                        React.createElement("div", { style: { fontSize: 48, marginBottom: 8 } }, "📄"),
                                        React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, viewDoc.name),
                                        React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 6 } }, "PDF document — cannot preview in demo")))),
                        React.createElement("div", { style: { marginTop: 12, paddingTop: 12, borderTop: "1px solid " + C.surface } },
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 800, color: C.text, marginBottom: 8 } }, "Admin Decision"),
                            showRejectBox && React.createElement("div", { style: { marginBottom: 8 } },
                                React.createElement("textarea", { style: { width: "100%", border: "1px solid #FFCDD2", borderRadius: 10, padding: "8px 10px", fontSize: 12, fontFamily: "inherit", outline: "none", minHeight: 60, resize: "vertical", color: C.red, boxSizing: "border-box" },
                                    placeholder: "Reason for rejection (will be shown to worker)...",
                                    value: rejectReason, onChange: e => setRejectReason(e.target.value) })),
                            React.createElement("div", { style: { display: "flex", gap: 8 } },
                                React.createElement("button", { style: btnR, onClick: () => { if (!showRejectBox) { setShowRejectBox(true); return; } rejectWorker(p); } },
                                    showRejectBox ? "✕ Confirm Reject" : "✕ Reject"),
                                showRejectBox && React.createElement("button", { style: Object.assign({}, btnS, { flex: 1 }), onClick: () => { setShowRejectBox(false); setRejectReason(""); } }, "Cancel"),
                                React.createElement("button", { style: Object.assign({}, btnG, { flex: 2, opacity: requiredUploaded >= 3 ? 1 : 0.5 }),
                                    onClick: () => { if (requiredUploaded < 3) { alert("Worker has not uploaded all required documents yet. You can approve anyway, but it is not recommended."); } approveWorker(p); } },
                                    requiredUploaded >= 3 ? "✅ Approve & Activate Account" : "⚠️ Approve Anyway (docs incomplete)"))));
                }))),
            sc === "workshops" && renderAdminWorkshops(),
            sc === "bookings" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 } },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, adminBks.length + " bookings"),
                    React.createElement("div", { style: { display: "flex", gap: 6 } },
                        React.createElement("button", { style: { border: "1px solid " + C.ad, background: C.white, color: C.ad, borderRadius: 8, padding: "5px 10px", fontSize: 10, fontWeight: 800, cursor: "pointer" }, onClick: () => { const rows = ["Booking ID,Customer,Provider,Service,Amount,Status", ...adminBks.map(b=>`${b.id},${b.cust},${b.prov},${b.svc},${b.amt},${b.status}`)]; const blob=new Blob([rows.join("\n")],{type:"text/csv"}); const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="bookings-"+new Date().toISOString().slice(0,10)+".csv"; a.click(); } }, "⬇ Export"),
                        React.createElement("button", { style: { border: "1px solid #FFCDD2", background: "#FFEBEE", color: C.red, borderRadius: 8, padding: "5px 10px", fontSize: 10, fontWeight: 800, cursor: "pointer" }, onClick: () => { if(window.confirm("Cancel all pending bookings?")) setAdminBks(bs=>bs.map(b=>b.status==="upcoming"?Object.assign({},b,{status:"cancelled"}):b)); } }, "Cancel Pending"))),
                adminBks.map(b => {
                const sc2 = S_COL[b.status] || ["#F3F4F6", "#6B7280"];
                const open = (selBk === null || selBk === void 0 ? void 0 : selBk.id) === b.id;
                return (React.createElement("div", { key: b.id, style: card, onClick: () => setSelBk(open ? null : b) },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 5 } },
                        React.createElement("span", { style: { fontSize: 10, color: C.muted, fontWeight: 700 } }, b.id),
                        chip(sc2[0], sc2[1], (S_ICN[b.status] || "📋") + " " + (S_LBL[b.status] || b.status))),
                    React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: C.text } }, b.svc),
                    React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "👤 " + b.cust + " · 👷 " + b.prov),
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginTop: 6 } },
                        React.createElement("span", { style: { fontSize: 14, fontWeight: 800, color: C.ad } }, fmt(b.amt)),
                        React.createElement("span", { style: { fontSize: 11, color: C.green } }, fmt(b.comm) + " comm")),
                    open && React.createElement("div", { style: { marginTop: 10, paddingTop: 10, borderTop: "1px solid " + C.al, display: "flex", gap: 8 } },
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { fontSize: 11 }) }, "Force Complete"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnR), { fontSize: 11 }) }, "Flag Issue"))));
            }))),
            sc === "requirements" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: C.text, marginBottom: 10 } }, "Customer Requirements"),
                adminReqs.length === 0 ? React.createElement("div", { style: Object.assign(Object.assign({}, card), { textAlign: "center", color: C.muted, padding: 30 }) }, "No posted requirements yet.") : adminReqs.map(r => React.createElement("div", { key: r.id || r.createdAt, style: card },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 } }, React.createElement("b", { style: { color: C.text } }, r.id || "REQ"), chip(C.gbg, C.green, r.status || "open")),
                    React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: C.text } }, "🔧 " + (r.service || "service")),
                    React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 4 } }, "👤 " + (r.customer || "Customer") + " · 📍 " + (r.location || "Kathmandu") + " · 💰 " + fmt(Number(r.budget || 0))),
                    React.createElement("p", { style: { fontSize: 12, color: C.text, lineHeight: 1.45 } }, r.description || "No description"),
                    (r.offers && r.offers.length > 0) && React.createElement("div", { style: { background: "#F9FAFB", borderRadius: 10, padding: 9, fontSize: 11, color: C.text, marginBottom: 8 } }, "💬 " + r.offers.length + " worker offer(s) received" + (r.assignedWorker ? " · Assigned to " + r.assignedWorker : "")),
                    r.image && React.createElement("img", { src: r.image, style: { width: "100%", maxHeight: 170, objectFit: "cover", borderRadius: 12, border: "1px solid " + C.abr, marginBottom: 8 } }),
                    React.createElement("div", { style: { display: "flex", gap: 8 } }, React.createElement("button", { style: btnP, onClick: () => alert("Customer: " + (r.customer || "Customer")) }, "View Customer"), React.createElement("button", { style: btnR, onClick: () => { const next = adminReqs.map(x => x.id === r.id ? Object.assign({}, x, { status: "closed" }) : x); setAdminReqs(next); writeLS("g8_requirements", next); } }, "Close"))
                )))),
            sc === "chats" && renderAdminChats(),
            sc === "reviews" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: Object.assign(Object.assign({}, card), { background: "#FFF8E1", border: "1px solid #FFE0B2" }) },
                    React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.text } }, "⭐ Review Center"),
                    React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 3 } }, "Customer reviews for completed verified services only. Worker-to-customer reviews are not enabled.")),
                g8ReadAllReviews().length === 0
                    ? React.createElement("div", { style: Object.assign(Object.assign({}, card), { textAlign: "center", padding: 35, color: C.muted }) }, "No submitted reviews yet.")
                    : g8ReadAllReviews().map(r => React.createElement("div", { key: r.id, style: card },
                        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 6 } },
                            React.createElement("span", { style: { fontSize: 10, color: C.muted, fontWeight: 800 } }, r.id + " · " + (r.bookingId || "service")),
                            chip(C.gbg, C.green, r.label || "Verified Service")),
                        React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: C.text } }, "👤 " + (r.customerName || "Customer") + " → 👷 " + (r.workerName || "Worker/Provider")),
                        React.createElement("div", { style: { fontSize: 22, margin: "6px 0" } }, [1,2,3,4,5].map(n => React.createElement("span", { key: n, style: { opacity: n <= Number(r.rating || 0) ? 1 : .25 } }, "⭐"))),
                        (r.tags && r.tags.length > 0) && React.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 } }, r.tags.map(t => chip("#F3F4F6", C.text, t))),
                        React.createElement("div", { style: { fontSize: 12, color: C.text, lineHeight: 1.5, background: "#F9FAFB", borderRadius: 12, padding: 10 } }, r.comment || r.text || "No written comment"),
                        (r.photos && r.photos.length > 0) && React.createElement("div", { style: { display: "flex", gap: 8, overflowX: "auto", marginTop: 8 } }, r.photos.map((ph,i) => React.createElement("img", { key: i, src: ph, style: { width: 72, height: 58, objectFit: "cover", borderRadius: 10, border: "1px solid " + C.border } }))),
                        React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 10 } },
                            React.createElement("button", { style: Object.assign(Object.assign({}, btnG), { fontSize: 11 }), onClick: () => alert("Review approved / visible on worker profile in mock.") }, "Approve"),
                            React.createElement("button", { style: Object.assign(Object.assign({}, btnR), { fontSize: 11 }), onClick: () => alert("Review hidden in mock admin view.") }, "Hide/Flag"))
                    ))
            )),
            sc === "disputes" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: Object.assign(Object.assign({}, card), { background: "#FFF8E1", border: "1px solid #FFE0B2" }) },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 } },
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.text } }, "⚖️ Dispute Center"),
                            React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 3 } }, "Directly review customer vs worker problems and take action.")),
                        chip("#FFEBEE", C.red, disputes.filter(d => d.status === "open").length + " open"))),
                disputes.map(d => (React.createElement("div", { key: d.id, style: Object.assign(Object.assign({}, card), { border: "1px solid " + (d.status === "open" ? "#FFCDD2" : C.gbr) }) },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 6 } },
                        React.createElement("span", { style: { fontSize: 10, color: C.muted, fontWeight: 800 } }, d.id + " · " + d.bkId),
                        chip(d.status === "open" ? "#FFEBEE" : C.gbg, d.status === "open" ? C.red : C.green, d.status === "open" ? "⚠️ Open" : "✅ Resolved")),
                    React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: C.text, marginBottom: 8 } }, d.reason),
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 } },
                        React.createElement("div", { style: { background: C.al, borderRadius: 12, padding: 10 } },
                            React.createElement("div", { style: { fontSize: 10, color: C.muted, fontWeight: 800 } }, "CUSTOMER"),
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text } }, "👤 " + d.cust),
                            React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "📞 " + (d.custPh || "9840000000"))),
                        React.createElement("div", { style: { background: C.gbg, borderRadius: 12, padding: 10 } },
                            React.createElement("div", { style: { fontSize: 10, color: C.muted, fontWeight: 800 } }, "WORKER"),
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text } }, "👷 " + d.prov),
                            React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "📞 " + (d.provPh || "9850000000")))),
                    React.createElement("div", { style: { fontSize: 11, color: C.muted, lineHeight: 1.5 } },
                        React.createElement("b", null, "Service: "), d.service || "Service Booking", " · ", React.createElement("b", null, "Amount: "), fmt(d.amt), " · ", React.createElement("b", null, "Priority: "), d.priority || "medium"),
                    React.createElement("div", { style: { marginTop: 8, background: "#EEF2FF", borderRadius: 12, padding: 10, fontSize: 10, color: "#3730A3", lineHeight: 1.55 } },
                        React.createElement("div", { style: { fontWeight: 900, marginBottom: 4 } }, "🔒 Admin-only full details"),
                        React.createElement("div", null, "Customer: ", ((d.customerDetails && d.customerDetails.name) || d.cust || "Customer"), " · Phone: ", ((d.customerDetails && d.customerDetails.phone) || d.custPh || "not provided"), " · Address: ", ((d.customerDetails && d.customerDetails.address) || "not provided")),
                        React.createElement("div", null, "Worker/Provider: ", ((d.workerDetails && d.workerDetails.name) || d.prov || "Worker"), " · Phone: ", ((d.workerDetails && d.workerDetails.phone) || d.provPh || "not provided"), " · Address: ", ((d.workerDetails && d.workerDetails.address) || "not provided")),
                        React.createElement("div", null, "Stage: ", d.disputeType || d.stage || "Dispute", " · Reported by: ", d.reportedByRole || "customer", " · Against: ", d.againstRole || "worker/provider")),
                    React.createElement("div", { style: { marginTop: 8, background: "#F9FAFB", borderRadius: 12, padding: 10, fontSize: 11, color: C.text } },
                        React.createElement("div", null, React.createElement("b", null, "Customer says: "), d.custIssue || d.reason),
                        React.createElement("div", { style: { marginTop: 5 } }, React.createElement("b", null, "Worker says: "), d.workerReply || "No reply yet"),
                        React.createElement("div", { style: { marginTop: 5 } }, React.createElement("b", null, "Requested action: "), d.requestedAction || "Admin review"),
                        React.createElement("div", { style: { marginTop: 5 } }, React.createElement("b", null, "Evidence: "), d.evidence || "No evidence uploaded")),
                    d.note && React.createElement("div", { style: { fontSize: 11, color: C.green, marginTop: 8, fontWeight: 800 } }, "✅ Admin Decision: " + d.note),
                    d.status === "open" && (selDsp === null || selDsp === void 0 ? void 0 : selDsp.id) !== d.id && React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 } },
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { fontSize: 11 }), onClick: () => alert("Calling customer: " + (d.custPh || "9840000000")) }, "Call Customer"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { fontSize: 11 }), onClick: () => alert("Calling worker: " + (d.provPh || "9850000000")) }, "Call Worker"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnG), { fontSize: 11 }), onClick: () => alert("Message thread opened for " + d.cust + " and " + d.prov) }, "Message Both"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnR), { fontSize: 11 }), onClick: () => setSelDsp(d) }, "Resolve Case")),
                    d.status === "open" && (selDsp === null || selDsp === void 0 ? void 0 : selDsp.id) === d.id && React.createElement("div", { style: { marginTop: 10, paddingTop: 10, borderTop: "1px solid " + C.al } },
                        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 10 } },
                            [["Full Refund", 100], ["50% Refund", 50], ["No Refund", 0]].map(([label, pct]) => React.createElement("button", { key: label, style: { border: "1px solid " + (refundState[d.id] === pct ? C.ad : C.abr), background: refundState[d.id] === pct ? C.ad : C.white, color: refundState[d.id] === pct ? C.white : C.text, borderRadius: 9, padding: "8px 4px", fontSize: 10, fontWeight: 800, cursor: "pointer" }, onClick: () => setRefundState(rs => Object.assign(Object.assign({}, rs), { [d.id]: pct })) }, label + (pct > 0 ? " (" + fmt(Math.round(d.amt * pct / 100)) + ")" : "")))),
                        React.createElement("textarea", { style: Object.assign(Object.assign({}, inp), { minHeight: 70, resize: "vertical", marginBottom: 8 }), placeholder: "Write admin decision, refund note, warning, or next action...", value: resNote, onChange: e => setResNote(e.target.value) }),
                        React.createElement("div", { style: { display: "flex", gap: 8 } },
                            React.createElement("button", { style: Object.assign(Object.assign({}, btnR), { fontSize: 11 }), onClick: () => { setSelDsp(null); setResNote(""); } }, "Cancel"),
                            React.createElement("button", { style: Object.assign(Object.assign({}, btnG), { fontSize: 11 }), onClick: () => { const pct = refundState[d.id] ?? 0; const refundAmt = Math.round(d.amt * pct / 100); const refundNote = resNote || ("Resolved by admin. " + (pct > 0 ? fmt(refundAmt) + " refund issued to customer." : "No refund issued.")); setDisputes(ds => { const updated = ds.map(x => x.id === d.id ? Object.assign(Object.assign({}, x), { status: "resolved", note: refundNote, refundPct: pct, refundAmt, resolvedAt: new Date().toISOString() }) : x); writeLS("g8_dsp", updated); writeLS("g8_admin_disputes", updated); return updated; }); setSelDsp(null); setResNote(""); } }, "✅ Resolve" + (refundState[d.id] > 0 ? " + Issue Refund" : ""))))))))),
            sc === "revenue" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 12 } }, [[fmt(2340000), "Total GMV", "#0D47A1"], [fmt(234000), "Commission", "#1B5E20"], [fmt(89000), "Sub Revenue", "#7B1FA2"]].map(([v, l, col]) => (React.createElement("div", { key: l, style: { flex: 1, background: C.white, borderRadius: 12, padding: "10px 8px", textAlign: "center", border: "1px solid " + col + "33" } }, React.createElement("div", { style: { fontSize: 8, color: C.muted, fontWeight: 700, textTransform: "uppercase" } }, l), React.createElement("div", { style: { fontSize: 11, fontWeight: 800, color: col, marginTop: 3 } }, v))))),
                React.createElement("div", { style: card },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 } },
                        React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, "Monthly Revenue Chart"),
                        React.createElement("button", { style: { border: "1px solid " + C.ad, background: C.white, color: C.ad, borderRadius: 10, padding: "6px 12px", fontSize: 11, fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }, onClick: () => { const rows = ["Month,GMV (NPR),Commission (NPR),Sub Revenue (NPR)", ...revenue.map(r=>`${r.m},${Math.round(r.gmv/100)},${Math.round(r.comm/100)},${Math.round(r.gmv*0.038/100)}`)]; const blob = new Blob([rows.join("\n")], {type:"text/csv"}); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "gharsewa-revenue-" + new Date().toISOString().slice(0,7) + ".csv"; a.click(); } }, "⬇ Export CSV")),
                    React.createElement("svg", { viewBox: "0 0 370 160", style: { width: "100%", height: 160, display: "block" } },
                        revenue.map((r, i) => { const x = 8 + i * 59; const maxV = 234000; const barH = Math.max(4, Math.round((r.gmv / maxV) * 110)); const commH = Math.max(2, Math.round((r.comm / maxV) * 110)); const y = 130 - barH; const yC = 130 - commH; return React.createElement(React.Fragment, { key: r.m }, React.createElement("rect", { x: x, y: y, width: 22, height: barH, rx: 4, fill: "#1565C0", opacity: 0.85 }), React.createElement("rect", { x: x + 24, y: yC, width: 22, height: commH, rx: 4, fill: "#2E7D32", opacity: 0.85 }), React.createElement("text", { x: x + 23, y: 148, textAnchor: "middle", fontSize: 9, fill: C.muted, fontFamily: "system-ui,sans-serif", fontWeight: "700" }, r.m), React.createElement("text", { x: x + 11, y: Math.max(y - 2, 10), textAnchor: "middle", fontSize: 7, fill: "#1565C0", fontFamily: "system-ui,sans-serif", fontWeight: "800" }, (r.gmv/100000).toFixed(1) + "L")); })),
                    React.createElement("div", { style: { display: "flex", gap: 16, marginTop: 8, fontSize: 10, color: C.muted, fontWeight: 700 } }, React.createElement("span", null, React.createElement("span", { style: { display: "inline-block", width: 10, height: 10, background: "#1565C0", borderRadius: 2, marginRight: 4 } }), "GMV (NPR)"), React.createElement("span", null, React.createElement("span", { style: { display: "inline-block", width: 10, height: 10, background: "#2E7D32", borderRadius: 2, marginRight: 4 } }), "Commission"))),
                React.createElement("div", { style: card },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Monthly Breakdown"),
                    React.createElement("div", { style: { overflowX: "auto" } },
                        React.createElement("table", { style: { width: "100%", borderCollapse: "collapse", fontSize: 11 } },
                            React.createElement("thead", null, React.createElement("tr", null, ["Month","GMV","Comm","Sub Rev","Total Revenue"].map(h => React.createElement("th", { key: h, style: { textAlign: "left", padding: "6px 4px", color: C.muted, fontWeight: 800, borderBottom: "1px solid " + C.abr, whiteSpace: "nowrap" } }, h)))),
                            React.createElement("tbody", null, revenue.map(r => React.createElement("tr", { key: r.m }, React.createElement("td", { style: { padding: "7px 4px", fontWeight: 700, color: C.text } }, r.m), React.createElement("td", { style: { padding: "7px 4px", color: "#1565C0", fontWeight: 700 } }, fmt(r.gmv)), React.createElement("td", { style: { padding: "7px 4px", color: "#2E7D32", fontWeight: 700 } }, fmt(r.comm)), React.createElement("td", { style: { padding: "7px 4px", color: C.purple, fontWeight: 700 } }, fmt(Math.round(r.gmv*0.038))), React.createElement("td", { style: { padding: "7px 4px", fontWeight: 900, color: C.ad } }, fmt(r.comm + Math.round(r.gmv*0.038))))))))))),
                React.createElement("button", { style: { width: "100%", border: "none", background: C.ad, color: C.white, borderRadius: 14, padding: "13px 0", fontWeight: 900, fontSize: 13, cursor: "pointer", fontFamily: "inherit", marginBottom: 14 }, onClick: () => { const completed = adminBks.filter(b => b.status === "completed"); const rows = ["Booking ID,Customer,Provider,Service,Amount (NPR),Commission (NPR),Status", ...completed.map(b=>`${b.id},${b.cust},${b.prov},${b.svc},${b.amt},${b.comm},${b.status}`)]; const blob = new Blob([rows.join("\n")], {type:"text/csv"}); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "gharsewa-report-" + new Date().toISOString().slice(0,10) + ".csv"; a.click(); } }, "⬇ Export Full Bookings Report (CSV)"),
            sc === "subs" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { fontSize: 17, fontWeight: 900, color: C.text, marginBottom: 4 } }, "Admin Subscriptions"),
                React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 12 } }, "See every worker plan, expiry date and subscription revenue."),
                (()=>{ const hidden = PROVIDERS.filter(p => !isSubActive(getProviderSub(p.id))); const featured = PROVIDERS.filter(p => getProviderSub(p.id).plan === "premium" && isSubActive(getProviderSub(p.id)));
                return hidden.length > 0 && React.createElement("div", { style: Object.assign(Object.assign({}, card), { background: "#FFEBEE", border: "1px solid #FFCDD2", marginBottom: 12 }) },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 900, color: C.red, marginBottom: 6 } }, "🚫 " + hidden.length + " Provider(s) Hidden — Subscription Enforcement Active"),
                    React.createElement("div", { style: { fontSize: 11, color: C.red, marginBottom: 8 } }, "These providers are excluded from customer search/booking because their subscription is expired:"),
                    hidden.map(p => React.createElement("div", { key: p.id, style: { display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: 11, color: C.red, borderTop: "1px solid #FFCDD2" } },
                        React.createElement("span", null, p.name), React.createElement("span", { style: { fontWeight: 800 } }, getProviderSub(p.id).expires))),
                    React.createElement("div", { style: { fontSize: 10, color: C.red, marginTop: 8, fontStyle: "italic" } }, "⭐ " + featured.length + " Premium-plan provider(s) are currently boosted to the top of search results."));
                })(),
                React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 } },
                    React.createElement("div", { style: Object.assign(Object.assign({}, card), { textAlign: "center", background: C.al }) },
                        React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: C.ad } }, users.filter(u => u.role === "provider" && (u.subStatus || "active") === "active").length),
                        React.createElement("div", { style: { fontSize: 10, color: C.muted, fontWeight: 700 } }, "Active Subs")),
                    React.createElement("div", { style: Object.assign(Object.assign({}, card), { textAlign: "center", background: C.pbg }) },
                        React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: C.purple } }, fmt(users.filter(u => u.role === "provider").reduce((sum,u)=> sum + planInfo(u.plan).price, 0))),
                        React.createElement("div", { style: { fontSize: 10, color: C.muted, fontWeight: 700 } }, "Monthly Sub Revenue"))),
                React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 12 } },
                    React.createElement("input", { style: Object.assign(Object.assign({}, inp), { flex: 1, marginBottom: 0 }), placeholder: "Search subscription by name or phone...", value: subSearch, onChange: e => setSubSearch(e.target.value) }),
                    subSearch && React.createElement("button", { style: Object.assign(Object.assign({}, btnR), { width: 74, fontSize: 10 }), onClick: () => setSubSearch("") }, "Clear")),
                users.filter(u => u.role === "provider" && (!subSearch || (u.name || "").toLowerCase().includes(subSearch.toLowerCase()) || String(u.ph || "").includes(subSearch))).length === 0 && React.createElement("div", { style: Object.assign(Object.assign({}, card), { textAlign: "center", color: C.muted, fontSize: 12 }) }, "No subscription found for this name or phone."),
                users.filter(u => u.role === "provider" && (!subSearch || (u.name || "").toLowerCase().includes(subSearch.toLowerCase()) || String(u.ph || "").includes(subSearch))).map(u => { const pi = planInfo(u.plan); const dl = daysLeft(u.subExpires || addDaysISO(30)); return React.createElement("div", { key: u.id, style: card },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 } },
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: C.text } }, u.name),
                            React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "📞 " + u.ph + " · " + u.bks + " bookings"),
                            React.createElement("div", { style: { fontSize: 10, color: C.muted, marginTop: 3 } }, "Expires: " + (u.subExpires || "—") + " · " + dl + " days left")),
                        React.createElement("div", { style: { textAlign: "right" } },
                            chip(C.al, C.ad, pi.name + " · " + fmt(pi.price)),
                            React.createElement("div", { style: { marginTop: 5 } }, chip(dl <= 0 ? "#FFEBEE" : C.gbg, dl <= 0 ? C.red : C.green, dl <= 0 ? "Expired" : "Active")))),
                    React.createElement("div", { style: { display: "flex", gap: 6, marginTop: 10 } }, PLANS.map(pl => React.createElement("button", { key: pl.id, style: { flex: 1, border: "1px solid " + (u.plan === pl.id ? pl.color : C.abr), background: u.plan === pl.id ? pl.color : C.white, color: u.plan === pl.id ? C.white : C.text, borderRadius: 9, padding: "7px 4px", fontSize: 9, fontWeight: 800, cursor: "pointer" }, onClick: () => setUsers(us => us.map(x => x.id === u.id ? Object.assign(Object.assign({}, x), { plan: pl.id, subStatus: "active", subExpires: addDaysISO(30) }) : x)) }, pl.name)))); }))),
            sc === "users" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 12 } }, [[users.filter(u=>u.role==="customer").length,"Customers","👤"],[users.filter(u=>u.role==="provider").length,"Workers","👷"],[users.filter(u=>u.status==="banned").length,"Banned","🚫"]].map(x => React.createElement("div", { key: x[1], style: { background: C.white, borderRadius: 14, padding: 10, textAlign: "center", border: "1px solid " + C.abr } }, React.createElement("div", { style: { fontSize: 20 } }, x[2]), React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.ad } }, x[0]), React.createElement("div", { style: { fontSize: 9, color: C.muted, fontWeight: 800 } }, x[1])))),
                React.createElement("input", { style: Object.assign(Object.assign({}, inp), { marginBottom: 12 }), placeholder: "Search by name or phone...", value: userSearch, onChange: e => setUserSearch(e.target.value) }),
                users.filter(u => !userSearch || u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.ph.includes(userSearch)).map(u => (React.createElement("div", { key: u.id, style: Object.assign(Object.assign({}, card), { border: "1px solid " + (u.status === "banned" ? "#FFCDD2" : C.abr) }) },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" } },
                        React.createElement("div", { style: { display: "flex", gap: 10, alignItems: "center" } },
                            React.createElement("div", { style: { width: 38, height: 38, borderRadius: 19, background: u.role === "provider" ? C.gbg : C.al, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 } }, u.role === "provider" ? "👷" : "👤"),
                            React.createElement("div", null,
                                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, u.name),
                                React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "📞 " + u.ph + " · " + u.role),
                                u.plan && chip(C.al, C.ad, u.plan))),
                        React.createElement("div", { style: { textAlign: "right" } },
                            React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: C.ad } }, u.bks + " bookings"),
                            chip(u.status === "active" ? C.gbg : "#FFEBEE", u.status === "active" ? C.green : C.red, u.status))),
                    React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 10 } },
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { fontSize: 11 }), onClick: () => setSelectedUser(u) }, "View History"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, btnR), { fontSize: 11 }), onClick: () => setUsers(us => us.map(x => x.id === u.id ? Object.assign(Object.assign({}, x), { status: x.status === "active" ? "banned" : "active" }) : x)) }, u.status === "active" ? "Ban User" : "Unban"))))),
                renderUserModal())),
            sc === "payouts" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("h2", { style: { margin: "0 0 4px", fontSize: 22, color: C.text } }, "Payout Requests"),
                React.createElement("div", { style: { color: C.muted, fontSize: 13, marginBottom: 12 } }, adminPayouts.filter(p=>p.status==="requested").length + " pending · " + adminPayouts.filter(p=>p.status==="paid").length + " paid"),
                adminPayouts.length === 0
                  ? React.createElement("div", { style: Object.assign(Object.assign({}, card), { textAlign: "center", padding: 50, color: C.muted }) }, React.createElement("div", { style: { fontSize: 44 } }, "💸"), React.createElement("div", null, "No payout requests yet"))
                  : adminPayouts.map(p => React.createElement("div", { key: p.id, style: Object.assign(Object.assign({}, card), { borderLeft: "4px solid " + (p.status==="paid"?C.green:p.status==="approved"?"#4CAF50":p.status==="rejected"?C.red:C.orange) }) },
                      React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 } },
                          React.createElement("div", null,
                              React.createElement("div", { style: { fontWeight: 900, fontSize: 16, color: C.text } }, p.workerName || "Worker"),
                              React.createElement("div", { style: { fontSize: 12, color: C.muted } }, p.workerPhone + " · " + (p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "")),
                              React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: C.ad, marginTop: 4 } }, fmt(p.amount))),
                          React.createElement("span", { style: { background: p.status==="paid"?C.gbg:p.status==="approved"?"#E8F5E9":p.status==="rejected"?"#FFEBEE":"#FFF8E1", color: p.status==="paid"?C.green:p.status==="approved"?C.green:p.status==="rejected"?C.red:"#F57F17", borderRadius: 8, padding: "3px 10px", fontSize: 11, fontWeight: 900 } }, p.status || "requested")),
                      p.status === "requested" && React.createElement("div", { style: { display: "flex", gap: 8 } },
                          React.createElement("button", { style: btnG, onClick: () => { const all=readLS("g8_payout_requests",[]); writeLS("g8_payout_requests",all.map(x=>x.id===p.id?Object.assign({},x,{status:"approved"}):x)); setAdminPayouts(readLS("g8_payout_requests",[])); } }, "Approve"),
                          React.createElement("button", { style: btnP, onClick: () => { const all=readLS("g8_payout_requests",[]); writeLS("g8_payout_requests",all.map(x=>x.id===p.id?Object.assign({},x,{status:"paid"}):x)); setAdminPayouts(readLS("g8_payout_requests",[])); } }, "Mark Paid"),
                          React.createElement("button", { style: btnR, onClick: () => { const all=readLS("g8_payout_requests",[]); writeLS("g8_payout_requests",all.map(x=>x.id===p.id?Object.assign({},x,{status:"rejected"}):x)); setAdminPayouts(readLS("g8_payout_requests",[])); } }, "Reject")),
                      p.status === "approved" && React.createElement("button", { style: Object.assign(Object.assign({}, btnG), { width: "100%" }), onClick: () => { const all=readLS("g8_payout_requests",[]); writeLS("g8_payout_requests",all.map(x=>x.id===p.id?Object.assign({},x,{status:"paid"}):x)); setAdminPayouts(readLS("g8_payout_requests",[])); } }, "✅ Mark as Paid"))))),
            sc === "categories" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 } },
                    React.createElement("h2", { style: { margin: 0, fontSize: 20, color: C.text } }, "Service Categories"),
                    React.createElement("span", { style: { fontSize: 11, color: C.muted } }, adminCats.length + " categories")),
                adminCats.map((cat, idx) => React.createElement("div", { key: cat.id, style: Object.assign(Object.assign({}, card), { border: "1px solid " + (cat.active ? C.abr : "#FFCDD2"), opacity: cat.active ? 1 : 0.6 }) },
                    React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
                        React.createElement("div", { style: { fontSize: 28 } }, cat.icon),
                        React.createElement("div", { style: { flex: 1 } },
                            editCatId === cat.id
                            ? React.createElement("div", null,
                                React.createElement("input", { style: Object.assign(Object.assign({}, inp), { marginBottom: 6, fontSize: 12 }), value: cat.name, onChange: e => setAdminCats(cs => cs.map(c => c.id === cat.id ? Object.assign(Object.assign({}, c), { name: e.target.value }) : c)) }),
                                React.createElement("input", { style: Object.assign(Object.assign({}, inp), { marginBottom: 6, fontSize: 12 }), placeholder: "Icon emoji", value: cat.icon, onChange: e => setAdminCats(cs => cs.map(c => c.id === cat.id ? Object.assign(Object.assign({}, c), { icon: e.target.value }) : c)) }),
                                React.createElement("div", { style: { display: "flex", gap: 8 } },
                                    React.createElement("input", { style: Object.assign(Object.assign({}, inp), { fontSize: 12 }), type: "number", placeholder: "Min booking (NPR)", value: cat.minAmt, onChange: e => setAdminCats(cs => cs.map(c => c.id === cat.id ? Object.assign(Object.assign({}, c), { minAmt: Number(e.target.value) }) : c)) }),
                                    React.createElement("button", { style: Object.assign(Object.assign({}, btnG), { width: 80, fontSize: 11 }), onClick: () => setEditCatId(null) }, "✅ Save")))
                            : React.createElement("div", null,
                                React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: C.text } }, cat.name),
                                React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "Min: NPR " + cat.minAmt + " · Order: " + cat.order)),
                        React.createElement("div", { style: { display: "flex", gap: 6 } },
                            React.createElement("button", { style: { border: "1px solid " + C.ad, background: C.white, color: C.ad, borderRadius: 8, padding: "5px 10px", fontSize: 10, fontWeight: 800, cursor: "pointer" }, onClick: () => setEditCatId(editCatId === cat.id ? null : cat.id) }, editCatId === cat.id ? "Cancel" : "Edit"),
                            React.createElement("button", { style: { border: "none", background: cat.active ? "#FFEBEE" : C.gbg, color: cat.active ? C.red : C.green, borderRadius: 8, padding: "5px 10px", fontSize: 10, fontWeight: 800, cursor: "pointer" }, onClick: () => setAdminCats(cs => cs.map(c => c.id === cat.id ? Object.assign(Object.assign({}, c), { active: !c.active }) : c)) }, cat.active ? "Hide" : "Show"),
                            idx > 0 && React.createElement("button", { style: { border: "1px solid " + C.abr, background: C.white, color: C.muted, borderRadius: 8, padding: "5px 8px", fontSize: 10, cursor: "pointer" }, onClick: () => setAdminCats(cs => { const a=[...cs]; [a[idx-1],a[idx]]=[a[idx],a[idx-1]]; return a.map((c,i)=>Object.assign(Object.assign({},c),{order:i+1})); }) }, "↑"))))),
                React.createElement("div", { style: Object.assign(Object.assign({}, card), { background: C.al, marginTop: 8 }) },
                    React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.ad, marginBottom: 10 } }, "Add New Category"),
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "60px 1fr", gap: 8, marginBottom: 8 } },
                        React.createElement("input", { style: inp, placeholder: "Icon", value: newCat.icon, onChange: e => setNewCat(n => Object.assign(Object.assign({}, n), { icon: e.target.value })) }),
                        React.createElement("input", { style: inp, placeholder: "Category name", value: newCat.name, onChange: e => setNewCat(n => Object.assign(Object.assign({}, n), { name: e.target.value })) })),
                    React.createElement("input", { style: Object.assign(Object.assign({}, inp), { marginBottom: 8 }), placeholder: "Nepali name", value: newCat.nameNp, onChange: e => setNewCat(n => Object.assign(Object.assign({}, n), { nameNp: e.target.value })) }),
                    React.createElement("input", { style: Object.assign(Object.assign({}, inp), { marginBottom: 10 }), type: "number", placeholder: "Minimum booking (NPR)", value: newCat.minAmt, onChange: e => setNewCat(n => Object.assign(Object.assign({}, n), { minAmt: e.target.value })) }),
                    React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { width: "100%", padding: 10 }), onClick: () => { if (!newCat.icon || !newCat.name) return; const id = newCat.name.toLowerCase().replace(/\s+/g, "-"); setAdminCats(cs => [...cs, { id, icon: newCat.icon, name: newCat.name, nameNp: newCat.nameNp, minAmt: Number(newCat.minAmt) || 500, active: true, order: cs.length + 1 }]); setNewCat({ icon: "", name: "", nameNp: "", minAmt: "500" }); } }, "Add Category"))))),
            sc === "areas" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 } },
                    React.createElement("h2", { style: { margin: 0, fontSize: 20, color: C.text } }, "Service Areas"),
                    React.createElement("span", { style: { fontSize: 11, color: C.muted } }, adminAreas.filter(a => a.active).length + " active · " + adminAreas.filter(a => !a.active).length + " hidden")),
                ["Kathmandu", "Lalitpur", "Bhaktapur"].map(city => React.createElement("div", { key: city },
                    React.createElement("div", { style: { fontSize: 11, fontWeight: 800, color: C.muted, marginBottom: 6, marginTop: 8, textTransform: "uppercase", letterSpacing: 1 } }, city),
                    adminAreas.filter(a => a.city === city).map(area => React.createElement("div", { key: area.id, style: Object.assign(Object.assign({}, card), { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", opacity: area.active ? 1 : 0.5 }) },
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, "📍 " + area.name),
                            React.createElement("div", { style: { fontSize: 10, color: C.muted } }, area.nameNp)),
                        React.createElement("button", { style: { border: "none", background: area.active ? "#FFEBEE" : C.gbg, color: area.active ? C.red : C.green, borderRadius: 9, padding: "6px 14px", fontSize: 11, fontWeight: 800, cursor: "pointer" }, onClick: () => setAdminAreas(as => as.map(a => a.id === area.id ? Object.assign(Object.assign({}, a), { active: !a.active }) : a)) }, area.active ? "Disable" : "Enable"))))),
                React.createElement("div", { style: Object.assign(Object.assign({}, card), { background: C.al, marginTop: 12 }) },
                    React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.ad, marginBottom: 10 } }, "Add New Area"),
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 } },
                        React.createElement("input", { style: inp, placeholder: "English name", value: newArea.name, onChange: e => setNewArea(n => Object.assign(Object.assign({}, n), { name: e.target.value })) }),
                        React.createElement("input", { style: inp, placeholder: "नेपाली नाम", value: newArea.nameNp, onChange: e => setNewArea(n => Object.assign(Object.assign({}, n), { nameNp: e.target.value })) })),
                    React.createElement("select", { style: Object.assign(Object.assign({}, inp), { marginBottom: 10 }), value: newArea.city, onChange: e => setNewArea(n => Object.assign(Object.assign({}, n), { city: e.target.value })) }, ["Kathmandu", "Lalitpur", "Bhaktapur"].map(c => React.createElement("option", { key: c }, c))),
                    React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { width: "100%", padding: 10 }), onClick: () => { if (!newArea.name) return; const id = newArea.name.toLowerCase().replace(/\s+/g, "-"); setAdminAreas(as => [...as, { id, name: newArea.name, nameNp: newArea.nameNp, city: newArea.city, active: true }]); setNewArea({ name: "", nameNp: "", city: "Kathmandu" }); } }, "Add Area")))),
            sc === "tools" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Promo Codes"),
                promos.map(p => (React.createElement("div", { key: p.code, style: Object.assign(Object.assign({}, card), { padding: "10px 14px" }) },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontFamily: "monospace", fontSize: 14, fontWeight: 800, color: C.ad } }, p.code),
                            React.createElement("div", { style: { fontSize: 10, color: C.muted } }, fmt(p.val) + " off · " + p.used + "/" + p.limit + " used · " + p.exp)),
                        chip(p.active ? C.gbg : "#F5F5F5", p.active ? C.green : C.muted, p.active ? "Active" : "Expired"))))),
                React.createElement("div", { style: Object.assign(Object.assign({}, card), { background: C.al, marginBottom: 16 }) },
                    React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.ad, marginBottom: 10 } }, "Create Promo Code"),
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 8 } },
                        React.createElement("input", { style: inp, placeholder: "Code e.g. SAVE200", value: newPromo.code, onChange: e => setNewPromo(n => (Object.assign(Object.assign({}, n), { code: e.target.value.toUpperCase() }))) }),
                        React.createElement("input", { style: inp, placeholder: "Discount NPR", type: "number", value: newPromo.val, onChange: e => setNewPromo(n => (Object.assign(Object.assign({}, n), { val: e.target.value }))) }),
                        React.createElement("input", { style: inp, placeholder: "Usage Limit", type: "number", value: newPromo.limit, onChange: e => setNewPromo(n => (Object.assign(Object.assign({}, n), { limit: e.target.value }))) }),
                        React.createElement("input", { style: inp, placeholder: "Expiry Date", type: "date", value: newPromo.exp, onChange: e => setNewPromo(n => (Object.assign(Object.assign({}, n), { exp: e.target.value }))) })),
                    React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { width: "100%", padding: 10, borderRadius: 11 }), onClick: () => { if (!newPromo.code || !newPromo.val)
                            return; setPromos(p => [...p, { code: newPromo.code, val: parseInt(newPromo.val), limit: parseInt(newPromo.limit) || 999, used: 0, exp: newPromo.exp, active: true }]); setNewPromo({ code: "", val: "", limit: "", exp: "" }); setPromoOk(true); setTimeout(() => setPromoOk(false), 2000); } }, promoOk ? "✅ Created!" : "Create Promo Code")),
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 } }, "SMS Broadcast"),
                React.createElement("div", { style: card },
                    React.createElement("div", { style: { display: "flex", gap: 5, marginBottom: 10, flexWrap: "wrap" } }, [["all", "All Users"], ["providers", "Providers"], ["customers", "Customers"], ["expiring", "Expiring Subs"]].map(([id, l]) => (React.createElement("button", { key: id, style: { flex: 1, minWidth: 70, padding: "6px 4px", borderRadius: 10, border: "1px solid " + (bcTarget === id ? C.ad : C.abr), background: bcTarget === id ? C.ad : C.white, color: bcTarget === id ? C.white : C.muted, fontWeight: 700, fontSize: 9, cursor: "pointer", fontFamily: "inherit" }, onClick: () => setBcTarget(id) }, l)))),
                    React.createElement("textarea", { style: Object.assign(Object.assign({}, inp), { minHeight: 70, resize: "vertical", marginBottom: 8 }), placeholder: "Type SMS message...", value: bcMsg, onChange: e => setBcMsg(e.target.value) }),
                    React.createElement("button", { style: Object.assign(Object.assign({}, btnP), { width: "100%", padding: 10, borderRadius: 11, opacity: bcMsg.trim() ? 1 : 0.4 }), onClick: () => { if (bcMsg.trim()) {
                            setBcSent(true);
                            setTimeout(() => { setBcSent(false); setBcMsg(""); }, 2500);
                        } } }, bcSent ? "✅ Sent to " + bcTarget + "!" : "Send SMS Broadcast")),
                React.createElement("div", { style: { background: "#FFEBEE", border: "1px solid #FFCDD2", borderRadius: 16, padding: 14, marginTop: 8 } },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: C.red } }, "Sign Out Admin"),
                        React.createElement("button", { style: { background: C.red, border: "none", color: C.white, padding: "8px 16px", borderRadius: 10, fontSize: 12, cursor: "pointer", fontFamily: "inherit", fontWeight: 700 }, onClick: onLogout }, "Logout"))))),
            sc === "logs" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: C.text, marginBottom: 4 } }, "🛡️ Activity & Privacy Logs"),
                React.createElement("div", { style: { fontSize: 12, color: C.muted, marginBottom: 12 } }, "Admin-only audit trail for chat limits, rejections, matches, price locks, and fraud review."),
                readLS("g8_admin_activity_log", []).length === 0
                    ? React.createElement("div", { style: Object.assign({}, card, { textAlign:"center", color:C.muted, padding:30 }) }, "No activity logs yet.")
                    : readLS("g8_admin_activity_log", []).slice(0,80).map(log => React.createElement("div", { key: log.id, style: card },
                        React.createElement("div", { style:{display:"flex",justifyContent:"space-between",gap:8,alignItems:"flex-start"}},
                            React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.text}}, log.action || "Activity"),
                            React.createElement("div", { style:{fontSize:10,color:C.muted,whiteSpace:"nowrap"}}, log.at ? new Date(log.at).toLocaleString() : "")),
                        React.createElement("div", { style:{fontSize:11,color:C.muted,marginTop:6,lineHeight:1.5,wordBreak:"break-word"}},
                            Object.keys(log).filter(k=>!["id","action","at"].includes(k)).map(k=>k+": "+log[k]).join(" · ")))))),
            sc === "rentals" && (React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { fontSize: 17, fontWeight: 900, color: C.text, marginBottom: 4 } }, "🏠 Rent a Space — All Listings"),
                (()=>{
                    let listings=[], inquiries=[];
                    try { listings=JSON.parse(localStorage.getItem("g8_rental_listings")||"[]"); } catch(e){}
                    try { inquiries=JSON.parse(localStorage.getItem("g8_rental_inquiries")||"[]"); } catch(e){}
                    const RTLBL={"single_room":"Single Room","flat":"Flat","1bhk":"1 BHK","2bhk":"2 BHK","villa":"Villa"};
                    return React.createElement(React.Fragment, null,
                        React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}},
                            React.createElement("div",{style:Object.assign({},card,{textAlign:"center",padding:10})},React.createElement("div",{style:{fontSize:22,fontWeight:900,color:C.ad}},listings.length),React.createElement("div",{style:{fontSize:9,color:C.muted,fontWeight:700}},"LISTINGS")),
                            React.createElement("div",{style:Object.assign({},card,{textAlign:"center",padding:10})},React.createElement("div",{style:{fontSize:22,fontWeight:900,color:C.green}},inquiries.length),React.createElement("div",{style:{fontSize:9,color:C.muted,fontWeight:700}},"INQUIRIES")),
                            React.createElement("div",{style:Object.assign({},card,{textAlign:"center",padding:10})},React.createElement("div",{style:{fontSize:22,fontWeight:900,color:C.orange}},listings.filter(l=>l.commissionPaid).length),React.createElement("div",{style:{fontSize:9,color:C.muted,fontWeight:700}},"COMM. PAID"))),
                        listings.length===0
                            ? React.createElement("div",{style:Object.assign({},card,{textAlign:"center",padding:40,color:C.muted})},React.createElement("div",{style:{fontSize:40,marginBottom:10}},"🏘️"),React.createElement("div",{style:{fontWeight:700}},"No listings posted yet"),React.createElement("div",{style:{fontSize:11,marginTop:6}},"Listings appear when customers post from Rent a Space"))
                            : listings.map(function(listing){
                                const rtype=RTLBL[listing.type]||listing.type;
                                const linqList=inquiries.filter(function(i){return i.listingId===listing.id;});
                                const curPhoto=adminPhotoIdx[listing.id]||0;
                                return React.createElement("div",{key:listing.id,style:Object.assign({},card,{marginBottom:14,border:"1px solid "+C.abr,overflow:"hidden"})},
                                    listing.photos&&listing.photos.length>0
                                        ? React.createElement("div",{style:{position:"relative"}},
                                            React.createElement("img",{src:listing.photos[curPhoto]||listing.photos[0],style:{width:"100%",height:180,objectFit:"cover",display:"block"}}),
                                            React.createElement("div",{style:{position:"absolute",top:8,right:8,background:"rgba(0,0,0,.6)",color:"#fff",fontSize:10,fontWeight:800,padding:"3px 8px",borderRadius:10}},(curPhoto+1)+"/"+listing.photos.length+" 📷"),
                                            listing.photos.length>1&&React.createElement("div",{style:{display:"flex",gap:4,padding:"6px 8px",background:"rgba(0,0,0,.7)",overflowX:"auto"}},listing.photos.map(function(ph,i){return React.createElement("img",{key:i,src:ph,onClick:function(){setAdminPhotoIdx(function(m){return Object.assign({},m,{[listing.id]:i});});},style:{width:44,height:34,objectFit:"cover",borderRadius:6,cursor:"pointer",border:"2px solid "+(curPhoto===i?"#fff":"transparent")}});})))
                                        : React.createElement("div",{style:{height:100,background:"linear-gradient(135deg,#E3F2FD,#BBDEFB)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:44}},"🏠"),
                                    React.createElement("div",{style:{padding:"12px 14px 0"}},
                                        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:8}},
                                            React.createElement("div",{style:{flex:1}},
                                                React.createElement("div",{style:{display:"flex",gap:6,marginBottom:4}},React.createElement("span",{style:{fontSize:9,background:"#E3F2FD",color:C.ad,borderRadius:8,padding:"2px 8px",fontWeight:800}},rtype),
                                                (listing.adminDeleted||listing.hiddenFromUsers||listing.status==="deleted")&&React.createElement("span",{style:{fontSize:9,background:"#FEE2E2",color:C.red,borderRadius:8,padding:"2px 8px",fontWeight:900}},"ADMIN RECORD ONLY")),
                                                React.createElement("div",{style:{fontSize:15,fontWeight:900,color:C.text}},listing.title),
                                                React.createElement("div",{style:{fontSize:11,color:C.muted,marginTop:3}},"📍 "+listing.addr),
                                                listing.nearbyLandmarks&&React.createElement("div",{style:{fontSize:10,color:C.muted}},"🏪 "+listing.nearbyLandmarks)),
                                            React.createElement("div",{style:{textAlign:"right",flexShrink:0}},React.createElement("div",{style:{fontSize:18,fontWeight:900,color:C.ad}},"NPR "+Number(listing.price||0).toLocaleString()),React.createElement("div",{style:{fontSize:9,color:C.muted,fontWeight:700}},"per month"))),
                                        React.createElement("div",{style:{display:"flex",gap:5,flexWrap:"wrap",marginBottom:8}},
                                            listing.rooms&&React.createElement("span",{style:{fontSize:9,background:"#E8F5E9",color:C.green,borderRadius:8,padding:"2px 7px",fontWeight:700}},"🛏 "+listing.rooms+" Room"+(listing.rooms>1?"s":"")),
                                            listing.bathrooms&&React.createElement("span",{style:{fontSize:9,background:"#E8F5E9",color:C.green,borderRadius:8,padding:"2px 7px",fontWeight:700}},"🚿 "+listing.bathrooms),
                                            listing.size&&React.createElement("span",{style:{fontSize:9,background:"#E3F2FD",color:C.ad,borderRadius:8,padding:"2px 7px",fontWeight:700}},"📐 "+listing.size+" sqft"),
                                            listing.floor&&React.createElement("span",{style:{fontSize:9,background:"#F3E5F5",color:C.purple,borderRadius:8,padding:"2px 7px",fontWeight:700}},"🏗 "+listing.floor),
                                            listing.parking&&listing.parking!=="None"&&React.createElement("span",{style:{fontSize:9,background:"#FFF3E0",color:C.orange,borderRadius:8,padding:"2px 7px",fontWeight:700}},"🅿 "+listing.parking),
                                            listing.facing&&React.createElement("span",{style:{fontSize:9,background:"#FFF8E1",color:"#F57F17",borderRadius:8,padding:"2px 7px",fontWeight:700}},"🧭 "+listing.facing)),
                                        listing.amenities&&listing.amenities.length>0&&React.createElement("div",{style:{display:"flex",flexWrap:"wrap",gap:4,marginBottom:8}},listing.amenities.map(function(a){return React.createElement("span",{key:a,style:{fontSize:8,background:"#F0F4FF",color:C.ad,borderRadius:8,padding:"2px 6px",fontWeight:700}},"✓ "+a);})),
                                        listing.desc&&React.createElement("div",{style:{fontSize:11,color:C.muted,lineHeight:1.5,marginBottom:8,padding:"8px 10px",background:C.surface,borderRadius:8}},listing.desc),
                                        React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderTop:"1px solid "+C.abr}},
                                            React.createElement("div",null,React.createElement("div",{style:{fontSize:11,fontWeight:800,color:C.text}},"👤 "+listing.postedBy),listing.contactPhone&&React.createElement("div",{style:{fontSize:10,color:C.muted}},"📞 "+listing.contactPhone)),
                                            React.createElement("div",{style:{textAlign:"right"}},React.createElement("div",{style:{fontSize:9,color:C.muted}},"📅 "+(listing.postedAt?new Date(listing.postedAt).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}):"—")),React.createElement("div",{style:{fontSize:9,color:C.muted}},linqList.length+" inquiries"))),
                                        linqList.length>0&&React.createElement("div",{style:{background:"#E3F2FD",borderRadius:10,padding:"8px 10px",marginBottom:8}},
                                            React.createElement("div",{style:{fontSize:11,fontWeight:800,color:C.ad,marginBottom:6}},"📨 Buyer Inquiries ("+linqList.length+")"),
                                            linqList.map(function(inq,i){return React.createElement("div",{key:i,style:{fontSize:10,color:C.muted,borderTop:i>0?"1px solid rgba(0,0,0,.06)":"none",paddingTop:i>0?4:0,marginTop:i>0?4:0}},React.createElement("span",{style:{fontWeight:700,color:C.text}},inq.from+" · "+inq.fromPhone)," → ",inq.message);})),
                                        React.createElement("div",{style:{display:"flex",gap:8,paddingBottom:14}},
                                            React.createElement("div",{style:{flex:1,background:listing.commissionPaid?"#E8F5E9":"#FFF8E1",border:"1px solid "+(listing.commissionPaid?C.gbr:"#FFE082"),borderRadius:10,padding:"6px 10px",fontSize:10,fontWeight:800,color:listing.commissionPaid?C.green:"#E65100"}},listing.commissionPaid?"✅ Commission Paid (NPR 1,500)":"⏳ Commission Pending (NPR 1,500)"),
                                            !listing.commissionPaid&&React.createElement("button",{style:{background:C.green,border:"none",color:"#fff",borderRadius:10,padding:"6px 12px",fontSize:10,fontWeight:800,cursor:"pointer"},onClick:function(){try{var all=JSON.parse(localStorage.getItem("g8_rental_listings")||"[]");localStorage.setItem("g8_rental_listings",JSON.stringify(all.map(function(l){return l.id===listing.id?Object.assign({},l,{commissionPaid:true,commissionPaidAt:new Date().toISOString()}):l;})));setTick(function(x){return x+1;});}catch(e){}}},"Mark Paid"),
                                            !(listing.adminDeleted||listing.hiddenFromUsers||listing.status==="deleted")&&React.createElement("button",{style:{background:C.red,border:"none",color:"#fff",borderRadius:10,padding:"6px 12px",fontSize:10,fontWeight:800,cursor:"pointer"},onClick:function(){if(adminSoftDeleteRentalListing(listing.id)){setTick(function(x){return x+1;});}}},"Hide Listing"))));
                            })
                    );
                })())),
            React.createElement("div", { style: { height: 80 } })),
        React.createElement("div", { style: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: C.white, borderTop: "1px solid " + C.abr, display: "flex", zIndex: 500 } }, nav.map(item => (React.createElement("button", { key: item.id, style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "8px 0", cursor: "pointer", border: "none", background: "none", color: sc === item.id ? C.ad : C.muted, position: "relative" }, onClick: () => setSc(item.id) },
            React.createElement("span", { style: { fontSize: 18 } }, item.icon),
            item.badge > 0 && React.createElement("span", { style: { position: "absolute", top: 5, left: "50%", transform: "translateX(4px)", background: C.red, color: C.white, fontSize: 8, fontWeight: 800, borderRadius: 10, padding: "1px 5px" } }, item.badge),
            React.createElement("span", { style: { fontSize: 8, fontWeight: 600 } }, item.l)))))));
}
// ── WORKER SHELL ──────────────────────────────────────────────────
function WorkerShell({ workerData, onLogout, lang, setLang }) {
  const [sc, setSc] = useState("dashboard");
  const demoBookings = [
    { id:"GS-W01", cust:"Rajesh M.", ph:"9841234567", addr:"Thamel", svc:"plumbing", date:new Date(Date.now()+7200000).toLocaleString(), amt:1200, status:"pending", note:"Leaking bathroom pipe" },
    { id:"GS-W02", cust:"Sunita T.", ph:"9851234567", addr:"Baneshwor", svc:"electrical", date:new Date(Date.now()+18000000).toLocaleString(), amt:800, status:"confirmed", note:"Switch repair in kitchen" },
    { id:"GS-W03", cust:"Bikram R.", ph:"9861234567", addr:"Lalitpur", svc:"cleaning", date:new Date(Date.now()-86400000).toLocaleString(), amt:3500, status:"completed", note:"Deep cleaning", review:{rating:5,text:"Excellent work and polite behaviour."} }
  ];
  const loadWorkerBookings = () => {
    const live = readLS("g8_admin_bookings", []).filter(b => sameWorker(b, workerData));
    const mapped = live.map(b => ({ id:b.id, cust:b.cust || "Customer", ph:b.custPh || "", addr:b.addr || "Kathmandu", svc:b.svcId || b.svc || "service", date:b.date || b.createdAt || new Date().toLocaleString(), amt:b.amt || 0, status:b.status === "upcoming" ? "pending" : b.status, note:b.note || "Customer booking" }));
    return mapped.length ? mapped : demoBookings;
  };
  const [bookings, setBookings] = useState(loadWorkerBookings);
  const [requirements, setRequirements] = useState(() => { try { return JSON.parse(localStorage.getItem("g8_requirements") || "[]"); } catch(e){ return []; } });
  const [notifs, setNotifs] = useState([{id:1,icon:"🆕",title:"New booking",body:"Rajesh M. booked Plumbing Repair",read:false,time:"Now"}]);
  const [pendingPay, setPendingPay] = useState(2975);
  const [avail, setAvail] = useState({0:true,1:true,2:true,3:true,4:true,5:true,6:false});
  const [replyTxt, setReplyTxt] = useState({});
  const [selChatBk, setSelChatBk] = useState(null);
  const [sub, setSub] = useState(() => { try { return JSON.parse(localStorage.getItem("g8_worker_sub") || "null") || { plan:(workerData && workerData.plan) || "standard", status:"active", expires:addDaysISO(30), paidBy:"Demo"}; } catch(e){ return {plan:"standard",status:"active",expires:addDaysISO(30),paidBy:"Demo"}; } });
  const [workerSettings, setWorkerSettings] = useState({
    name:(workerData && workerData.name) || "Worker",
    phone:(workerData && workerData.phone) || "9811111111",
    email:(workerData && workerData.email) || "",
    address:(workerData && workerData.address) || "",
    dob:(workerData && workerData.dob) || "",
    gender:(workerData && workerData.gender) || "",
    service:(workerData && workerData.service) || "plumbing",
    area:(workerData && workerData.area) || "thamel",
    price:(workerData && workerData.price) || "800",
    exp:(workerData && workerData.exp) || "3",
    bio:(workerData && workerData.bio) || "Verified GharSewa service worker.",
    status:"Online",
    emergency:false
  });
  const [settingsTab, setSettingsTab] = useState("menu");
  const [workerDocs, setWorkerDocs] = useState(() => readLS("g8_worker_docs_"+(workerData&&workerData.email||"w"), {}));
  const workerWorkshopId = ((workerData && workerData.email) || workerSettings.phone || "worker").toLowerCase().replace(/[^a-z0-9]/g,"-");
  const [workshopForm, setWorkshopForm] = useState(() => {
    const existing = readLS("g8_workshops", []).find(w => w.workerId === workerWorkshopId || String(w.email||"").toLowerCase()===String((workerData&&workerData.email)||"").toLowerCase());
    return existing || { id:"WS-"+workerWorkshopId, workerId:workerWorkshopId, shopName:"", ownerName:(workerData&&workerData.name)||"", phone:(workerData&&workerData.phone)||"", email:(workerData&&workerData.email)||"", panVat:"", type:"Car/Bike Repair", area:(workerData&&workerData.area)||"kathmandu", services:["roadside","car","bike"], openingHours:"8 AM - 8 PM", roadsideEligible:true, emergencyAvailable:true, location:{label:(workerData&&workerData.address)||"Kathmandu",x:50,y:50}, documents:[], photos:[], status:"draft" };
  });
  const [ticketMsg, setTicketMsg] = useState("");
  const [ticketType, setTicketType] = useState("Booking Problem");
  const [ticketSent, setTicketSent] = useState(false);
  const [faqOpen, setFaqOpen] = useState({});
  useEffect(() => {
    const t=setInterval(()=>{ try { setRequirements(JSON.parse(localStorage.getItem("g8_requirements") || "[]")); setBookings(loadWorkerBookings()); } catch(e){} },1500);
    return () => clearInterval(t);
  }, []);
  const unread = notifs.filter(n=>!n.read).length;
  const completed = bookings.filter(b=>b.status==="completed");
  const newReqs = bookings.filter(b=>b.status==="pending").length;
  const push = (icon,title,body) => setNotifs(p => [{id:Date.now(), icon, title, body, read:false, time:new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}, ...p].slice(0,20));
  const updateBooking = (id,status) => { const b=bookings.find(x=>x.id===id); setBookings(bs=>bs.map(x=>x.id===id?Object.assign({},x,{status}):x)); try { const ab=readLS("g8_admin_bookings", []); const adminStatus = status === "pending" ? "upcoming" : status; writeLS("g8_admin_bookings", ab.map(x=>x.id===id?Object.assign({},x,{status:adminStatus, workerActionAt:new Date().toISOString()}):x)); const cb=readLS("g8_bks", []); writeLS("g8_bks", cb.map(x=>x.id===id?Object.assign({},x,{status:adminStatus}):x)); } catch(e){} if(status==="confirmed" && b){ push("💬","Chat unlocked", "You can now message "+b.cust+" for booking "+b.id); GSV4.addNotif('customers','Booking accepted', workerSettings.name+' accepted booking '+b.id,'✅',{bookingId:b.id}); } if(status==='cancelled' && b){ GSV4.addNotif('customers','Booking declined', workerSettings.name+' declined booking '+b.id,'❌',{bookingId:b.id}); } if(status==="completed" && b){ setPendingPay(p=>p+Math.round(b.amt*0.885)); push("✅","Job completed", b.id+" marked completed"); GSV4.addNotif('customers','Job completed', workerSettings.name+' marked '+b.id+' completed','✅',{bookingId:b.id}); }};
  const sendRequirementOffer = (r, kind) => {
    if(!r || r.status==='matched' || r.status==='assigned' || r.hiddenFromFeed || r.hiddenFromUsers || r.adminDeleted){
      alert('This post is no longer accepting worker chats.'); return;
    }
    const workerKey=((workerData&&workerData.email)||workerSettings.phone||workerSettings.name||'worker');
    const slot=g8CanStartRequirementChat(r.id, workerKey);
    if(!slot.ok){
      alert('Chat slots are full for this post ('+slot.activeCount+'/'+slot.max+'). You can still view the post, but only 5 workers can chat at once. If the customer rejects one worker, a slot opens again.');
      g8Audit('Worker blocked by 5-chat limit', { requirementId:r.id, worker:workerSettings.name, activeCount:slot.activeCount });
      return;
    }
    const amt=Number(r.budget||workerSettings.price||0);
    const chatId=slot.existing ? slot.existing.id : ('REQCHAT-'+(r.id||Date.now())+'-'+String(workerKey).replace(/[^a-zA-Z0-9]/g,''));
    const offer={id:'OFF-'+Date.now(), workerName:workerSettings.name, workerPhone:workerSettings.phone, workerEmail:(workerData&&workerData.email)||'', service:workerSettings.service, price:amt, kind, status:'sent', chatId, createdAt:new Date().toISOString()};
    const all=readLS('g8_requirements', []);
    const next=all.map(x=>{
      if(x.id!==r.id) return x;
      const offers=(x.offers||[]).filter(o=>o.chatId!==chatId);
      return Object.assign({},x,{status:'quoted',offers:[offer,...offers], chatSlotsUsed:g8ActiveThreadsForRequirement(r.id).length + (slot.existing?0:1), chatSlotLimit:G8_MAX_ACTIVE_DEAL_CHATS});
    });
    writeLS('g8_requirements', next); setRequirements(next);
    const threads=readLS('g8_chat_threads', []); const exists=threads.some(t=>t.id===chatId);
    const meta={id:chatId, type:'requirement', requirementId:r.id, service:r.service, title:svcName(r.service), customer:r.customer||'Customer', customerPhone:r.customerPhone||'', worker:workerSettings.name, workerPhone:workerSettings.phone, workerEmail:(workerData&&workerData.email)||'', location:r.location||'Kathmandu', budget:r.budget||amt, originalPrice:Number(r.budget||amt||0), currentOffer:Number(r.budget||amt||0), priceStatus:'negotiating', finalPrice:0, commissionAmount:0, status:'open', createdAt:new Date().toISOString(), lastMessage:kind==='quote'?'Worker sent a quote':'Worker is interested', chatSlotLimit:G8_MAX_ACTIVE_DEAL_CHATS, privacy:'participants_only'};
    if(!exists) writeLS('g8_chat_threads',[meta,...threads]);
    const firstMsg = kind==='quote' ? 'Namaste, I can help with this work. My quote is '+fmt(amt)+'.' : 'Namaste, I am interested in this requirement.';
    const current=readLS('g8_chat_'+chatId, []);
    if(current.length===0) writeLS('g8_chat_'+chatId,[{id:Date.now(),role:'worker',senderRole:'worker',text:firstMsg,time:new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}),createdAt:Date.now(),trackedAt:new Date().toISOString(),threadId:chatId,requirementId:r.id}]);
    GSV4.addNotif('customers','Worker interested','A worker responded to your requirement. Open Chats to view.','💬',{bookingId:chatId, requirementId:r.id});
    GSV4.addNotif('admin','Requirement chat started',workerSettings.name+' started chat for '+(r.id||''),'👁️',{bookingId:chatId, requirementId:r.id});
    g8Audit('Requirement chat slot opened', { requirementId:r.id, threadId:chatId, worker:workerSettings.name, activeCount:g8ActiveThreadsForRequirement(r.id).length });
    setSelChatBk({id:chatId,cust:r.customer||'Customer'}); setSc('chat'); push('💬','Chat started','You can now message the customer.');
  };
  const saveSub = (planId, gateway) => { const n={plan:planId,status:"active",expires:addDaysISO(30),paidBy:gateway,paidAt:new Date().toLocaleString()}; setSub(n); localStorage.setItem("g8_worker_sub", JSON.stringify(n)); push("💳","Plan updated", planInfo(planId).name+" paid by "+gateway); };
  const saveSettings = () => { try { localStorage.setItem("g8_worker", JSON.stringify(Object.assign({}, workerData||{}, workerSettings))); } catch(e){} push("⚙️","Settings saved","Worker profile updated"); };
  const card={background:C.white,border:"1px solid "+C.gbr,borderRadius:16,padding:14,marginBottom:12};
  const btn={border:"none",borderRadius:12,padding:"11px 12px",fontWeight:800,fontFamily:"inherit",cursor:"pointer",background:C.wg,color:C.white};
  const btn2={border:"1px solid "+C.gbr,borderRadius:12,padding:"11px 12px",fontWeight:800,fontFamily:"inherit",cursor:"pointer",background:C.white,color:C.wg};
  const input={width:"100%",border:"1px solid "+C.gbr,borderRadius:13,padding:"12px 14px",fontSize:14,fontFamily:"inherit",boxSizing:"border-box",marginBottom:10};
  const chip=(txt,bg,col)=>React.createElement("span",{style:{display:"inline-flex",padding:"4px 10px",borderRadius:20,fontSize:11,fontWeight:800,background:bg,color:col}},txt);
  const statusChip = st => st==="completed"?chip("Completed",C.gbg,C.green):st==="in_progress"?chip("In Progress","#FFF3E0","#E65100"):st==="confirmed"?chip("Confirmed",C.gbg,C.green):chip("Pending","#E3F2FD","#1565C0");
  const svcName = id => { const s=SERVICES.find(x=>x.id===id); return s ? (s.icon+" "+s.label) : id; };
  const areaName = id => { const a=AREAS.find(x=>x.id===id); return a ? a.name : id; };
  const header = React.createElement("div",{style:{background:"linear-gradient(135deg,"+C.wg+","+C.wl+")",padding:"18px 18px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:20}},
    React.createElement("div",{style:{display:"flex",gap:12,alignItems:"center"}},React.createElement("div",{style:{fontSize:31}},"🏠"),React.createElement("div",null,React.createElement("div",{style:{fontSize:21,fontWeight:900,color:C.white,lineHeight:1.1}},"GharSewa Worker"),React.createElement("div",{style:{fontSize:12,color:"rgba(255,255,255,.8)"}},workerSettings.name))),
    React.createElement("div",{style:{display:"flex",gap:8,alignItems:"center"}},newReqs>0&&React.createElement("div",{style:{background:"#F4A636",color:C.white,borderRadius:22,padding:"7px 11px",fontWeight:900,fontSize:12}},newReqs+" new"),React.createElement(LanguageToggle,{lang,setLang}),React.createElement("button",{style:{background:"rgba(255,255,255,.18)",border:"1px solid rgba(255,255,255,.25)",color:C.white,borderRadius:13,padding:"8px 10px",fontSize:16},onClick:()=>{setSettingsTab("menu");setSc("settings");}},"🛠️"))
  );
  const home = React.createElement(React.Fragment,null,
    React.createElement("div",{style:{background:"linear-gradient(150deg,"+C.wg+","+C.wl+",#40916C)",padding:"22px 18px"}},
      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}},
      React.createElement("div",{style:{fontSize:25,fontWeight:900,color:C.white}},"Namaste, "+(workerSettings.name||"Worker").split(" ")[0]+"! 👋"),
      React.createElement("div",{style:{background:"rgba(255,255,255,.2)",borderRadius:12,padding:"6px 12px",textAlign:"center"}},
        React.createElement("div",{style:{fontSize:16}},completed.length>=100?"🥇":completed.length>=50?"🥈":completed.length>=20?"🥉":"🌱"),
        React.createElement("div",{style:{fontSize:9,fontWeight:900,color:C.white,marginTop:2}},completed.length>=100?"Gold":completed.length>=50?"Silver":completed.length>=20?"Bronze":"Starter"))),
      React.createElement("div",{style:{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}},[[newReqs,"New","🆕"],[bookings.filter(b=>b.status==="in_progress").length,"Active","🔧"],[completed.length,"Done","✅"],[fmt(pendingPay),"Payout","💰"]].map(x=>React.createElement("div",{key:x[1],style:{background:"rgba(255,255,255,.22)",borderRadius:14,padding:"10px 4px",textAlign:"center",color:C.white}},React.createElement("div",{style:{fontWeight:900,fontSize:13}},x[2]+" "+x[0]),React.createElement("div",{style:{fontSize:10,opacity:.85}},x[1]))))
    ),
    React.createElement("div",{style:{padding:"14px 14px 0"}},
      daysLeft(sub.expires) <= 0 && React.createElement("div",{style:{background:"#FFEBEE",border:"1px solid #FFCDD2",borderRadius:14,padding:"12px 14px",marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}},
        React.createElement("div",null,
          React.createElement("div",{style:{fontSize:13,fontWeight:900,color:C.red}},"🚫 Subscription Expired"),
          React.createElement("div",{style:{fontSize:11,color:C.red}},"Hidden from customers. Renew to receive bookings.")),
        React.createElement("button",{style:{border:"none",background:C.red,color:C.white,borderRadius:9,padding:"7px 12px",fontSize:11,fontWeight:900,cursor:"pointer",flexShrink:0},onClick:()=>{setSettingsTab("subscription");setSc("settings");}},"Renew")),
      React.createElement("div",{style:{display:"flex",alignItems:"center",justifyContent:"space-between",background:"linear-gradient(135deg,"+C.wg+","+C.wl+")",borderRadius:14,padding:"12px 14px",marginBottom:10}},
        React.createElement("div",null,
          React.createElement("div",{style:{fontSize:13,fontWeight:900,color:C.white}},workerSettings.status==="Away"?"🔴 Unavailable Today":"🟢 Available Today"),
          React.createElement("div",{style:{fontSize:10,color:"rgba(255,255,255,.75)"}},workerSettings.status==="Away"?"You won't receive new bookings":"Tap to go offline for today")),
        React.createElement("div",{style:{width:46,height:26,borderRadius:13,background:workerSettings.status==="Away"?"rgba(255,255,255,.3)":"rgba(255,255,255,.85)",position:"relative",cursor:"pointer"},onClick:()=>{const next=workerSettings.status==="Away"?"Online":"Away";setWorkerSettings(v=>Object.assign({},v,{status:next}));push(next==="Away"?"🔴":"🟢",next==="Away"?"Set Unavailable":"Back Online",next==="Away"?"You won't receive new bookings.":"You are now visible to customers.");}},
          React.createElement("div",{style:{width:20,height:20,borderRadius:10,background:workerSettings.status==="Away"?"#EF5350":"#2D6A4F",position:"absolute",top:3,left:workerSettings.status==="Away"?3:23}}))),
      React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:10}},
        React.createElement("button",{style:Object.assign({},btn,{fontSize:12}),onClick:()=>setSc("feed")},"📢 Find Customer Jobs"),
        React.createElement("button",{style:Object.assign({},btn2,{fontSize:12}),onClick:()=>setSc("earnings")},"💰 View Earnings"),
        React.createElement("button",{style:Object.assign({},btn2,{fontSize:12}),onClick:()=>{setSettingsTab("schedule");setSc("settings");}},"📅 Availability"),
        React.createElement("button",{style:Object.assign({},btn2,{fontSize:12}),onClick:()=>{setSettingsTab("verification");setSc("settings");}},"✅ Verification")),
    React.createElement("div",{style:{padding:"0 14px"}},bookings.map(b=>React.createElement("div",{key:b.id,style:card},
      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}},React.createElement("b",{style:{fontSize:13,color:C.muted}},b.id),statusChip(b.status)),
      React.createElement("div",{style:{display:"flex",gap:12}},React.createElement("div",{style:{fontSize:30,background:C.gbg,borderRadius:14,width:58,height:58,display:"flex",alignItems:"center",justifyContent:"center"}},(SERVICES.find(s=>s.id===b.svc)||{}).icon||"🔧"),React.createElement("div",{style:{flex:1}},React.createElement("div",{style:{fontSize:18,fontWeight:900,color:C.text}},svcName(b.svc).replace(/^. /,"")),React.createElement("div",{style:{fontSize:13,color:C.muted}},"👤 "+b.cust+" · 📞 "+maskPhoneNumbers(b.ph)),React.createElement("div",{style:{fontSize:13,color:C.muted}},"📍 "+b.addr+" · 🗓️ "+b.date),React.createElement("div",{style:{background:C.gbg,borderRadius:10,padding:"8px 10px",fontSize:13,marginTop:7}},b.note))),
      React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"center",borderTop:"1px solid "+C.gbr,marginTop:12,paddingTop:12}},React.createElement("div",{style:{fontSize:20,fontWeight:900,color:C.wg}},fmt(b.amt)),React.createElement("div",{style:{fontSize:12,color:C.muted}},"Net: "+fmt(Math.round(b.amt*.885)))),
      React.createElement("div",{style:{display:"flex",gap:8,marginTop:12}},b.status==="pending"&&React.createElement(React.Fragment,null,React.createElement("button",{style:Object.assign({},btn,{flex:1}),onClick:()=>{if(typeof window.haptic==="function")window.haptic("success");updateBooking(b.id,"confirmed");}},"Accept"),React.createElement("button",{style:Object.assign({},btn2,{flex:1,color:C.red}),onClick:()=>updateBooking(b.id,"cancelled")},"Decline")),b.status==="confirmed"&&React.createElement("button",{style:Object.assign({},btn,{width:"100%"}),onClick:()=>updateBooking(b.id,"in_progress")},"Start Job"),b.status==="in_progress"&&React.createElement("button",{style:Object.assign({},btn,{width:"100%"}),onClick:()=>updateBooking(b.id,"completed")},"Mark Completed"),b.status==="completed"&&React.createElement("button",{style:Object.assign({},btn2,{flex:1}),onClick:()=>setSc("reviews")},"View Review"),(b.status==="confirmed"||b.status==="in_progress"||b.status==="completed")&&React.createElement("button",{style:Object.assign({},btn,{flex:1}),onClick:()=>{setSelChatBk(b);setSc("chat");}},"Chat"))
  )))));
  const feed = React.createElement("div",{style:{padding:"18px 14px 0"}},React.createElement("h2",{style:{margin:"0 0 6px",fontSize:22,color:C.text}},"Customer Requirement Feed"),React.createElement("p",{style:{margin:"0 0 14px",color:C.muted,fontSize:13}},"Customer posts will appear here."),React.createElement("button",{style:Object.assign({},btn,{width:"100%",marginBottom:14}),onClick:()=>{try{setRequirements(JSON.parse(localStorage.getItem("g8_requirements")||"[]"))}catch(e){}}},"Refresh Feed"),requirements.filter(r=>!(r && (r.hiddenFromUsers || r.hiddenFromFeed || r.adminDeleted || ['deleted','matched','assigned','in_progress','completed'].includes(String(r.status||''))))).length===0?React.createElement("div",{style:Object.assign({},card,{textAlign:"center",padding:"50px 10px",color:C.muted})},React.createElement("div",{style:{fontSize:44}},"📭"),React.createElement("b",null,"No customer requirements yet.")):requirements.filter(r=>!(r && (r.hiddenFromUsers || r.hiddenFromFeed || r.adminDeleted || ['deleted','matched','assigned','in_progress','completed'].includes(String(r.status||''))))).map(r=>React.createElement("div",{key:r.id||r.createdAt,style:card},React.createElement("div",{style:{fontSize:17,fontWeight:900,color:C.text}},svcName(r.service)),React.createElement("div",{style:{fontSize:13,color:C.muted}},"📍 "+(r.location||"Kathmandu")+" · Budget: "+fmt(Number(r.budget||0))),React.createElement("p",{style:{fontSize:13,color:C.text}},r.description||"No description"),r.image&&React.createElement("img",{src:r.image,style:{width:"100%",maxHeight:150,objectFit:"cover",borderRadius:12,marginBottom:10,border:"1px solid "+C.gbr}}),React.createElement("div",{style:{display:"flex",gap:8}},React.createElement("button",{style:Object.assign({},btn,{flex:1}),onClick:()=>sendRequirementOffer(r,"interest")},"I am interested"),React.createElement("button",{style:Object.assign({},btn2,{flex:1}),onClick:()=>sendRequirementOffer(r,"quote")},"Send Quote")))));
  const _payHist=readLS("g8_payout_requests",[]).filter(p=>p.workerId===((workerData&&workerData.email)||workerSettings.email||workerSettings.phone));
  const _earningsMonths = [
    {m:"Jan",amt:Math.round(pendingPay*0.3)},{m:"Feb",amt:Math.round(pendingPay*0.5)},{m:"Mar",amt:Math.round(pendingPay*0.7)},
    {m:"Apr",amt:Math.round(pendingPay*0.9)},{m:"May",amt:Math.round(pendingPay*1.1)},{m:"Jun",amt:pendingPay}
  ];
  const _maxEarn = Math.max(..._earningsMonths.map(m=>m.amt), 1);
  const [bankAcc, setBankAcc] = React.useState(() => readLS("g8_bank_acc", {bank:"",acc:"",name:"",esewa:""}));
  const earnings = React.createElement("div",{style:{padding:"18px 14px 0 14px"}},
    React.createElement("div",{style:{background:"linear-gradient(135deg,"+C.wg+","+C.wl+")",borderRadius:18,padding:18,color:C.white,marginBottom:14}},
      React.createElement("div",{style:{fontSize:21,fontWeight:900,marginBottom:10}},"Earnings Overview"),
      React.createElement("div",{style:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}},
        [[fmt(pendingPay),"Pending"],[completed.length+" jobs","Completed"],[fmt(Math.round(pendingPay*.885)),"Net"]].map(x=>
          React.createElement("div",{key:x[1],style:{background:"rgba(255,255,255,.2)",borderRadius:12,padding:10,textAlign:"center"}},
            React.createElement("b",null,x[0]),React.createElement("div",{style:{fontSize:10,opacity:.8}},x[1]))))),
    React.createElement("div",{style:{background:C.white,borderRadius:16,padding:16,marginBottom:12,boxShadow:"0 2px 8px rgba(0,0,0,.06)"}},
      React.createElement("div",{style:{fontSize:14,fontWeight:900,color:C.text,marginBottom:12}},"📊 Monthly Earnings Chart"),
      React.createElement("svg",{viewBox:"0 0 340 130",style:{width:"100%",height:130,display:"block"}},
        _earningsMonths.map((m,i)=>{
          const x=10+i*54; const barH=Math.max(4,Math.round((m.amt/_maxEarn)*90)); const y=105-barH;
          return React.createElement(React.Fragment,{key:m.m},
            React.createElement("rect",{x:x,y:y,width:36,height:barH,rx:6,fill:C.wg,opacity:0.85}),
            React.createElement("text",{x:x+18,y:120,textAnchor:"middle",fontSize:9,fill:C.muted,fontFamily:"system-ui,sans-serif",fontWeight:"700"},m.m),
            React.createElement("text",{x:x+18,y:Math.max(y-3,8),textAnchor:"middle",fontSize:7,fill:C.wg,fontFamily:"system-ui,sans-serif",fontWeight:"800"},m.amt>0?(m.amt/100).toFixed(0):""));
        })),
      React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:6,marginTop:8}},
        [["Gross",fmt(pendingPay)],["Comm 10%","-"+fmt(Math.round(pendingPay*.10))],["TDS 1.5%","-"+fmt(Math.round(pendingPay*.015))],["Net",fmt(Math.round(pendingPay*.885))]].map(([l,v])=>
          React.createElement("div",{key:l,style:{textAlign:"center",padding:"7px 4px",background:"#F5FBF7",borderRadius:10,border:"1px solid "+C.gbr}},
            React.createElement("div",{style:{fontSize:11,fontWeight:900,color:C.wg}},v),
            React.createElement("div",{style:{fontSize:9,color:C.muted,fontWeight:700}},l))))),
    React.createElement("div",{style:{background:C.white,borderRadius:16,padding:14,marginBottom:12,boxShadow:"0 2px 8px rgba(0,0,0,.06)"}},
      React.createElement("div",{style:{fontSize:14,fontWeight:900,color:C.text,marginBottom:10}},"🏦 Bank / eSewa Account for Payout"),
      React.createElement("div",{style:{marginBottom:8}},
        React.createElement("div",{style:{fontSize:11,color:C.muted,fontWeight:800,marginBottom:4}},"eSewa Number"),
        React.createElement("input",{style:{width:"100%",border:"1px solid "+C.gbr,borderRadius:10,padding:"9px 12px",fontSize:13,fontFamily:"inherit",outline:"none",boxSizing:"border-box"},placeholder:"9800000000",value:bankAcc.esewa,onChange:e=>setBankAcc(v=>Object.assign({},v,{esewa:e.target.value}))})),
      [["Bank Name","bank","e.g. NMB Bank"],["Account Number","acc","1234567890123"],["Account Holder Name","name","Your full name"]].map(([l,k,ph])=>
        React.createElement("div",{key:k,style:{marginBottom:8}},
          React.createElement("div",{style:{fontSize:11,color:C.muted,fontWeight:800,marginBottom:4}},l),
          React.createElement("input",{style:{width:"100%",border:"1px solid "+C.gbr,borderRadius:10,padding:"9px 12px",fontSize:13,fontFamily:"inherit",outline:"none",boxSizing:"border-box"},placeholder:ph,value:bankAcc[k],onChange:e=>setBankAcc(v=>Object.assign({},v,{[k]:e.target.value}))}))),
      React.createElement("button",{style:Object.assign({},btn,{width:"100%",marginTop:6}),onClick:()=>{writeLS("g8_bank_acc",bankAcc);push("🏦","Bank details saved","Admin will use these for your payout.");}}, "💾 Save Bank Details")),
    React.createElement("div",{style:{marginTop:14}},
      React.createElement("div",{style:{fontSize:13,color:C.muted,marginBottom:8,fontWeight:700}},"Payout History"),
      _payHist.length===0
        ? React.createElement("div",{style:{color:C.muted,fontSize:12,padding:10,textAlign:"center"}},"No payout requests yet")
        : React.createElement(React.Fragment,null,_payHist.slice(0,5).map(p=>
          React.createElement("div",{key:p.id,style:{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid "+C.gbr}},
            React.createElement("div",null,
              React.createElement("b",{style:{fontSize:13}},fmt(p.amount)),
              React.createElement("div",{style:{fontSize:10,color:C.muted}},p.createdAt?new Date(p.createdAt).toLocaleDateString():"")),
            React.createElement("span",{style:{background:p.status==="paid"?C.gbg:p.status==="approved"?"#E8F5E9":p.status==="rejected"?"#FFEBEE":"#FFF8E1",color:p.status==="paid"?C.green:p.status==="approved"?C.green:p.status==="rejected"?C.red:C.muted,borderRadius:8,padding:"2px 10px",fontSize:10,fontWeight:900}},p.status||"requested")))),
      React.createElement("input",{style:{width:"100%",border:"1px solid "+C.gbr,borderRadius:10,padding:"10px 12px",textAlign:"center",fontWeight:900,fontSize:14,margin:"10px 0",boxSizing:"border-box",fontFamily:"inherit",outline:"none"},type:"number",placeholder:"Amount to request (NPR)",id:"payoutAmtInput",defaultValue:Math.max(0,Math.round(pendingPay*0.885))}),
      React.createElement("button",{style:Object.assign({},btn,{width:"100%"}),onClick:()=>{
        const el=document.getElementById("payoutAmtInput");
        const amt=el?Math.round(Number(el.value)):0;
        if(amt<500){push("⚠️","Min NPR 500","Minimum payout is NPR 500.");return;}
        const req={id:"PAY-"+Date.now(),workerId:((workerData&&workerData.email)||workerSettings.email||workerSettings.phone),workerName:workerSettings.name,workerPhone:workerSettings.phone,bankDetails:bankAcc,amount:amt,status:"requested",createdAt:new Date().toISOString()};
        const all=readLS("g8_payout_requests",[]);
        writeLS("g8_payout_requests",[req,...all]);
        push("💸","Payout requested",fmt(amt)+" request sent to admin.");
      }},"Request Payout")));
    const planScreen = React.createElement("div",{style:{padding:"18px 14px 0"}},React.createElement("div",{style:card},React.createElement("h2",{style:{margin:"0 0 4px",fontSize:22,color:C.text}},"Subscription Status"),React.createElement("div",{style:{color:C.muted,fontSize:13,marginBottom:10}},"Current Plan: "+planInfo(sub.plan).name+" · Expires: "+sub.expires+" · Days left: "+daysLeft(sub.expires))),PLANS.map(pl=>React.createElement("div",{key:pl.id,style:Object.assign({},card,{border:"2px solid "+(sub.plan===pl.id?pl.color:C.gbr)})},React.createElement("div",{style:{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}},React.createElement("div",null,React.createElement("div",{style:{fontSize:18,fontWeight:900,color:pl.color}},pl.name),React.createElement("div",{style:{fontSize:21,fontWeight:900,color:C.text}},fmt(pl.price)+"/month"),React.createElement("div",{style:{fontSize:12,color:C.muted}},pl.features.join(" · "))),sub.plan===pl.id&&chip("Active",C.gbg,C.green)),React.createElement("div",{style:{display:"flex",gap:8,marginTop:12}},React.createElement("button",{style:Object.assign({},btn,{flex:1}),onClick:()=>saveSub(pl.id,"eSewa")},sub.plan===pl.id?"Renew Plan":"Pay eSewa"),React.createElement("button",{style:Object.assign({},btn2,{flex:1}),onClick:()=>saveSub(pl.id,"Khalti")},sub.plan===pl.id?"Renew Khalti":"Pay Khalti")))));
  const schedule = React.createElement("div",{style:{padding:"18px 14px 0"}},React.createElement("div",{style:card},React.createElement("h2",{style:{margin:"0 0 12px",fontSize:22,color:C.text}},"Availability Calendar"),React.createElement("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}},["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d,i)=>React.createElement("button",{key:d,style:{border:"1px solid "+C.gbr,borderRadius:13,padding:12,background:avail[i]?C.gbg:C.white,color:avail[i]?C.green:C.muted,fontWeight:900},onClick:()=>setAvail(a=>Object.assign({},a,{[i]:!a[i]}))},d+" · "+(avail[i]?"Available":"Off")))),React.createElement("button",{style:Object.assign({},btn,{width:"100%",marginTop:14}),onClick:()=>push("📅","Schedule saved","Availability updated.")},"Save Schedule")),
  React.createElement("div",{style:card},
    React.createElement("h2",{style:{margin:"0 0 12px",fontSize:18,color:C.text}},"Block Specific Dates"),
    React.createElement("p",{style:{color:C.muted,fontSize:12,marginBottom:10}},"Block dates for holidays, personal leave, etc."),
    React.createElement("input",{type:"date",id:"blockDateInput",style:Object.assign({},input,{marginBottom:8}),min:new Date().toISOString().slice(0,10)}),
    React.createElement("input",{style:Object.assign({},input,{marginBottom:8}),placeholder:"Reason (optional)",id:"blockDateReason"}),
    React.createElement("button",{style:Object.assign({},btn,{width:"100%"}),onClick:()=>{
      const d=document.getElementById("blockDateInput").value;
      const r=document.getElementById("blockDateReason").value;
      if(!d){push("⚠️","Select a date","Please pick a date to block.");return;}
      const key="g8_avail_overrides_"+((workerData&&workerData.email)||workerSettings.phone||"worker");
      const all=readLS(key,[]);
      const exists=all.find(x=>x.date===d);
      if(!exists){writeLS(key,[{date:d,reason:r||"Blocked",isAvailable:false},...all]);}
      push("🚫","Date blocked",d+" marked as unavailable.");
    }},"Block This Date"),
    (()=>{const key="g8_avail_overrides_"+((workerData&&workerData.email)||workerSettings.phone||"worker");const overrides=readLS(key,[]);
    return overrides.length===0?null:React.createElement("div",{style:{marginTop:10}},
      React.createElement("div",{style:{fontSize:12,color:C.muted,marginBottom:6,fontWeight:700}},"Blocked dates:"),
      overrides.slice(0,10).map(o=>React.createElement("div",{key:o.date,style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:"1px solid "+C.gbr}},
        React.createElement("div",null,React.createElement("b",{style:{fontSize:13}},o.date),React.createElement("div",{style:{fontSize:11,color:C.muted}},o.reason||"Blocked")),
        React.createElement("button",{style:{border:"none",background:"#FFEBEE",color:C.red,borderRadius:8,padding:"4px 10px",fontSize:11,fontWeight:900,cursor:"pointer"},onClick:()=>{const k="g8_avail_overrides_"+((workerData&&workerData.email)||workerSettings.phone||"worker");writeLS(k,readLS(k,[]).filter(x=>x.date!==o.date));push("✅","Date unblocked",o.date+" is available again.");}},"Remove"))));})()));
  const reviews = React.createElement("div",{style:{padding:"18px 14px 0"}},React.createElement("h2",{style:{margin:"0 0 12px",fontSize:22,color:C.text}},"Reviews"),completed.filter(b=>b.review).length===0?React.createElement("div",{style:Object.assign({},card,{textAlign:"center",padding:45,color:C.muted})},"⭐ No reviews yet"):completed.filter(b=>b.review).map(b=>React.createElement("div",{key:b.id,style:card},React.createElement("div",{style:{display:"flex",justifyContent:"space-between"}},React.createElement("b",null,b.cust),React.createElement("div",null,[1,2,3,4,5].map(n=>React.createElement("span",{key:n,style:{opacity:n<=b.review.rating?1:.25}},"⭐")))),React.createElement("p",{style:{color:C.muted,fontStyle:"italic"}},"\""+b.review.text+"\""),b.review.reply?React.createElement("div",{style:{background:C.gbg,borderRadius:10,padding:10}},React.createElement("b",{style:{color:C.green}},"Your Reply: "),b.review.reply):React.createElement("div",null,React.createElement("textarea",{style:input,placeholder:"Write a public reply...",value:replyTxt[b.id]||"",onChange:e=>setReplyTxt(r=>Object.assign({},r,{[b.id]:e.target.value}))}),React.createElement("button",{style:Object.assign({},btn,{width:"100%"}),onClick:()=>{const text=(replyTxt[b.id]||"").trim(); if(text){setBookings(bs=>bs.map(x=>x.id===b.id?Object.assign({},x,{review:Object.assign({},x.review,{reply:text})}):x));const bAll=readLS("g8_bks",[]);writeLS("g8_bks",bAll.map(xb=>xb.id===b.id?Object.assign({},xb,{review:Object.assign({},xb.review,{reply:text})}):xb));}}},"Post Reply")))));
  // ── WORKER SETTINGS SCREEN ──────────────────────────────────────
  const saveWorkerDocLocal = (docKey, e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const next = Object.assign({}, workerDocs, { [docKey]: { name: file.name, url: ev.target.result, savedAt: new Date().toLocaleString() } });
      setWorkerDocs(next);
      writeLS("g8_worker_docs_" + ((workerData && workerData.email) || "w"), next);
      push("📄", "Document saved", file.name + " uploaded locally.");
    };
    reader.readAsDataURL(file);
  };

  const DOC_LIST = [
    { key: "cit_front",   label: "Citizenship Card — Front",    icon: "🪪", required: true },
    { key: "cit_back",    label: "Citizenship Card — Back",     icon: "🪪", required: true },
    { key: "selfie",      label: "Face Photo / Selfie",         icon: "🤳", required: true },
    { key: "passport",    label: "Passport (if applicable)",    icon: "📘", required: false },
    { key: "nat_id",      label: "National ID Card",            icon: "🪪", required: false },
    { key: "licence",     label: "Driving Licence",             icon: "🚗", required: false },
    { key: "work_cert",   label: "Work Experience Certificate", icon: "📋", required: false },
    { key: "skill_cert",  label: "Skill / Trade Certificate",   icon: "🏆", required: false },
    { key: "portfolio1",  label: "Portfolio Photo 1",           icon: "📷", required: false },
    { key: "portfolio2",  label: "Portfolio Photo 2",           icon: "📷", required: false },
    { key: "portfolio3",  label: "Portfolio Photo 3",           icon: "📷", required: false },
  ];

  const saveWorkshopFileLocal = (kind, e) => {
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const item = { id:"WD-"+Date.now(), kind, name:file.name, type:file.type, data:ev.target.result, uploadedAt:new Date().toISOString() };
      setWorkshopForm(v => Object.assign({}, v, { documents:[item, ...(v.documents||[])] }));
      push("📄","Workshop document added",file.name+" saved locally for admin review.");
    };
    reader.readAsDataURL(file);
  };
  const submitWorkshopRegistration = () => {
    if(!String(workshopForm.shopName||"").trim()) { alert("Enter workshop/shop name."); return; }
    const loc = workshopForm.location || {};
    const patch = Object.assign({}, workshopForm, { id:workshopForm.id || ("WS-"+Date.now()), workerId:workerWorkshopId, ownerName:workshopForm.ownerName||workerSettings.name, phone:workshopForm.phone||workerSettings.phone, email:workshopForm.email||workerSettings.email, status:"pending", submittedAt:new Date().toISOString(), location:Object.assign({x:50,y:50}, loc, { label: loc.label || workerSettings.address || workshopForm.area || "Kathmandu" }) });
    const all = readLS("g8_workshops", []);
    writeLS("g8_workshops", [patch, ...all.filter(w=>w.id!==patch.id && w.workerId!==workerWorkshopId)]);
    setWorkshopForm(patch);
    GSV4.addNotif("admin","Workshop verification pending",(patch.shopName||"Workshop")+" submitted roadside documents.","🚗",{workshopId:patch.id});
    g8Audit("Workshop registration submitted", { workshopId:patch.id, shopName:patch.shopName, workerId:workerWorkshopId });
    push("✅","Workshop submitted","Admin will verify your shop before it appears in Roadside Assistance.");
  };

  const FAQ_LIST = [
    ["How do I get approved?", "Upload your citizenship card (front & back) and selfie under Verification. Admin will review and approve your profile within 24 hours."],
    ["How do I receive bookings?", "Keep your status Online and check the Feed tab regularly. Accept booking requests from your Home dashboard."],
    ["How is my payout calculated?", "GharSewa deducts 10% platform commission + 1.5% TDS. Request payout from the Earnings tab (minimum NPR 500)."],
    ["When will I get paid?", "Payouts are processed within 2-3 working days after admin approval. You will receive an SMS notification."],
    ["What if a customer disputes a job?", "Raise a dispute from the booking card. Admin will contact both parties and resolve within 48 hours."],
    ["Can I work in multiple areas?", "Yes. Update your service areas in Settings → Profile. You will receive requests from all selected areas."],
    ["What subscription plan do I need?", "Any active plan (Basic/Standard/Premium) allows you to accept bookings. Premium gives you priority listing and more visibility."],
  ];

  const SETTING_META = {
    menu:{label:"Worker Settings", icon:"⚙️", sub:"Profile, workshop, plans and support"},
    profile:{label:"Profile", icon:"👤", sub:"Personal details, services, area and availability"},
    verification:{label:"Worker Verification", icon:"📄", sub:"Upload citizenship, selfie and skill documents"},
    workshop:{label:"Workshop Verification", icon:"🚗", sub:"Register shop, PAN and roadside documents"},
    subscription:{label:"Subscription Plans", icon:"💳", sub:"Choose, renew or upgrade your worker plan"},
    schedule:{label:"Availability", icon:"📅", sub:"Working days, hours and blocked dates"},
    support:{label:"Support", icon:"🎧", sub:"Contact admin and submit support tickets"},
    faq:{label:"FAQ", icon:"❓", sub:"Common worker questions"}
  };
  const settingRow = (id, icon, title, sub, badge) => React.createElement("button", {
    key:id, onClick:()=>setSettingsTab(id),
    style:{width:"100%",border:"1px solid "+C.gbr,background:C.white,borderRadius:15,padding:"13px 14px",marginBottom:10,display:"flex",alignItems:"center",gap:12,textAlign:"left",fontFamily:"inherit",cursor:"pointer",boxShadow:"0 2px 8px rgba(0,0,0,.03)"}
  },
    React.createElement("div",{style:{width:42,height:42,borderRadius:14,background:C.gbg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}},icon),
    React.createElement("div",{style:{flex:1,minWidth:0}},
      React.createElement("div",{style:{fontSize:14,fontWeight:900,color:C.text,display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}},title,badge&&React.createElement("span",{style:{fontSize:9,fontWeight:900,background:badge.bg||C.al,color:badge.color||C.ad,borderRadius:20,padding:"2px 7px"}},badge.text)),
      React.createElement("div",{style:{fontSize:11,color:C.muted,lineHeight:1.4,marginTop:2}},sub)),
    React.createElement("div",{style:{fontSize:18,color:C.muted}},"›")
  );
  const backToWorkerSettings = () => React.createElement("div",{style:{padding:"0 14px 12px"}},
    React.createElement("button",{style:{border:"none",background:"transparent",color:C.wg,fontWeight:900,fontFamily:"inherit",fontSize:13,cursor:"pointer",padding:"6px 0"},onClick:()=>setSettingsTab("menu")},"‹ Back to Settings"),
    React.createElement("div",{style:{fontSize:20,fontWeight:900,color:C.text,marginTop:2}},(SETTING_META[settingsTab]||{}).icon+" "+((SETTING_META[settingsTab]||{}).label||"Settings")),
    React.createElement("div",{style:{fontSize:12,color:C.muted,marginTop:3,lineHeight:1.5}},(SETTING_META[settingsTab]||{}).sub||"")
  );

  const workerSettingsScreen = React.createElement("div", { style: { padding: "0 0 80px" } },
    // Header — show worker name/phone only on the main Settings page, not on sub-pages
    settingsTab === "menu" && React.createElement("div", { style: { background: "linear-gradient(135deg," + C.wg + "," + C.wl + ")", padding: "18px 16px 14px", marginBottom: 12 } },
      React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 14 } },
        React.createElement("div", { style: { width: 56, height: 56, borderRadius: 28, background: "rgba(255,255,255,.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, border: "2px solid rgba(255,255,255,.5)" } }, "👷"),
        React.createElement("div", null,
          React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: C.white } }, workerSettings.name),
          React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.8)" } }, workerSettings.phone),
          React.createElement("div", { style: { marginTop: 5, display: "flex", gap: 6 } },
            React.createElement("span", { style: { background: "rgba(255,255,255,.2)", color: C.white, borderRadius: 8, padding: "2px 8px", fontSize: 10, fontWeight: 800 } }, planInfo(sub.plan).name + " Plan"),
            React.createElement("span", { style: { background: "rgba(255,255,255,.2)", color: C.white, borderRadius: 8, padding: "2px 8px", fontSize: 10, fontWeight: 800 } }, workerSettings.status))))),

    // Settings menu — vertical customer-style list, no sideways scrolling
    settingsTab === "menu" && React.createElement("div", { style: { padding: "0 14px 12px" } },
      settingRow("profile", "👤", "Profile", "Personal information, services, area, price and availability"),
      settingRow("verification", "📄", "Worker Verification", "Upload citizenship, selfie and skill documents", DOC_LIST.filter(d=>d.required&&!workerDocs[d.key]).length ? {text:"Needs docs", bg:"#FFEBEE", color:C.red} : {text:"Ready", bg:C.gbg, color:C.green}),
      settingRow("workshop", "🚗", "Workshop Verification", "Upload shop documents, PAN/VAT and register for roadside assistance", (workshopForm.status&&workshopForm.status!=="draft") ? {text:String(workshopForm.status).toUpperCase(), bg:workshopForm.status==="approved"?C.gbg:"#FFF8E1", color:workshopForm.status==="approved"?C.green:"#E65100"} : {text:"Optional", bg:C.surface, color:C.muted}),
      settingRow("subscription", "💳", "Plans & Subscription", "Current plan, renew, upgrade and mock payment", {text:planInfo(sub.plan).name, bg:C.gbg, color:C.green}),
      settingRow("schedule", "📅", "Availability", "Working days, hours and unavailable dates"),
      settingRow("support", "🎧", "Support", "Contact admin or send a support ticket"),
      settingRow("faq", "❓", "FAQ", "Common questions about work, payout and verification"),
      React.createElement("button", { style: { width:"100%", border:"1px solid #FFCDD2", background:"#FFEBEE", color:C.red, borderRadius:15, padding:"13px 14px", marginTop:4, fontWeight:900, fontFamily:"inherit", cursor:"pointer", textAlign:"left" }, onClick:onLogout }, "🚪 Sign Out")),

    settingsTab !== "menu" && backToWorkerSettings(),

    // ── PROFILE TAB ───────────────────────────────────────────────
    settingsTab === "profile" && React.createElement("div", { style: { padding: "0 14px" } },
      React.createElement("div", { style: Object.assign({}, card, { marginBottom: 12 }) },
        React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.text, marginBottom: 12 } }, "👤 Personal Details"),
        [["Full Name", "name", "text", "Your full legal name"],
         ["Phone Number", "phone", "tel", "9811111111"],
         ["Email Address", "email", "email", "you@email.com"],
         ["Date of Birth", "dob", "date", ""],
         ["Home Address", "address", "text", "Kathmandu, Nepal"]
        ].map(([label, key, type, ph]) => React.createElement("div", { key, style: { marginBottom: 10 } },
          React.createElement("label", { style: { fontSize: 11, fontWeight: 800, color: C.muted, display: "block", marginBottom: 4 } }, label),
          React.createElement("input", { style: input, type, placeholder: ph, value: workerSettings[key] || "",
            onChange: e => setWorkerSettings(v => Object.assign({}, v, { [key]: e.target.value })) }))),
        React.createElement("div", { style: { marginBottom: 10 } },
          React.createElement("label", { style: { fontSize: 11, fontWeight: 800, color: C.muted, display: "block", marginBottom: 4 } }, "Gender"),
          React.createElement("select", { style: input, value: workerSettings.gender || "",
            onChange: e => setWorkerSettings(v => Object.assign({}, v, { gender: e.target.value })) },
            React.createElement("option", { value: "" }, "Select gender"),
            ["Male", "Female", "Other", "Prefer not to say"].map(g => React.createElement("option", { key: g, value: g }, g)))),
        React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.text, margin: "14px 0 10px" } }, "🔧 Service Details"),
        React.createElement("div", { style: { marginBottom: 10 } },
          React.createElement("label", { style: { fontSize: 11, fontWeight: 800, color: C.muted, display: "block", marginBottom: 4 } }, "Service Category"),
          React.createElement("select", { style: input, value: workerSettings.service,
            onChange: e => setWorkerSettings(v => Object.assign({}, v, { service: e.target.value })) },
            SERVICES.map(s => React.createElement("option", { key: s.id, value: s.id }, s.icon + " " + s.label)))),
        React.createElement("div", { style: { marginBottom: 10 } },
          React.createElement("label", { style: { fontSize: 11, fontWeight: 800, color: C.muted, display: "block", marginBottom: 4 } }, "Service Area"),
          React.createElement("select", { style: input, value: workerSettings.area,
            onChange: e => setWorkerSettings(v => Object.assign({}, v, { area: e.target.value })) },
            AREAS.map(a => React.createElement("option", { key: a.id, value: a.id }, a.name)))),
        [["Base Price (NPR)", "price", "number", "800"],
         ["Years of Experience", "exp", "number", "3"]
        ].map(([label, key, type, ph]) => React.createElement("div", { key, style: { marginBottom: 10 } },
          React.createElement("label", { style: { fontSize: 11, fontWeight: 800, color: C.muted, display: "block", marginBottom: 4 } }, label),
          React.createElement("input", { style: input, type, placeholder: ph, value: workerSettings[key] || "",
            onChange: e => setWorkerSettings(v => Object.assign({}, v, { [key]: e.target.value })) }))),
        React.createElement("div", { style: { marginBottom: 10 } },
          React.createElement("label", { style: { fontSize: 11, fontWeight: 800, color: C.muted, display: "block", marginBottom: 4 } }, "Bio / Skills (shown to customers)"),
          React.createElement("textarea", { style: Object.assign({}, input, { minHeight: 80 }), placeholder: "Describe your skills and experience...",
            value: workerSettings.bio || "", onChange: e => setWorkerSettings(v => Object.assign({}, v, { bio: e.target.value })) })),
        React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.text, margin: "14px 0 10px" } }, "🟢 Availability Status"),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 12 } },
          ["Online", "Busy", "Away"].map(st => React.createElement("button", { key: st,
            style: { border: "none", borderRadius: 12, padding: "10px 4px", fontWeight: 900, fontSize: 12, cursor: "pointer",
              background: workerSettings.status === st ? C.wg : C.surface,
              color: workerSettings.status === st ? C.white : C.muted },
            onClick: () => setWorkerSettings(v => Object.assign({}, v, { status: st })) }, st))),
        React.createElement("label", { style: { display: "flex", alignItems: "center", gap: 10, fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 14 } },
          React.createElement("input", { type: "checkbox", style: { width: 18, height: 18 }, checked: !!workerSettings.emergency,
            onChange: e => setWorkerSettings(v => Object.assign({}, v, { emergency: e.target.checked })) }),
          "Available for 24/7 emergencies"),
        React.createElement("button", { style: Object.assign({}, btn, { width: "100%", padding: 14, fontSize: 15 }),
          onClick: () => { try { localStorage.setItem("g8_worker", JSON.stringify(Object.assign({}, workerData || {}, workerSettings))); } catch(e){} push("✅", "Profile saved", "Your details have been updated."); } }, "💾 Save & Update Profile")),
      React.createElement("div", { style: Object.assign({}, card, { background: "#FFEBEE", border: "1px solid #FFCDD2" }) },
        React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: C.red, marginBottom: 8 } }, "Sign Out"),
        React.createElement("button", { style: Object.assign({}, btn, { width: "100%", background: C.red }),
          onClick: onLogout }, "Sign Out of GharSewa"))),

    // ── VERIFICATION TAB ──────────────────────────────────────────
    settingsTab === "verification" && React.createElement("div", { style: { padding: "0 14px" } },
      React.createElement("div", { style: Object.assign({}, card, { background: "#E3F2FD", border: "1px solid #90CAF9", marginBottom: 12 }) },
        React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: "#1565C0", marginBottom: 4 } }, "📋 Document Verification"),
        React.createElement("div", { style: { fontSize: 12, color: "#1565C0" } }, "Upload your legal documents for admin review. Required documents marked with ★. Files are stored securely.")),
      DOC_LIST.map(doc => {
        const saved = workerDocs[doc.key];
        return React.createElement("div", { key: doc.key, style: Object.assign({}, card, { border: "1px solid " + (saved ? C.gbr : doc.required ? "#FFCDD2" : C.abr), marginBottom: 10 }) },
          React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 } },
            React.createElement("div", { style: { display: "flex", gap: 10, alignItems: "center" } },
              React.createElement("span", { style: { fontSize: 24 } }, doc.icon),
              React.createElement("div", null,
                React.createElement("div", { style: { fontSize: 13, fontWeight: 900, color: C.text } },
                  doc.label, doc.required && React.createElement("span", { style: { color: C.red, marginLeft: 4 } }, "★")),
                saved
                  ? React.createElement("div", { style: { fontSize: 10, color: C.green, fontWeight: 800 } }, "✅ Uploaded: " + saved.name)
                  : React.createElement("div", { style: { fontSize: 10, color: C.muted } }, doc.required ? "Required — not uploaded yet" : "Optional"))),
            saved && React.createElement("button", { style: { border: "none", background: "#FFEBEE", color: C.red, borderRadius: 8, padding: "4px 10px", fontSize: 10, fontWeight: 800, cursor: "pointer" },
              onClick: () => { const next = Object.assign({}, workerDocs); delete next[doc.key]; setWorkerDocs(next); writeLS("g8_worker_docs_" + ((workerData && workerData.email) || "w"), next); } }, "Remove")),
          React.createElement("label", { style: { display: "flex", alignItems: "center", gap: 8, background: saved ? C.gbg : C.al, border: "1px dashed " + (saved ? C.gbr : C.ad), borderRadius: 10, padding: "10px 14px", cursor: "pointer", fontWeight: 800, fontSize: 12, color: saved ? C.green : C.ad } },
            React.createElement("span", { style: { fontSize: 18 } }, saved ? "🔄" : "📤"),
            saved ? "Replace Document" : "Tap to Upload",
            React.createElement("input", { type: "file", accept: "image/*,.pdf", style: { display: "none" },
              onChange: e => saveWorkerDocLocal(doc.key, e) })));
      }),
      React.createElement("div", { style: Object.assign({}, card, { background: "#FFF8E1", border: "1px solid #FFE0B2" }) },
        React.createElement("div", { style: { fontSize: 13, fontWeight: 900, color: "#E65100", marginBottom: 6 } }, "⏳ Verification Status"),
        React.createElement("div", { style: { fontSize: 12, color: "#E65100" } },
          DOC_LIST.filter(d => d.required && !workerDocs[d.key]).length === 0
            ? "✅ All required documents uploaded! Admin will review within 24 hours."
            : "Missing: " + DOC_LIST.filter(d => d.required && !workerDocs[d.key]).map(d => d.label).join(", "))),
      ["portfolio1","portfolio2","portfolio3"].some(k => workerDocs[k]) && React.createElement("div", { style: Object.assign({}, card) },
        React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: C.text, marginBottom: 10 } }, "📷 My Portfolio Gallery"),
        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 } },
          ["portfolio1","portfolio2","portfolio3"].filter(k => workerDocs[k]).map(k =>
            React.createElement("div", { key: k, style: { position: "relative", paddingBottom: "100%", overflow: "hidden", borderRadius: 12 } },
              React.createElement("img", { src: workerDocs[k].url, alt: k, style: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" } }))))),
      React.createElement("div", { style: Object.assign({}, card, { marginTop: 12, background: C.gbg, border: "1px solid " + C.gbr }) },
        React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: C.green, marginBottom: 6 } }, "✅ Submit Worker Verification"),
        React.createElement("div", { style: { fontSize: 12, color: C.muted, lineHeight: 1.5, marginBottom: 10 } }, "After uploading required documents, submit them for admin review. Admin can approve, reject, or request more documents."),
        React.createElement("button", { style: Object.assign({}, btn, { width: "100%", opacity: DOC_LIST.filter(d => d.required && !workerDocs[d.key]).length ? .45 : 1 }),
          onClick: () => { const missing = DOC_LIST.filter(d => d.required && !workerDocs[d.key]); if (missing.length) { alert("Upload required documents first: " + missing.map(d=>d.label).join(", ")); return; } const rec = { id:"WV-"+Date.now(), workerId:((workerData&&workerData.email)||workerSettings.phone||"worker"), name:workerSettings.name, phone:workerSettings.phone, email:workerSettings.email, docs:workerDocs, status:"pending", submittedAt:new Date().toISOString() }; const all = readLS("g8_worker_verifications", []); writeLS("g8_worker_verifications", [rec, ...all.filter(x=>x.workerId!==rec.workerId)]); GSV4.addNotif("admin","Worker verification pending", workerSettings.name+" submitted documents.","📄",{workerId:rec.workerId}); g8Audit("Worker verification submitted", { workerId:rec.workerId, name:rec.name }); push("✅","Verification submitted","Admin will review your worker documents within 24-48 hours."); } }, "Submit Documents for Admin Review"))),

    // ── SUBSCRIPTION TAB ──────────────────────────────────────────
    settingsTab === "subscription" && React.createElement("div", { style: { padding: "0 14px" } },
      daysLeft(sub.expires) <= 0 && React.createElement("div", { style: { background: "#FFEBEE", border: "1px solid #FFCDD2", borderRadius: 14, padding: 14, marginBottom: 12 } },
        React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: C.red, marginBottom: 4 } }, "🚫 Subscription Expired"),
        React.createElement("div", { style: { fontSize: 12, color: C.red, lineHeight: 1.5 } }, "Your profile is hidden from customer search and you cannot receive new bookings. Renew now to go live again.")),
      daysLeft(sub.expires) > 0 && daysLeft(sub.expires) <= 5 && React.createElement("div", { style: { background: "#FFF8E1", border: "1px solid #FFE0B2", borderRadius: 14, padding: 14, marginBottom: 12 } },
        React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: "#E65100", marginBottom: 4 } }, "⏳ Expiring Soon"),
        React.createElement("div", { style: { fontSize: 12, color: "#E65100" } }, "Your subscription expires in " + daysLeft(sub.expires) + " day(s). Renew to avoid losing visibility to customers.")),
      React.createElement("div", { style: Object.assign({}, card, { background: "linear-gradient(135deg," + C.wg + "," + C.wl + ")", border: "none", marginBottom: 14 }) },
        React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: C.white, marginBottom: 4 } }, "Current Plan"),
        React.createElement("div", { style: { fontSize: 24, fontWeight: 900, color: C.white } }, planInfo(sub.plan).name),
        React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.8)", marginTop: 4 } }, daysLeft(sub.expires) > 0 ? ("Expires: " + sub.expires + " · " + daysLeft(sub.expires) + " days left") : "Expired on " + sub.expires)),
      React.createElement("div", { style: Object.assign({}, card, { background: C.al, marginBottom: 14 }) },
        React.createElement("div", { style: { fontSize: 12, fontWeight: 800, color: C.ad, marginBottom: 6 } }, "📈 What each plan gives you"),
        React.createElement("div", { style: { fontSize: 11, color: C.ad, lineHeight: 1.7 } },
          "• Basic / Standard — listed normally, sorted by rating" + String.fromCharCode(10) + "• Premium — ⭐ Featured badge + always shown first in customer search, regardless of rating")),
      PLANS.map(pl => React.createElement("div", { key: pl.id, style: Object.assign({}, card, { border: "2px solid " + (sub.plan === pl.id ? pl.color : C.gbr), marginBottom: 12 }) },
        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 } },
          React.createElement("div", null,
            React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: pl.color } }, pl.name + (pl.id === "premium" ? " ⭐" : "")),
            React.createElement("div", { style: { fontSize: 22, fontWeight: 900, color: C.text } }, fmt(pl.price) + "/month"),
            React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 4, lineHeight: 1.6 } }, pl.features.map((f, i) => React.createElement("div", { key: i }, "✓ " + f)))),
          sub.plan === pl.id && isSubActive(sub) && React.createElement("span", { style: { background: C.gbg, color: C.green, borderRadius: 10, padding: "4px 10px", fontSize: 11, fontWeight: 900 } }, "✅ Active")),
        React.createElement("div", { style: { display: "flex", gap: 8 } },
          React.createElement("button", { style: Object.assign({}, btn, { flex: 1 }),
            onClick: () => saveSub(pl.id, "eSewa") }, sub.plan === pl.id ? "Renew with eSewa" : "Pay with eSewa"),
          React.createElement("button", { style: Object.assign({}, btn2, { flex: 1 }),
            onClick: () => saveSub(pl.id, "Khalti") }, sub.plan === pl.id ? "Renew Khalti" : "Pay Khalti")))),

    // ── WORKSHOP REGISTRATION TAB ───────────────────────────────
    settingsTab === "workshop" && React.createElement("div", { style: { padding: "0 14px" } },
      React.createElement("div", { style: Object.assign({}, card, { marginBottom: 12, border:"1px solid #FCA5A5" }) },
        React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.text, marginBottom: 6 } }, "🚗 Register Roadside Workshop"),
        React.createElement("div", { style: { fontSize: 11, color: C.muted, lineHeight: 1.6, marginBottom: 12 } }, "For Instant Services → Roadside Assistance. Admin verifies documents before customers can connect to your shop by live location."),
        [["Shop / Workshop Name","shopName","text","e.g. Highway Auto Repair"],["Owner Name","ownerName","text","Owner legal name"],["Phone","phone","tel","98XXXXXXXX"],["PAN / VAT Number","panVat","text","PAN/VAT number if available"],["Workshop Type","type","text","Car, Bike, Scooter, Truck, EV, Towing, Tyre"],["Service Area","area","text","Kathmandu / Highway / Baneshwor"],["Opening Hours","openingHours","text","24/7 or 8 AM - 8 PM"],["Shop Location / Landmark","locLabel","text","Near Kalanki chowk"]].map(([label,key,type,ph]) => React.createElement("div", { key, style: { marginBottom: 10 } },
          React.createElement("label", { style: { fontSize: 11, fontWeight: 800, color: C.muted, display: "block", marginBottom: 4 } }, label),
          React.createElement("input", { style: input, type, placeholder: ph, value: key==="locLabel" ? ((workshopForm.location&&workshopForm.location.label)||"") : (workshopForm[key]||""),
            onChange: e => setWorkshopForm(v => key==="locLabel" ? Object.assign({}, v, { location:Object.assign({}, v.location||{}, { label:e.target.value }) }) : Object.assign({}, v, { [key]: e.target.value })) }))),
        React.createElement("div", { style:{background:C.gbg,border:"1px solid "+C.gbr,borderRadius:12,padding:10,marginBottom:12} },
          React.createElement("label", { style: { display:"flex", gap:8, alignItems:"center", fontSize:12, fontWeight:800, marginBottom:8 } },
            React.createElement("input", { type:"checkbox", checked:!!workshopForm.roadsideEligible, onChange:e=>setWorkshopForm(v=>Object.assign({},v,{roadsideEligible:e.target.checked})) }),
            "Available for roadside live-location requests"),
          React.createElement("label", { style: { display:"flex", gap:8, alignItems:"center", fontSize:12, fontWeight:800 } },
            React.createElement("input", { type:"checkbox", checked:!!workshopForm.emergencyAvailable, onChange:e=>setWorkshopForm(v=>Object.assign({},v,{emergencyAvailable:e.target.checked})) }),
            "Available for emergency/after-hours roadside support")),
        React.createElement("div", { style: { fontSize: 13, fontWeight: 900, color: C.text, margin:"2px 0 8px" } }, "📎 Workshop Documents"),
        React.createElement("div", { style: { fontSize: 11, color: C.muted, lineHeight:1.5, marginBottom:10 } }, "Upload documents once so admin can verify the shop without asking again. These files stay private and visible only to admin review."),
        React.createElement("div", { style: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 } },
          ["Owner ID / Citizenship","Shop Registration Document","PAN / VAT Document","Workshop Photos","Mechanic Certificate"].map(label => React.createElement("label", { key:label, style:{border:"1px dashed "+C.gbr, borderRadius:12, padding:10, textAlign:"center", fontSize:11, fontWeight:800, color:C.text, cursor:"pointer",minHeight:54,display:"flex",alignItems:"center",justifyContent:"center"} }, "📎 "+label, React.createElement("input", { type:"file", accept:"image/*,.pdf", style:{display:"none"}, onChange:e=>saveWorkshopFileLocal(label,e) })))),
        (workshopForm.documents||[]).length>0 && React.createElement("div", { style:{marginBottom:10} }, (workshopForm.documents||[]).slice(0,6).map(d=>React.createElement("div", { key:d.id, style:{display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:11,padding:"6px 0",borderBottom:"1px solid "+C.gbr} },
          React.createElement("span", null, "✅ "+d.kind+" · "+d.name),
          React.createElement("button", { style:{border:"none",background:"#FFEBEE",color:C.red,borderRadius:7,padding:"3px 7px",fontSize:10,fontWeight:800,cursor:"pointer"}, onClick:()=>setWorkshopForm(v=>Object.assign({},v,{documents:(v.documents||[]).filter(x=>x.id!==d.id)})) }, "Remove")))),
        React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 10 } }, "Documents attached: "+((workshopForm.documents||[]).length)+" · Status: "+(workshopForm.status||"draft")+" · Admin-only review"),
        React.createElement("button", { style: Object.assign({}, btn, { width:"100%" }), onClick: submitWorkshopRegistration }, workshopForm.status==="approved" ? "Update & Resubmit" : "Submit for Admin Verification")
      )
    ),

    // ── SCHEDULE TAB ─────────────────────────────────────────────
    settingsTab === "schedule" && React.createElement("div", { style: { padding: "0 14px" } }, schedule),

    // ── SUPPORT TAB ───────────────────────────────────────────────
    settingsTab === "support" && React.createElement("div", { style: { padding: "0 14px" } },
      React.createElement("div", { style: Object.assign({}, card, { background: "#E3F2FD", border: "1px solid #90CAF9", marginBottom: 12 }) },
        React.createElement("div", { style: { fontSize: 22 } }, "🎧"),
        React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: "#1565C0", marginTop: 4 } }, "Worker Support"),
        React.createElement("div", { style: { fontSize: 12, color: "#1565C0", marginTop: 3 } }, "We usually respond within 2-4 hours. Available 8am – 8pm daily.")),
      React.createElement("div", { style: card },
        React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: C.text, marginBottom: 12 } }, "Submit a Support Ticket"),
        React.createElement("div", { style: { marginBottom: 10 } },
          React.createElement("label", { style: { fontSize: 11, fontWeight: 800, color: C.muted, display: "block", marginBottom: 4 } }, "Issue Type"),
          React.createElement("select", { style: input, value: ticketType, onChange: e => setTicketType(e.target.value) },
            ["Booking Problem", "Payment / Payout Issue", "Verification / Document", "Customer Complaint", "App Bug or Error", "Account Suspended", "Other"].map(x => React.createElement("option", { key: x }, x)))),
        React.createElement("div", { style: { marginBottom: 12 } },
          React.createElement("label", { style: { fontSize: 11, fontWeight: 800, color: C.muted, display: "block", marginBottom: 4 } }, "Describe your issue"),
          React.createElement("textarea", { style: Object.assign({}, input, { minHeight: 100, resize: "vertical" }),
            placeholder: "Write your problem in detail...", value: ticketMsg, onChange: e => setTicketMsg(e.target.value) })),
        ticketSent
          ? React.createElement("div", { style: { background: C.gbg, border: "1px solid " + C.gbr, borderRadius: 12, padding: 14, textAlign: "center", color: C.green, fontWeight: 900 } }, "✅ Ticket sent! Admin will contact you soon.")
          : React.createElement("button", { style: Object.assign({}, btn, { width: "100%", opacity: ticketMsg.trim() ? 1 : 0.4 }),
              onClick: () => { if (!ticketMsg.trim()) return; push("🎧", "Support ticket sent", "Admin will contact you soon."); setTicketSent(true); setTimeout(() => { setTicketSent(false); setTicketMsg(""); }, 4000); } }, "📤 Send Support Ticket")),
      React.createElement("div", { style: card },
        React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: C.text, marginBottom: 12 } }, "Direct Contact"),
        [["📞", "Helpline", "9800000000"], ["📧", "Email", "support@gharsewa.demo"], ["💬", "WhatsApp", "9800000000"], ["📍", "Office", "Thamel, Kathmandu"]].map(([ic, label, val]) =>
          React.createElement("div", { key: label, style: { display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid " + C.abr } },
            React.createElement("div", { style: { fontSize: 22, width: 36, textAlign: "center" } }, ic),
            React.createElement("div", null,
              React.createElement("div", { style: { fontSize: 11, fontWeight: 800, color: C.muted } }, label),
              React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: C.text } }, val))))),

    // ── FAQ TAB ───────────────────────────────────────────────────
    settingsTab === "faq" && React.createElement("div", { style: { padding: "0 14px" } }, React.createElement("div", { style: { fontSize: 22, fontWeight: 900, color: C.text, marginBottom: 14 } }, "❓ Frequently Asked Questions"), FAQ_LIST.map((q, i) => React.createElement("div", { key: i, style: Object.assign({}, card, { marginBottom: 8, cursor: "pointer" }), onClick: () => setFaqOpen(o => Object.assign({}, o, { [i]: !o[i] })) }, React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } }, React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: C.text, flex: 1, paddingRight: 8 } }, q[0]), React.createElement("span", { style: { fontSize: 18, color: C.muted } }, faqOpen[i] ? "▲" : "▼")), faqOpen[i] && React.createElement("div", { style: { fontSize: 13, color: C.muted, marginTop: 10, lineHeight: 1.6, paddingTop: 10, borderTop: "1px solid " + C.abr } }, q[1])))))));

    const alerts = React.createElement("div",{style:{padding:"18px 14px 0"}},React.createElement("h2",{style:{margin:"0 0 12px",fontSize:22,color:C.text}},"Alerts"),notifs.map(n=>React.createElement("div",{key:n.id,style:Object.assign({},card,{background:n.read?C.white:C.gbg}),onClick:()=>setNotifs(ns=>ns.map(x=>x.id===n.id?Object.assign({},x,{read:true}):x))},React.createElement("div",{style:{display:"flex",gap:10}},React.createElement("span",{style:{fontSize:25}},n.icon),React.createElement("div",null,React.createElement("b",null,n.title),React.createElement("div",{style:{fontSize:13,color:C.muted}},n.body))))));
  const body = sc==="dashboard"?home:sc==="feed"?feed:sc==="earnings"?earnings:sc==="reviews"?reviews:sc==="notifs"?alerts:sc==="settings"?workerSettingsScreen:sc==="chat"&&selChatBk?React.createElement(ChatPanel,{bookingId:selChatBk.id,role:"worker",title:"Chat with "+(selChatBk.cust||selChatBk.customer||"Customer"),onBack:()=>setSc("chats")}):sc==="chats"?React.createElement(ChatInbox,{role:"worker",worker:workerData,onOpen:(t)=>{setSelChatBk({id:t.id,cust:t.customer});setSc("chat");},title:"Worker Chats"}):home;
  const workerChatUnread = getChatThreadsForRole("worker", null, workerData).reduce((s,t)=>s+unreadForThread(t,"worker"),0);
  const nav=[{id:"dashboard",icon:"🏠",l:"Home"},{id:"feed",icon:"📢",l:"Feed",badge:requirements.length},{id:"chats",icon:"💬",l:"Chats",badge:workerChatUnread},{id:"earnings",icon:"💰",l:"Earnings"},{id:"reviews",icon:"⭐",l:"Reviews"},{id:"notifs",icon:"🔔",l:"Alerts",badge:unread},{id:"settings",icon:"⚙️",l:"Settings"}];
  return React.createElement("div",{style:{fontFamily:"system-ui,sans-serif",background:"#F0FBF5",minHeight:"100vh",maxWidth:430,margin:"0 auto",paddingBottom:86}},header,body,React.createElement("div",{style:{height:88}}),React.createElement("div",{style:{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:430,background:C.white,borderTop:"1px solid "+C.gbr,display:"flex",zIndex:50}},nav.map(item=>React.createElement("button",{key:item.id,onClick:()=>{ if(item.id==="settings") setSettingsTab("menu"); setSc(item.id); },style:{flex:1,border:"none",background:"none",padding:"8px 0",display:"flex",flexDirection:"column",alignItems:"center",gap:2,color:sc===item.id?C.wg:C.muted,fontWeight:800,position:"relative",cursor:"pointer"}},React.createElement("span",{style:{fontSize:20}},item.icon),item.badge>0&&React.createElement("span",{style:{position:"absolute",top:5,left:"50%",background:C.red,color:C.white,borderRadius:10,fontSize:9,padding:"1px 5px"}},item.badge),React.createElement("span",{style:{fontSize:9}},item.l)))));
}
// ── MAIN CUSTOMER APP ─────────────────────────────────────────────
function GharSewa() {
    const [appState, setAppState] = useState("loading");
    const [lang, setLang] = useState(localStorage.getItem("g8_lang") || "en");
    useLanguageAutoTranslate(lang);
    useEffect(() => { localStorage.setItem("g8_lang", lang); }, [lang]);
    const [user, setUser] = useState(null);
    const [workerData, setWorkerData] = useState(null);
    const [obStep, setObStep] = useState(1);
    const [role, setRole] = useState(null);
    const [authMode, setAuthMode] = useState("signup");
    const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", otp: "", otpSent: false });
    const [authBusy, setAuthBusy] = useState(false);
    const [authError, setAuthError] = useState("");
    const [wForm, setWForm] = useState({ svcs: [], area: "", price: "", exp: "", bio: "", plan: "standard", docs: false, step: 1 });
    // Nav
    const [screen, setScreen] = useState("home");
    const [homeTab, setHomeTab] = useState("services");
    const [ndMode, setNdMode] = useState("buy");
    // Filters
    const [fGroup, setFGroup] = useState("all");
    const [fArea, setFArea] = useState("all");
    const [fMax, setFMax] = useState(20000);
    const [fRat, setFRat] = useState(0);
    const [query, setQuery] = useState("");
    const [recentSearches, setRecentSearches] = useState(() => readLS("g8_recent_search", []));
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [browseQ, setBrowseQ] = useState("");
    // Booking
    const [selP, setSelP] = useState(null);
    const [bkStep, setBkStep] = useState(1);
    const [bkDate, setBkDate] = useState("");
    const [bkAddr, setBkAddr] = useState("Home - Lalitpur");
    const [bkPay, setBkPay] = useState("esewa");
    const [bkNote, setBkNote] = useState("");
    const [usePoints, setUsePoints] = useState(false);
    const [promoIn, setPromoIn] = useState("");
    const [promoDisc, setPromoDisc] = useState(0);
    const [promoMsg, setPromoMsg] = useState("");
    // Data
    const [bookings, setBookings] = useState([]);
    const [saved, setSaved] = useState([]);
    const [dashTab, setDashTab] = useState("bookings");
    const [selBk, setSelBk] = useState(null);
    const [cancelStep, setCancelStep] = useState(1);
    const [cancelR, setCancelR] = useState(null);
    const [revBk, setRevBk] = useState(null);
    const [revRat, setRevRat] = useState(5);
    const [revTxt, setRevTxt] = useState("");
    const [revTags, setRevTags] = useState([]);
    const [revPhotos, setRevPhotos] = useState([]);
    const [points, setPoints] = useState(0);
    const [pHist, setPHist] = useState([]);
    const [notifs, setNotifs] = useState([]);
    const [myCode, setMyCode] = useState("");
    const [refs, setRefs] = useState([]);
    const [refCr, setRefCr] = useState(0);
    const [codeIn, setCodeIn] = useState("");
    const [codeMsg, setCodeMsg] = useState("");
    const [tickets, setTickets] = useState([]);
    const [suppTab, setSuppTab] = useState("new");
    const [tickCat, setTickCat] = useState(null);
    const [tickDesc, setTickDesc] = useState("");
    const [tickSent, setTickSent] = useState(false);
    const [faqOpen, setFaqOpen] = useState(null);
    const [disputes, setDisputes] = useState([]);
    const [dspBk, setDspBk] = useState(null);
    const [dspR, setDspR] = useState("");
    const [dspOk, setDspOk] = useState(false);
    const [dspDetails, setDspDetails] = useState("");
    const [dspResolution, setDspResolution] = useState("Admin review");
    const [dspEvidence, setDspEvidence] = useState("");
    const [contactForm, setContactForm] = useState({ name: "", email: "", phone: "", msg: "" });
    const [contactSent, setContactSent] = useState(false);
    // Rental
    const [rtFilter, setRtFilter] = useState("all");
    const [raFilter, setRaFilter] = useState("all");
    const [rdur, setRdur] = useState("monthly");
    // New Rent-a-Space state
    const [rentalTypeFilter, setRentalTypeFilter] = useState("all");
    const [rentalListings, setRentalListings] = useState(() => readLS("g8_rental_listings", []));
    const [showPostListing, setShowPostListing] = useState(false);
    const [postStep, setPostStep] = useState(1);
    const [postForm, setPostForm] = useState({ type:"", title:"", desc:"", addr:"", price:"", area:"thamel", photos:[], contactPhone:"", contactName:"", amenities:[], floor:"", size:"", furnishing:"", facing:"", parking:"", rooms:"", bathrooms:"", nearbyLandmarks:"" });
    const [rentalInquiries, setRentalInquiries] = useState(() => readLS("g8_rental_inquiries", []));
    const [selectedListing, setSelectedListing] = useState(null);
    const [inquiryMsg, setInquiryMsg] = useState("");
    const [inquirySent, setInquirySent] = useState(false);
    const [viewingMedia, setViewingMedia] = useState(null); // { listing, index, type }
    const [expandedListing, setExpandedListing] = useState(null); // listing id for full detail view
    const [activePhotoMap, setActivePhotoMap] = useState({}); // { [listingId]: photoIndex }
    const [rMax, setRMax] = useState(50000);
    const [rQuery, setRQuery] = useState("");
    const [selR, setSelR] = useState(null);
    const [rbStep, setRbStep] = useState(1);
    const [rbQty, setRbQty] = useState(1);
    const [rbIn, setRbIn] = useState("");
    const [rbOut, setRbOut] = useState("");
    const [rbDur, setRbDur] = useState("daily");
    const [rbPay, setRbPay] = useState("esewa");
    const [rbNote, setRbNote] = useState("");
    const [rPromo, setRPromo] = useState("");
    const [rPromoDisc, setRPromoDisc] = useState(0);
    const [rPromoMsg, setRPromoMsg] = useState("");
    const [savedR, setSavedR] = useState([]);
    const [rentalBks, setRentalBks] = useState([]);
    // Extra screens
    const [calMonth, setCalMonth] = useState(new Date());
    const [selDates, setSelDates] = useState({});
    const [pickedArea, setPickedArea] = useState(null);
    const [customAddr, setCustomAddr] = useState("");
    const [uploadedDocs, setUploadedDocs] = useState({ citizenship: false, selfie: false, portfolio: [] });
    const [requirements, setRequirements] = useState([]);
    const [reqForm, setReqForm] = useState({ service: "plumbing", location: "", budget: "", description: "", image: "" });
    const [selChatBk, setSelChatBk] = useState(null);
    const [reqPosted, setReqPosted] = useState(false);
    const [settingsEdit, setSettingsEdit] = useState({ name: "", phone: "", address: "" });
    const ROAD_VEHICLES = [["Bike","🏍️"],["Scooter","🛵"],["Car","🚗"],["Truck","🚚"],["EV","🔋"]];
    const ROAD_PROBLEMS = [
        { id:"breakdown", icon:"🧰", title:"Breakdown / Not Starting", sub:"Vehicle won't start or engine problem", estimate:1500 },
        { id:"flat_tyire", icon:"🛞", title:"Flat Tyre", sub:"Tyre is flat or punctured", estimate:600 },
        { id:"battery", icon:"🔋", title:"Battery Jump Start", sub:"Need help to jump start battery", estimate:700 },
        { id:"fuel", icon:"⛽", title:"Fuel Delivery", sub:"Out of fuel / need emergency fuel", estimate:500 },
        { id:"towing", icon:"🚚", title:"Towing Service", sub:"Need to tow the vehicle", estimate:2000 },
        { id:"other", icon:"•••", title:"Other Problem", sub:"Other vehicle issue", estimate:1000 }
    ];
    const [roadStep, setRoadStep] = useState(1);
    const [roadPrice, setRoadPrice] = useState(1500);
    const [roadDraft, setRoadDraft] = useState({ vehicle:"", problem:"", problemTitle:"", problemDetail:"", location:"", priority:"urgent", mockLoc:null, workshopId:"", photo:"", photos:[] });
    const [roadLastChat, setRoadLastChat] = useState(null);
    const [instantStep, setInstantStep] = useState(1);
    const [instantDraft, setInstantDraft] = useState({ serviceKey:"", item:"", qty:"", location:"", note:"", time:"ASAP", exchange:"yes", amount:"", providerId:"", photos:[] });
    const [instantLast, setInstantLast] = useState(null);
    const [settingsMode, setSettingsMode] = useState(false);
    const [darkMode, setDarkMode] = useState(() => readLS("g8_dark", false));
    const [savedAddrs, setSavedAddrs] = useState(() => readLS("g8_addrs", [{id:"home",label:"Home",addr:"My Home Address, Kathmandu"},{id:"office",label:"Office",addr:"My Office, Kathmandu"}]));
    const [newAddr, setNewAddr] = useState({label:"",addr:""});
    const [bookingPhotos, setBookingPhotos] = useState([]);
    const [addrPickMode, setAddrPickMode] = useState(false);
    const [notifFilter, setNotifFilter] = useState("all");
    const [selPlan, setSelPlan] = useState(null);
    const lv = getLv(points);
    const nextLv = getNextLv(points);
    const prog = nextLv ? Math.min(100, ((points - lv.min) / (nextLv.min - lv.min)) * 100) : 100;
    const unread = notifs.filter(n => !n.read).length;
    const ps = async (k, v) => { try {
        await window.storage.set(k, JSON.stringify(v));
    }
    catch (_a) { } };
    const loadData = async () => {
        const load = async (k, s) => { try {
            const r = await window.storage.get(k);
            if (r)
                s(JSON.parse(r.value));
        }
        catch (_a) { } };
        await Promise.all([
            load("g8_bks", setBookings), load("g8_saved", setSaved),
            load("g8_pts", setPoints), load("g8_ph", setPHist),
            load("g8_notifs", setNotifs), load("g8_refs", setRefs),
            load("g8_refcr", setRefCr), load("g8_tix", setTickets),
            load("g8_dsp", setDisputes), load("g8_savedR", setSavedR),
            load("g8_rbks", setRentalBks), load("g8_requirements", setRequirements),
        ]);
        try {
            const r = await window.storage.get("g8_mycode");
            if (r)
                setMyCode(r.value);
        }
        catch (_a) { }
        try {
            const r = await window.storage.get("g8_user");
            if (r) {
                const u = JSON.parse(r.value);
                setSettingsEdit({ name: u.name || "", phone: u.phone || "", address: u.address || "Home - Lalitpur" });
            }
        }
        catch (_b) { }
    };
    useEffect(() => {
        if (appState !== "customer") return;
        const sync = () => {
            const gs = readLS("g8_notifications", []).filter(n => n.target === "all" || n.target === "customers" || n.target === ((user && user.phone) || ""));
            const mapped = gs.map(n => ({ id:n.id, icon:n.icon||"🔔", title:n.title, body:n.body, read:!!n.read, time:n.createdAt ? new Date(n.createdAt).toLocaleString() : "Now" }));
            setNotifs(prev => {
                const ids = new Set(prev.map(x => x.id));
                const merged = [...mapped.filter(x => !ids.has(x.id)), ...prev].slice(0,100);
                return JSON.stringify(merged) === JSON.stringify(prev) ? prev : merged;
            });
            if (user) writeLS("g8_customer_presence", { name:user.name, phone:user.phone, area:(settingsEdit && settingsEdit.address)||"Kathmandu", lastSeen:new Date().toISOString() });
        };
        sync(); const t=setInterval(sync,1200); return()=>clearInterval(t);
    }, [appState, user && user.phone]);

    useEffect(() => {
        (async () => {
            try {
                const ar = await window.storage.get("g8_admin");
                if ((ar === null || ar === void 0 ? void 0 : ar.value) === "true") {
                    setAppState("admin");
                    return;
                }
                // ── Real backend session check ───────────────────────
                if (!LOCAL_TEST_MODE && window.GharSewaAPI && window.GharSewaAPI.auth.isLoggedIn()) {
                    try {
                        const me = await window.GharSewaAPI.auth.me();
                        const u = me.data.user;
                        if (u.role === "customer") {
                            setUser({ id: u.id, name: u.name, phone: u.phone, email: u.email, role: "customer", address: "Home - Lalitpur" });
                            ps("g8_user", u);
                            ps("g8_state", "customer");
                            setAppState("customer");
                            await loadData();
                            return;
                        } else if (u.role === "provider") {
                            setWorkerData({ id: u.id, name: u.name, phone: u.phone, email: u.email, role: "provider" });
                            ps("g8_worker", u);
                            ps("g8_state", "worker");
                            setAppState("worker");
                            return;
                        } else if (u.role === "admin") {
                            ps("g8_admin", "true");
                            setAppState("admin");
                            return;
                        }
                    } catch (e) {
                        // token invalid/expired — fall through to local/onboarding
                        window.GharSewaAPI.auth.logout();
                    }
                }
                const sr = await window.storage.get("g8_state");
                const ur = await window.storage.get("g8_user");
                const wr = await window.storage.get("g8_worker");
                if (sr && ur) {
                    const u = JSON.parse(ur.value);
                    if (sr.value === "customer") {
                        setUser(u);
                        setAppState("customer");
                        await loadData();
                    }
                    else if (sr.value === "worker" && wr) {
                        setWorkerData(JSON.parse(wr.value));
                        setAppState("worker");
                    }
                    else
                        setAppState("onboarding");
                }
                else
                    setAppState("onboarding");
            }
            catch (_a) {
                setAppState("onboarding");
            }
        })();
    }, []);
    const push = (icon, title, body) => {
        const n = { id: Date.now(), icon, title, body, read: false, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
        setNotifs(p => { const next = [n, ...p].slice(0, 30); ps("g8_notifs", next); return next; });
    };
    // Apply a backend user object (from verify-otp / auth/me) as the logged-in customer
    const applyCustomerSession = (apiUser, greet = true) => {
        const u = { id: apiUser.id, phone: apiUser.phone, name: apiUser.name || "Customer", role: "customer", address: "Home - Lalitpur", email: apiUser.email || "" };
        setUser(u);
        ps("g8_user", u);
        const code = genCode(u.phone);
        setMyCode(code);
        ps("g8_mycode", code);
        setSettingsEdit({ name: u.name, phone: u.phone, address: u.address });
        ps("g8_state", "customer");
        setAppState("customer");
        setScreen("home");
        if (greet) push("🏠", "Welcome to GharSewa!", "Browse 41 services and 10 rentals.");
    };

    // Testing mode: no SMS/backend required. Manual OTP is always 1234.
    const sendCustomerOtp = async () => {
        setAuthError("");
        if (!form.phone || form.phone.length < 8) { setAuthError("Enter a valid phone number"); return; }
        setForm(f => (Object.assign(Object.assign({}, f), { otpSent: true, otp: "1234" })));
        push("🔐", "Testing OTP", "Use manual code 1234 to continue.");
    };

    // Local testing mode: OTP is not blocking during frontend testing.
    // Any entered OTP is accepted; 1234 is shown as the recommended test code.
    const verifyCustomerOtp = async () => {
        setAuthError("");
        const customers = lsArray("g8_customers");
        const existing = customers.find(c => String(c.phone) === String(form.phone));
        const user2 = existing || {
            id: "CUS" + (form.phone || Date.now()),
            name: form.name || "Customer",
            phone: form.phone,
            role: "customer",
            address: "Kathmandu Valley",
            createdAt: new Date().toISOString()
        };
        if (form.name) user2.name = form.name;
        saveLsArray("g8_customers", [user2, ...customers.filter(c => String(c.phone) !== String(form.phone))]);
        applyCustomerSession(user2, authMode === "signup");
    };
    const doWorker = () => {
        // Local testing: worker code/password is not blocking.
        const w = { phone: form.phone, email: form.email, password: TEST_OTP_CODE, name: form.name || "Worker", id: "APP" + Date.now(), service: wForm.svcs[0] || "plumbing", services: wForm.svcs && wForm.svcs.length ? wForm.svcs : ["plumbing"], area: wForm.area || "Kathmandu", price: wForm.price || "800", exp: wForm.exp || "1", bio: wForm.bio || "Local testing worker", plan: wForm.plan || "standard", status: "pending", date: new Date().toISOString().slice(0,10), createdAt: new Date().toISOString() };
        // Copy uploaded docs to email-keyed storage so admin can look them up
        if (wForm.uploadedDocs && Object.keys(wForm.uploadedDocs).length > 0) {
            const emailKey = form.email || form.phone || w.id;
            try { localStorage.setItem("g8_worker_docs_" + emailKey, JSON.stringify(wForm.uploadedDocs)); } catch(e2) {}
        }
        const apps = lsArray("g8_worker_apps");
        saveLsArray("g8_worker_apps", [w, ...apps.filter(a => (a.email || "").toLowerCase() !== (w.email || "").toLowerCase())]);
        alert("Worker application saved locally. Admin can approve it with code 1234.");
    };
    const doWorkerLogin = () => {
        if (!isTestOtp(form.password)) { alert("Invalid OTP. Testing code is 1234."); return; }
        const apps = lsArray("g8_worker_apps");
        const key = (form.email || form.phone || "").toLowerCase();
        const w = apps.find(a => (a.email || "").toLowerCase() === key || String(a.phone || "") === String(form.phone || ""));
        if (!w) { alert("Worker not found in localStorage. Please sign up first, then approve in Admin."); return; }
        if (w.status !== "approved") { alert("Your worker account is not approved yet. Please wait for admin approval."); return; }
        setWorkerData(w);
        ps("g8_worker", w);
        ps("g8_state", "worker");
        setAppState("worker");
    };
    const doAdmin = () => { if (!isTestOtp(form.otp)) { alert("Invalid admin OTP. Testing code is 1234."); return; } ps("g8_admin", "true"); localStorage.setItem("g8_web_admin", "true"); setAppState("admin"); };
    const doLogout = async () => {
        try {
            await window.storage.set("g8_state", "onboarding");
            await window.storage.set("g8_admin", "false");
        }
        catch (_a) { }
        if (!LOCAL_TEST_MODE && window.GharSewaAPI) window.GharSewaAPI.auth.logout();
        setUser(null);
        setWorkerData(null);
        setObStep(1);
        setRole(null);
        setForm({ name: "", phone: "", email: "", password: "", otp: "", otpSent: false });
        setBookings([]);
        setSaved([]);
        setPoints(0);
        setNotifs([]);
        setRefs([]);
        setRefCr(0);
        setTickets([]);
        setDisputes([]);
        setRentalBks([]);
        setSavedR([]);
        setAppState("onboarding");
    };
    const toggleSave = p => { const n = saved.find(s => s.id === p.id) ? saved.filter(s => s.id !== p.id) : [...saved, p]; setSaved(n); ps("g8_saved", n); };
    const toggleSaveR = r => { const n = savedR.find(s => s.id === r.id) ? savedR.filter(s => s.id !== r.id) : [...savedR, r]; setSavedR(n); ps("g8_savedR", n); };
    const awardPts = (amt, reason) => {
        const earned = Math.floor(amt * PPR);
        setPoints(prev => {
            const np = prev + earned;
            const e = { id: Date.now(), earned, reason, date: new Date().toLocaleDateString(), balance: np };
            setPHist(h => { const n = [e, ...h].slice(0, 20); ps("g8_ph", n); return n; });
            ps("g8_pts", np);
            return np;
        });
    };
    const applyPromo = () => { const c = promoIn.trim().toUpperCase(); if (PROMO[c]) {
        setPromoDisc(PROMO[c]);
        setPromoMsg("✅ " + fmt(PROMO[c]) + " off!");
    }
    else {
        setPromoDisc(0);
        setPromoMsg("❌ Invalid code");
    } };
    const applyRPromo = () => { const c = rPromo.trim().toUpperCase(); if (PROMO[c]) {
        setRPromoDisc(PROMO[c]);
        setRPromoMsg("✅ " + fmt(PROMO[c]) + " off!");
    }
    else {
        setRPromoDisc(0);
        setRPromoMsg("❌ Invalid code");
    } };
    const confirmBk = () => { if(typeof window.haptic==="function") window.haptic("success");
        const price = selP.price;
        const ptD = usePoints ? Math.floor(Math.min(points * P2N, price * 0.2)) : 0;
        const refD = 0;
        const final = Math.max(0, price - ptD - refD - promoDisc);
        if (usePoints && ptD > 0)
            setPoints(prev => { const np = prev - Math.ceil(ptD / P2N); ps("g8_pts", np); return np; });
        // Referral rewards now add points only after the invited user completes their first booking/transaction.
        const b = { id: "GS-" + Date.now(), provider: selP, date: bkDate, addr: bkAddr, payment: bkPay, note: bkNote, amount: final, orig: price, ptD, refD, promoDisc, status: "upcoming", createdAt: new Date().toISOString() };
        const nxt = [b, ...bookings];
        setBookings(nxt);
        ps("g8_bks", nxt);
        try {
            const adminBookings = JSON.parse(localStorage.getItem("g8_admin_bookings") || "[]");
            const adminBooking = { id: b.id, cust: (user && user.name) || form.name || "Customer", custPh: (user && user.phone) || form.phone, prov: selP.name, provEmail: selP.email || selP.workerEmail || "", workerEmail: selP.email || selP.workerEmail || "", svc: selP.label || selP.service || selP.name, svcId: selP.service || selP.id || "", addr: bkAddr, date: bkDate, note: bkNote, amt: final, comm: Math.round(final * 0.10), status: b.status, type: "service", payment: bkPay, createdAt: b.createdAt };
            localStorage.setItem("g8_admin_bookings", JSON.stringify([adminBooking, ...adminBookings.filter(x => x.id !== b.id)]));
            GSV4.addNotif('admin','New booking', adminBooking.cust + ' booked ' + adminBooking.prov, '📋', {bookingId:b.id});
            GSV4.addNotif(adminBooking.workerEmail || 'workers','New booking request', adminBooking.cust + ' booked you for ' + adminBooking.svc, '🆕', {bookingId:b.id});
            const customers = JSON.parse(localStorage.getItem("g8_admin_customers") || "[]");
            localStorage.setItem("g8_admin_customers", JSON.stringify(customers.map(c => c.phone === adminBooking.custPh ? Object.assign({}, c, { bks: (c.bks || 0) + 1, lastBooking: b.id }) : c)));
        } catch(e) {}
        awardPts(final, "Booking #" + b.id.slice(-6));
        push("✅", "Booking Confirmed!", selP.name + " booked for " + new Date(bkDate).toLocaleDateString());
        setTimeout(() => setBookings(p => { const u = p.map(x => x.id === b.id ? Object.assign(Object.assign({}, x), { status: "confirmed" }) : x); ps("g8_bks", u); try { const ab = JSON.parse(localStorage.getItem("g8_admin_bookings") || "[]"); localStorage.setItem("g8_admin_bookings", JSON.stringify(ab.map(x => x.id === b.id ? Object.assign({}, x, { status: "confirmed" }) : x))); } catch(e) {} return u; }), 2000);
        setScreen("bkStatus");
        setBkStep(1);
        setBkDate("");
        setBkNote("");
        setUsePoints(false);
        setPromoDisc(0);
        setPromoIn("");
        setPromoMsg("");
    };
    const confirmRental = () => {
        const base = rRateV(selR, rbDur) * rbQty;
        const final = Math.max(0, base - rPromoDisc);
        const rb = { id: "RNT-" + Date.now(), rental: selR, checkIn: rbIn, checkOut: rbOut, durType: rbDur, qty: rbQty, payment: rbPay, note: rbNote, amount: final, status: "confirmed", createdAt: new Date().toISOString() };
        const nxt = [rb, ...rentalBks];
        setRentalBks(nxt);
        ps("g8_rbks", nxt);
        try {
            const adminRentals = JSON.parse(localStorage.getItem("g8_admin_rentals") || "[]");
            const adminRental = { id: rb.id, cust: (user && user.name) || form.name || "Customer", custPh: (user && user.phone) || form.phone, prov: "Rental Owner", svc: selR.title || "Rental Booking", amt: final, comm: Math.round(final * 0.10), status: rb.status, type: "rental", payment: rbPay, createdAt: rb.createdAt };
            localStorage.setItem("g8_admin_rentals", JSON.stringify([adminRental, ...adminRentals.filter(x => x.id !== rb.id)]));
            const customers = JSON.parse(localStorage.getItem("g8_admin_customers") || "[]");
            localStorage.setItem("g8_admin_customers", JSON.stringify(customers.map(c => c.phone === adminRental.custPh ? Object.assign({}, c, { bks: (c.bks || 0) + 1, lastBooking: rb.id }) : c)));
        } catch(e) {}
        awardPts(final, "Rental #" + rb.id.slice(-6));
        push("🏠", "Rental Confirmed!", selR.title + " reserved!");
        setScreen("rentalOk");
        setRbStep(1);
        setRbIn("");
        setRbOut("");
        setRbQty(1);
        setRbNote("");
        setRPromo("");
        setRPromoDisc(0);
        setRPromoMsg("");
        setTimeout(() => setScreen("dashboard"), 3000);
    };
    const confirmCancel = () => {
        const ref = getRef(selBk.date);
        const nxt = bookings.map(b => b.id === selBk.id ? Object.assign(Object.assign({}, b), { status: "cancelled", cancelR, cancelledAt: new Date().toISOString() }) : b);
        setBookings(nxt);
        ps("g8_bks", nxt);
        try { const ab = JSON.parse(localStorage.getItem("g8_admin_bookings") || "[]"); localStorage.setItem("g8_admin_bookings", JSON.stringify(ab.map(x => x.id === selBk.id ? Object.assign({}, x, { status: "cancelled", cancelR }) : x))); } catch(e) {}
        setCancelStep(3);
        if (ref.pct > 0)
            push("💰", "Refund Initiated", fmt(Math.round(selBk.amount * ref.pct / 100)) + " in 3-5 days.");
    };
    const submitReview = () => {
        if (!revBk) return;
        if (revRat <= 2 && !revTxt.trim()) { alert("Please explain the issue for a low rating."); return; }
        const provider = revBk.provider || {};
        const review = { rating: revRat, text: revTxt.trim(), tags: revTags, photos: revPhotos, label: (disputes.find(d => d.bookingId === revBk.id && d.status === "resolved") ? "Verified Service · Dispute Resolved" : "Verified Service"), createdAt: new Date().toISOString() };
        const nxt = bookings.map(b => b.id === revBk.id ? Object.assign(Object.assign({}, b), { reviewed: true, review }) : b);
        setBookings(nxt);
        ps("g8_bks", nxt);
        const rec = {
            bookingId: revBk.id,
            customerName: (user && user.name) || form.name || "Customer",
            customerPhone: (user && user.phone) || form.phone || "",
            workerName: provider.name || revBk.prov || "Worker/Provider",
            workerPhone: provider.phone || provider.ph || revBk.provPh || "",
            service: provider.label || provider.service || revBk.svc || "Service",
            amount: revBk.amount || revBk.amt || 0,
            rating: revRat,
            tags: revTags,
            comment: revTxt.trim(),
            photos: revPhotos,
            label: review.label,
            status: "approved"
        };
        g8SaveReviewRecord(rec);
        try { const ab = JSON.parse(localStorage.getItem("g8_admin_bookings") || "[]"); localStorage.setItem("g8_admin_bookings", JSON.stringify(ab.map(x => x.id === revBk.id ? Object.assign({}, x, { reviewed: true, rating: revRat, review: revTxt, reviewTags: revTags, reviewPhotos: revPhotos }) : x))); } catch(e) {}
        try { GSV4.addNotif('admin','New customer review', rec.customerName + ' rated ' + rec.workerName + ' ' + revRat + ' stars', '⭐', {reviewId:rec.id, bookingId:revBk.id}); } catch(e) {}
        push("⭐", "Review Submitted!", "Thanks for rating " + (provider.name || "the provider"));
        setRevBk(null); setRevTxt(""); setRevRat(5); setRevTags([]); setRevPhotos([]);
        setScreen("dashboard");
    };
    const submitDispute = () => {
        if (!dspBk || !dspR.trim()) return;
        if (!dspDetails.trim()) { alert("Please describe what happened for admin review."); return; }
        const provider = dspBk.provider || {};
        const customerDetails = {
            name:(user && user.name) || form.name || "Customer",
            phone:(user && user.phone) || form.phone || "",
            email:(user && user.email) || form.email || "",
            address: settingsEdit.address || dspBk.addr || bkAddr || "Service address not provided",
            accountId:(user && (user.id || user.phone)) || form.phone || "mock-customer",
            role:"customer"
        };
        const workerDetails = {
            name: provider.name || dspBk.prov || "Worker/Provider",
            phone: provider.phone || provider.ph || dspBk.provPh || "",
            email: provider.email || provider.workerEmail || dspBk.provEmail || "",
            address: provider.area || provider.address || "Work area not provided",
            accountId: provider.id || provider.email || provider.phone || "mock-provider",
            verificationStatus: provider.verified ? "Verified" : "Mock verified",
            role:"worker/provider"
        };
        const d = { id: "DSP-" + Date.now(), bookingId: dspBk.id, bkId: dspBk.id, reason: dspR, details: dspDetails.trim(), custIssue: dspDetails.trim(), requestedAction: dspResolution, evidence: dspEvidence ? "1 image uploaded" : "No evidence uploaded", evidencePhoto: dspEvidence, status: "open", stage: (dspBk.status === "completed" ? "deal_dispute" : "active_service_dispute"), disputeType: "Deal Dispute", reportedByRole: "customer", reportedByLabel: customerDetails.name, againstRole: "worker/provider", service: provider.label || provider.service || dspBk.svc || "Service", customerDetails, workerDetails, cust: customerDetails.name, custPh: customerDetails.phone, prov: workerDetails.name, provPh: workerDetails.phone, amt: Number(dspBk.amount || dspBk.amt || 0), finalPrice: Number(dspBk.amount || dspBk.amt || 0), commissionAmount: chatCommission(dspBk.amount || dspBk.amt || 0), createdAt: new Date().toISOString() };
        const all = g8SaveDisputeCase(d);
        setDisputes(all);
        ps("g8_dsp", all);
        const nextBookings = bookings.map(b => b.id === dspBk.id ? Object.assign({}, b, { disputeOpen:true, disputeId:d.id, disputeStatus:"open" }) : b);
        setBookings(nextBookings); ps("g8_bks", nextBookings);
        push("⚖️", "Dispute Raised", "Admin received full customer and worker details.");
        setDspOk(true);
        setTimeout(() => { setDspOk(false); setDspBk(null); setDspR(""); setDspDetails(""); setDspResolution("Admin review"); setDspEvidence(""); setScreen("dashboard"); }, 1800);
    };
    const submitTicket = () => {
        if (!tickCat || !tickDesc.trim())
            return;
        const tk = { id: "TK-" + Date.now(), category: tickCat, description: tickDesc, status: "open", createdAt: new Date().toISOString() };
        const nxt = [tk, ...tickets];
        setTickets(nxt);
        ps("g8_tix", nxt);
        setTickSent(true);
        setTickCat(null);
        setTickDesc("");
        setTimeout(() => setTickSent(false), 3000);
        push("🎧", "Ticket Submitted", "Response within 2 hours via SMS.");
    };
    const applyRef = () => {
        const c = codeIn.trim().toUpperCase();
        if (!c)
            return;
        if (c === myCode) {
            setCodeMsg("❌ Can't use your own code!");
            return;
        }
        if (refs.find(r => r.code === c)) {
            setCodeMsg("❌ Already used.");
            return;
        }
        const e = { id: Date.now(), code: c, status: "pending_first_booking", rewardPoints: REF_POINTS, date: new Date().toLocaleDateString() };
        const nxt = [...refs, e];
        setRefs(nxt);
        ps("g8_refs", nxt);
        setCodeMsg("✅ Referral saved. Referrer earns " + REF_POINTS + " points after this invited user completes their first booking/transaction.");
        setCodeIn("");
        push("🎁", "Referral Saved", "100 points unlock after the invited user’s first booking/transaction.");
    };

    const ND_BUY_DEVICES = [
        ["📡","WiFi Router"], ["📶","Mesh WiFi System"], ["📶","Access Point (AP)"], ["📡","WiFi Repeater"],
        ["🔀","Network Switch"], ["⚡","PoE Switch"], ["🔌","Ethernet Cable Cat5e"], ["🔌","Ethernet Cable Cat6"],
        ["🔌","Ethernet Cable Cat7"], ["🔗","RJ45 Connector"], ["🧩","Patch Panel"], ["🗄️","Network Rack"],
        ["📷","CCTV Camera"], ["🎥","PTZ Camera"], ["📹","Dome Camera"], ["📹","Bullet Camera"],
        ["📶","Wireless Camera"], ["💾","DVR"], ["🖥️","NVR"], ["🔐","Smart Door Lock"],
        ["👆","Biometric Device"], ["🚨","Alarm System"], ["🏃","Motion Sensor"], ["💨","Smoke Detector"]
    ];
    const ND_INSTALL_SERVICES = [
        ["🌐","Router Setup"], ["📶","Mesh WiFi Setup"], ["📡","Access Point Installation"], ["📡","WiFi Repeater Setup"],
        ["🔀","Switch Installation"], ["🔌","LAN Wiring"], ["🏠","Home Network Setup"], ["🏢","Office Network Setup"],
        ["🛠️","Network Troubleshooting"], ["📷","CCTV Camera Installation"], ["💾","DVR Setup"], ["🖥️","NVR Setup"],
        ["📱","Remote CCTV Viewing Setup"], ["🔐","Smart Lock Installation"], ["👆","Biometric Installation"], ["🚨","Alarm System Installation"]
    ];
    const requestNetworkDevice = (name, mode) => {
        setReqForm({
            service: "security",
            location: (settingsEdit && settingsEdit.address) || "Kathmandu Valley",
            budget: "",
            description: (mode === "buy" ? "I want to buy: " : "I need installation/setup for: ") + name,
            image: ""
        });
        setDashTab("requirements");
        setScreen("dashboard");
        push(mode === "buy" ? "🛒" : "🔧", mode === "buy" ? "Device order started" : "Installation request started", name + " added to your requirement form.");
    };

    const INSTANT_DELIVERY_CONFIG = {
        pharmacy: { key:"pharmacy", icon:"💊", name:"Pharmacy Delivery", group:"Medicine", desc:"Request urgent medicine delivery with optional prescription photo.", eta:"20-45 min", base:500, itemLabel:"Medicine name", qtyLabel:"Quantity / dosage", noteLabel:"Prescription note / instructions", photoLabel:"Prescription / medicine photo", color:"#16A34A", providerLabel:"Pharmacy", providers:[
            { id:"PH-1", name:"Valley Care Pharmacy", area:"Baneshwor", distanceKm:1.6, etaMin:22, rating:4.8 },
            { id:"PH-2", name:"Kathmandu Quick Meds", area:"New Road", distanceKm:2.4, etaMin:32, rating:4.7 },
            { id:"PH-3", name:"Lalitpur Health Store", area:"Patan", distanceKm:3.1, etaMin:41, rating:4.6 }
        ]},
        water: { key:"water", icon:"🚚", name:"Water Tanker", group:"Water", desc:"Request urgent household water delivery from nearby tanker suppliers.", eta:"30-90 min", base:1500, itemLabel:"Water quantity", qtyLabel:"Tanker size / liters", noteLabel:"Tank location / delivery note", photoLabel:"Tank/location photo", color:"#2563EB", providerLabel:"Tanker Provider", providers:[
            { id:"WT-1", name:"Kathmandu Water Tanker", area:"Koteshwor", distanceKm:2.0, etaMin:38, rating:4.7 },
            { id:"WT-2", name:"Valley Jal Sewa", area:"Baneshwor", distanceKm:3.8, etaMin:55, rating:4.6 },
            { id:"WT-3", name:"Lalitpur Tanker Service", area:"Lalitpur", distanceKm:5.2, etaMin:75, rating:4.5 }
        ]},
        gas: { key:"gas", icon:"🔥", name:"Gas Cylinder Delivery", group:"Gas", desc:"Request LPG delivery with exchange cylinder details.", eta:"30-90 min", base:600, itemLabel:"Gas brand/type", qtyLabel:"Number of cylinders", noteLabel:"Delivery note / landmark", photoLabel:"Cylinder/photo proof", color:"#F97316", providerLabel:"Gas Supplier", providers:[
            { id:"GS-1", name:"Nepal Gas Express", area:"Baneshwor", distanceKm:1.8, etaMin:35, rating:4.8 },
            { id:"GS-2", name:"Kitchen Fuel Delivery", area:"Maharajgunj", distanceKm:4.0, etaMin:60, rating:4.6 },
            { id:"GS-3", name:"Valley LPG Suppliers", area:"Lalitpur", distanceKm:4.7, etaMin:70, rating:4.5 }
        ]},
        maid: { key:"maid", icon:"🧹", name:"Maid Service", group:"Home Help", desc:"Book a verified maid for one-time, daily, weekly or monthly household work.", eta:"Same day", base:800, itemLabel:"Requirement type", qtyLabel:"Rooms / work size", noteLabel:"Household tasks / special instructions", photoLabel:"Work area photo", color:"#B91C1C", providerLabel:"Verified Maid", providers:[
            { id:"MD-1", name:"Sushma Rai", area:"Baneshwor", distanceKm:1.2, etaMin:25, rating:4.7, availability:"Available today", priceHint:"NPR 180/hr", jobs:126 },
            { id:"MD-2", name:"Laxmi Pariyar", area:"Koteshwor", distanceKm:1.8, etaMin:32, rating:4.6, availability:"Available tomorrow", priceHint:"NPR 170/hr", jobs:98 },
            { id:"MD-3", name:"Anita Magar", area:"Patan", distanceKm:2.3, etaMin:40, rating:4.5, availability:"Available today", priceHint:"NPR 160/hr", jobs:84 }
        ]}
    };
    const INSTANT_SERVICES = [
        { group:"Available Now", icon:"⚡", items:[
            ["💊","Pharmacy Delivery","Urgent medicine delivery with photo/prescription request","20-45 min",500,"pharmacy"],
            ["🚚","Water Tanker","Urgent water tanker delivery request","30-90 min",1500,"water"],
            ["🔥","Gas Cylinder Delivery","LPG delivery with exchange cylinder details","30-90 min",600,"gas"],
            ["🧹","Maid Service","Book verified maids for one-time, daily, weekly or monthly household work","Same day",800,"maid"]
        ]}
    ];
    const INSTANT_COMING_SOON = [["🚑","Ambulance"],["⚡","Emergency Electrician"],["🌐","Internet Repair"]];
    const startInstantDelivery = (serviceKey) => {
        const cfg = INSTANT_DELIVERY_CONFIG[serviceKey];
        if(!cfg) return;
        setInstantDraft({ serviceKey, item:"", qty:"", location:(settingsEdit && settingsEdit.address) || "", note:"", time:serviceKey==="maid"?"Morning":"ASAP", exchange:"yes", amount:String(cfg.base || 500), providerId:"", photos:[], kitchen:"yes", bathrooms:"yes", tasks:"", duration:"", pricingType:"per_day", landmark:"", contactInstructions:"", startDate:"", startTime:"09:00", endTime:"13:00", workingDays:"" });
        setInstantStep(1);
        setScreen("instantFlow");
    };
    const startRoadsideAssistance = (startingOffer) => {
        const amount = Number(String(startingOffer || 1500).replace(/[^0-9.]/g, '')) || 1500;
        setRoadDraft({
            vehicle:"", problem:"", problemTitle:"", problemDetail:"",
            location:(settingsEdit && settingsEdit.address) || "", priority:"urgent",
            mockLoc:null, workshopId:"", photo:"", photos:[]
        });
        setRoadPrice(amount);
        setRoadStep(1);
        setScreen("roadsideFlow");
    };
    const submitRoadsideRequest = () => {
        try {
            const amount = Number(String(roadPrice || 1500).replace(/[^0-9.]/g, '')) || 1500;
            if(!roadDraft.vehicle){ alert("Please select your vehicle type."); setRoadStep(1); return; }
            if(!roadDraft.problem){ alert("Please select the vehicle problem."); setRoadStep(2); return; }
            if(!amount || amount <= 0){ alert("Please add a valid starting offer."); setRoadStep(2); return; }
            const loc = roadDraft.mockLoc || {
                label: roadDraft.location || (settingsEdit && settingsEdit.address) || "Current GPS location, Kathmandu Valley",
                x: 50, y: 50, live: true, sharedAt: new Date().toISOString()
            };
            const nearest = g8FindNearestWorkshops(loc, 5);
            const selectedWorkshop = nearest.find(w => w.id === roadDraft.workshopId) || nearest[0];
            if(!selectedWorkshop){ alert("No verified roadside workshop is available right now."); return; }
            const id = "ROAD-" + Date.now();
            const chatId = "ROADCHAT-" + id + "-" + selectedWorkshop.id;
            const customerName = (user && user.name) || settingsEdit.name || "Customer";
            const customerPhone = (user && user.phone) || settingsEdit.phone || "";
            const request = {
                id, type:"roadside", status:"provider_selected", lifecycle:"open",
                customer:customerName, customerPhone, vehicle:roadDraft.vehicle,
                problem:roadDraft.problem, problemTitle:roadDraft.problemTitle || roadDraft.problem,
                problemDetail:roadDraft.problemDetail || "", location:loc.label || roadDraft.location || "Mock GPS location",
                liveLocation:loc, workshopId:selectedWorkshop.id, workshopName:selectedWorkshop.shopName || selectedWorkshop.name || "Verified Workshop",
                workshopPhone:selectedWorkshop.phone || "", distanceKm:selectedWorkshop.distanceKm || "", etaMin:selectedWorkshop.etaMin || "",
                budget:amount, originalPrice:amount, createdAt:new Date().toISOString(),
                photos:(roadDraft.photos || []).slice(0,5), privacy:"participants_only", visibility:"customer_workshop_admin_only"
            };
            writeLS("g8_roadside_requests", [request, ...readLS("g8_roadside_requests", []).filter(r => r.id !== id)].slice(0,120));
            const thread = {
                id:chatId, type:"roadside", roadsideId:id, title:"Roadside Assistance — " + roadDraft.vehicle,
                customer:customerName, customerPhone, worker:request.workshopName, workshopId:selectedWorkshop.id,
                workshopName:request.workshopName, workshopPhone:request.workshopPhone, vehicle:roadDraft.vehicle,
                problem:request.problemTitle, problemDetail:request.problemDetail, liveLocation:loc, customerLocation:loc,
                distanceKm:request.distanceKm, etaMin:request.etaMin, originalPrice:amount, currentOffer:amount, finalPrice:0,
                commissionAmount:0, priceStatus:"negotiating", status:"open", createdAt:new Date().toISOString(),
                lastMessage:"Roadside request created with live location", lastAt:Date.now(),
                privacy:"participants_only", visibility:"customer_workshop_admin_only",
                photos:(request.photos || []).map(x => ({name:x.name, type:x.type, data:x.data}))
            };
            writeLS("g8_chat_threads", [thread, ...readLS("g8_chat_threads", []).filter(t => t.id !== chatId)]);
            const now = Date.now();
            const msgs = [
                { id:now, role:"system", senderRole:"system", type:"location_card", text:"Customer shared live roadside location. Nearest verified workshop selected.", location:loc, nearest:[{id:selectedWorkshop.id, shopName:request.workshopName, distanceKm:request.distanceKm, etaMin:request.etaMin}], time:new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}), createdAt:now, trackedAt:new Date().toISOString(), threadId:chatId, roadsideId:id },
                { id:now+1, role:"customer", senderRole:"customer", text:"Roadside Assistance Request\nVehicle: "+roadDraft.vehicle+"\nProblem: "+request.problemTitle+"\nLocation: "+maskPhoneNumbers(request.location)+(request.problemDetail?"\nDetails: "+maskPhoneNumbers(request.problemDetail):"")+"\nStarting offer: "+fmt(amount), time:new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}), createdAt:now+1, trackedAt:new Date().toISOString(), threadId:chatId, roadsideId:id }
            ];
            (request.photos || []).slice(0,5).forEach((ph,idx) => msgs.push({ id:now+2+idx, role:"customer", senderRole:"customer", type:"image", imageData:ph.data, imageName:ph.name || ("roadside-photo-"+(idx+1)+".jpg"), imageType:ph.type || "image/jpeg", text:"Roadside vehicle/problem photo", time:new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}), createdAt:now+2+idx, trackedAt:new Date().toISOString(), threadId:chatId, roadsideId:id }));
            writeLS("g8_chat_"+chatId, msgs);
            GSV4.addNotif("admin", "Roadside request", customerName + " connected with " + request.workshopName, "🚗", {bookingId:chatId, roadsideId:id});
            GSV4.addNotif("workers", "Roadside request", "A customer selected a verified workshop for roadside help.", "🚗", {bookingId:chatId, roadsideId:id, workshopId:selectedWorkshop.id});
            g8Audit("Roadside assistance request submitted", {roadsideId:id, threadId:chatId, vehicle:roadDraft.vehicle, problem:request.problemTitle, location:request.location, workshopId:selectedWorkshop.id, workshopName:request.workshopName, amount});
            setRoadLastChat({ id, chatId, workshopName:request.workshopName, distanceKm:request.distanceKm, etaMin:request.etaMin, amount, photos:(request.photos || []).length });
            setScreen("roadsideSubmitted");
            push("🚗", "Roadside request posted", request.workshopName + (request.etaMin ? " · ETA " + request.etaMin + " min" : ""));
        } catch(err) {
            console.error("Roadside request failed", err);
            alert("Roadside request could not be posted. Please try again.");
        }
    };
    const requestInstantService = (name, price, key) => {
        if(name === "Roadside Assistance") { startRoadsideAssistance(price || 1500); return; }
        const byName = name === "Pharmacy Delivery" ? "pharmacy" : name === "Water Tanker" ? "water" : name === "Gas Cylinder Delivery" ? "gas" : name === "Maid Service" ? "maid" : key;
        if(byName && INSTANT_DELIVERY_CONFIG[byName]) { startInstantDelivery(byName); return; }
        push("⏳", "Coming soon", name + " is not active in this mock yet.");
    };
    const submitInstantDeliveryRequest = () => {
        const cfg = INSTANT_DELIVERY_CONFIG[instantDraft.serviceKey];
        if(!cfg) return;
        const amount = Number(String(instantDraft.amount || cfg.base || 500).replace(/[^0-9.]/g,'')) || cfg.base || 500;
        const where = instantDraft.location || (settingsEdit && settingsEdit.address) || "Mock delivery location, Kathmandu Valley";
        const provider = (cfg.providers || []).find(p => p.id === instantDraft.providerId) || (cfg.providers || [])[0];
        if(!provider){ alert("No verified provider is available right now."); return; }
        const id = "INST-" + Date.now();
        const chatId = "INSTCHAT-" + id + "-" + provider.id;
        const req = { id, type:"instant_delivery", service:cfg.name, serviceKey:cfg.key, item:instantDraft.item||"", qty:instantDraft.qty||"", note:instantDraft.note||"", time:instantDraft.time||"ASAP", exchange:instantDraft.exchange||"", location:where, customer:(user&&user.name)||settingsEdit.name||"Customer", customerPhone:(user&&user.phone)||settingsEdit.phone||"", providerId:provider.id, providerName:provider.name, providerType:cfg.providerLabel, status:"provider_selected", budget:amount, createdAt:new Date().toISOString(), photos:(instantDraft.photos||[]).slice(0,5), kitchen:instantDraft.kitchen||"", bathrooms:instantDraft.bathrooms||"", tasks:instantDraft.tasks||"", duration:instantDraft.duration||"", pricingType:instantDraft.pricingType||"", landmark:instantDraft.landmark||"", contactInstructions:instantDraft.contactInstructions||"", startDate:instantDraft.startDate||"", startTime:instantDraft.startTime||"", endTime:instantDraft.endTime||"", workingDays:instantDraft.workingDays||"" };
        writeLS("g8_instant_requests", [req, ...readLS("g8_instant_requests", [])].slice(0,120));
        const thread = { id:chatId, type:"instant_delivery", instantId:id, title:cfg.name+" — "+(instantDraft.item||cfg.group), customer:req.customer, customerPhone:req.customerPhone, worker:provider.name, providerId:provider.id, providerName:provider.name, providerType:cfg.providerLabel, service:cfg.name, item:req.item, qty:req.qty, note:req.note, deliveryTime:req.time, exchange:req.exchange, location:where, distanceKm:provider.distanceKm, etaMin:provider.etaMin, originalPrice:amount, currentOffer:amount, finalPrice:0, commissionAmount:0, priceStatus:"negotiating", status:"open", createdAt:new Date().toISOString(), lastMessage:"Instant request created with starting offer", lastAt:Date.now(), privacy:"participants_only", visibility:"customer_provider_admin_only", photos:(req.photos||[]).map(x=>({name:x.name,type:x.type,data:x.data})), kitchen:req.kitchen, bathrooms:req.bathrooms, tasks:req.tasks, duration:req.duration, pricingType:req.pricingType, landmark:req.landmark, contactInstructions:req.contactInstructions, startDate:req.startDate, startTime:req.startTime, endTime:req.endTime, workingDays:req.workingDays };
        writeLS("g8_chat_threads", [thread, ...readLS("g8_chat_threads", []).filter(t=>t.id!==chatId)]);
        const msgs = [
          { id:Date.now(), role:"system", senderRole:"system", type:"location_card", text:cfg.name+" request created. Delivery location shared with verified provider.", location:{label:where, live:false, sharedAt:new Date().toISOString()}, nearest:[{id:provider.id,shopName:provider.name,distanceKm:provider.distanceKm,etaMin:provider.etaMin}], time:new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}), createdAt:Date.now(), trackedAt:new Date().toISOString(), threadId:chatId, instantId:id },
          { id:Date.now()+1, role:"customer", senderRole:"customer", text:"Service: "+cfg.name+"\n"+cfg.itemLabel+": "+(req.item||"Not specified")+"\n"+cfg.qtyLabel+": "+(req.qty||"Not specified")+(cfg.key==="gas"?"\nExchange empty cylinder: "+(req.exchange==="yes"?"Yes":"No"):"")+(cfg.key==="maid"?"\nDuration: "+(req.duration||"Not specified")+"\nKitchen included: "+(req.kitchen==="yes"?"Yes":"No")+"\nBathrooms included: "+(req.bathrooms==="yes"?"Yes":"No")+(req.tasks?"\nTasks: "+maskPhoneNumbers(req.tasks):"")+(req.startDate?"\nStart date: "+req.startDate:"")+(req.startTime?"\nTime: "+req.startTime+(req.endTime?" - "+req.endTime:""):"")+(req.workingDays?"\nWorking days: "+req.workingDays:"")+"\nPricing: "+(req.pricingType||"per_day").replace(/_/g," "):"")+"\nLocation: "+maskPhoneNumbers(where)+(req.landmark?"\nLandmark: "+maskPhoneNumbers(req.landmark):"")+(req.contactInstructions?"\nArrival instructions: "+maskPhoneNumbers(req.contactInstructions):"")+(req.note?"\nNote: "+maskPhoneNumbers(req.note):""), time:new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}), createdAt:Date.now()+1, trackedAt:new Date().toISOString(), threadId:chatId, instantId:id }
        ];
        (req.photos || []).slice(0,5).forEach((ph,idx)=>msgs.push({ id:Date.now()+2+idx, role:"customer", senderRole:"customer", type:"image", imageData:ph.data, imageName:ph.name||("instant-photo-"+(idx+1)+".jpg"), imageType:ph.type||"image/jpeg", text:cfg.photoLabel, time:new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}), createdAt:Date.now()+2+idx, trackedAt:new Date().toISOString(), threadId:chatId, instantId:id }));
        writeLS("g8_chat_"+chatId, msgs);
        GSV4.addNotif("admin", cfg.name+" request", req.customer+" connected with "+provider.name, cfg.icon, {bookingId:chatId, instantId:id});
        GSV4.addNotif("workers", cfg.name+" request", "A verified provider received an instant service chat.", cfg.icon, {bookingId:chatId, instantId:id, providerId:provider.id});
        g8Audit("Instant service request submitted", { instantId:id, threadId:chatId, service:cfg.name, location:where, providerId:provider.id, providerName:provider.name, amount });
        setInstantLast({ id, chatId, providerName:provider.name, service:cfg.name, location:where, amount, photos:(req.photos||[]).length, etaMin:provider.etaMin });
        setInstantStep(4);
        setScreen("instantSubmitted");
        push(cfg.icon, "Request posted", provider.name + " · ETA " + provider.etaMin + " min");
    };
    const badgeOrd = { elite: 0, pro: 1, basic: 2 };
    const filteredP = PROVIDERS
        .filter(p => {
        const s = SERVICES.find(x => x.id === p.service);
        const qM = !query.trim() || [p.name, p.ne, s === null || s === void 0 ? void 0 : s.label, s === null || s === void 0 ? void 0 : s.labelNe, aName(p.area), ...(p.skills || [])].some(x => x === null || x === void 0 ? void 0 : x.toLowerCase().includes(query.toLowerCase()));
        const group = s === null || s === void 0 ? void 0 : s.group;
        const tabM = group !== "security";
        const subActive = isSubActive(getProviderSub(p.id));
        return qM && tabM && subActive && (fGroup === "all" || group === fGroup) && (fArea === "all" || p.area === fArea) && p.price <= fMax && p.rating >= fRat;
    })
        .sort((a, b) => {
            const subA = getProviderSub(a.id), subB = getProviderSub(b.id);
            const featA = subA.plan === "premium" ? 0 : 1, featB = subB.plan === "premium" ? 0 : 1;
            if (featA !== featB) return featA - featB; // Premium-plan providers always rank first
            return (badgeOrd[a.badge] || 2) - (badgeOrd[b.badge] || 2);
        });
    const filteredR = RENTALS.filter(r => {
        const rv = rRateV(r, rdur);
        const qM = !rQuery.trim() || [r.title, r.addr, r.desc, ...r.amen].some(x => x === null || x === void 0 ? void 0 : x.toLowerCase().includes(rQuery.toLowerCase()));
        return (rtFilter === "all" || r.type === rtFilter) && (raFilter === "all" || r.area === raFilter) && rv <= rMax && qM;
    });
    // ── STYLE ATOMS ──
    const DC = darkMode ? DARK_C : C;
    const S = {
        app: { fontFamily: "system-ui,sans-serif", background: darkMode ? "#121212" : C.cream, minHeight: "100vh", maxWidth: 430, margin: "0 auto", transition: "background 0.3s" },
        hdr: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "13px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 400 },
        card: { margin: "0 14px 12px", background: C.white, borderRadius: 18, padding: 16, boxShadow: "0 2px 12px rgba(0,0,0,.05)", border: "1px solid " + C.border },
        sc: { margin: "12px 14px", background: C.white, borderRadius: 18, padding: 18, border: "1px solid " + C.border },
        lbl: { fontSize: 11, fontWeight: 700, color: C.muted, marginBottom: 7, textTransform: "uppercase" },
        inp: { width: "100%", border: "1px solid " + C.border, borderRadius: 11, padding: "11px 13px", fontSize: 14, fontFamily: "inherit", outline: "none", color: C.text, boxSizing: "border-box" },
        btnR: { background: C.red, border: "none", color: C.white, padding: "11px 0", borderRadius: 11, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", flex: 1 },
        btnB: { background: C.ad, border: "none", color: C.white, padding: "11px 0", borderRadius: 11, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", flex: 1 },
        btnG: { background: C.green, border: "none", color: C.white, padding: "11px 0", borderRadius: 11, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", flex: 1 },
        btnS: { background: C.surface, border: "1px solid " + C.border, color: C.red, padding: "11px 0", borderRadius: 11, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", flex: 1 },
        chip: (bg, col, txt) => React.createElement("span", { style: { display: "inline-flex", alignItems: "center", padding: "2px 8px", borderRadius: 12, fontSize: 10, fontWeight: 700, background: bg, color: col } }, txt),
        row: { display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid " + C.surface, fontSize: 13 },
        oi: a => ({ padding: "12px 14px", borderRadius: 13, border: a ? "2px solid " + C.red : "1px solid " + C.border, marginBottom: 8, cursor: "pointer", fontSize: 14, color: C.text, background: a ? "#FFF8F8" : C.white, display: "flex", justifyContent: "space-between", alignItems: "center" }),
        ob: a => ({ padding: "12px 14px", borderRadius: 13, border: a ? "2px solid " + C.ad : "1px solid " + C.border, marginBottom: 8, cursor: "pointer", fontSize: 14, color: C.text, background: a ? C.al : C.white, display: "flex", justifyContent: "space-between", alignItems: "center" }),
        fhdr: { padding: "13px 16px", display: "flex", alignItems: "center", gap: 10, borderBottom: "1px solid " + C.border, background: C.white, position: "sticky", top: 0, zIndex: 300 },
        back: { background: "none", border: "none", fontSize: 22, cursor: "pointer", padding: 0, color: C.text },
        tab: (a, col) => ({ padding: "8px 14px", borderRadius: 20, border: "none", background: a ? (col || C.red) : C.surface, color: a ? C.white : C.muted, fontWeight: 700, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }),
        catC: (a, col) => ({ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, minWidth: 54, padding: "9px 5px", borderRadius: 13, background: a ? (col || C.red) : C.white, border: "1px solid " + (a ? (col || C.red) : C.border), cursor: "pointer", flexShrink: 0 }),
        catL: a => ({ fontSize: 9, color: a ? C.white : C.muted, textAlign: "center", fontWeight: 600 }),
        step: a => ({ flex: 1, height: 4, borderRadius: 2, background: a ? C.red : C.border }),
        bstep: a => ({ flex: 1, height: 4, borderRadius: 2, background: a ? C.ad : C.border }),
        tog: (on, col) => ({ width: 42, height: 22, borderRadius: 11, background: on ? (col || C.green) : "#D1D5DB", cursor: "pointer", position: "relative", transition: "background .2s" }),
        togK: on => ({ width: 18, height: 18, borderRadius: 9, background: C.white, position: "absolute", top: 2, left: on ? 22 : 2, transition: "left .2s" }),
    };
    const BC = ({ badge }) => {
        const m = { elite: { l: "Elite", bg: "#E8F5E9", c: "#2D6A4F" }, pro: { l: "Pro", bg: "#E3F2FD", c: "#1565C0" }, basic: { l: "Verified", bg: "#F3F4F6", c: "#6B7280" } };
        const b = m[badge] || m.basic;
        return React.createElement("span", { style: { fontSize: 9, fontWeight: 700, background: b.bg, color: b.c, border: "1px solid " + b.c + "33", padding: "2px 7px", borderRadius: 10 } }, b.l);
    };
    // ═══ SCREENS ═══
    const renderInstantDeliveryFlow = () => {
        const h = React.createElement;
        const cfg = INSTANT_DELIVERY_CONFIG[instantDraft.serviceKey] || INSTANT_DELIVERY_CONFIG.pharmacy;
        const providers = cfg.providers || [];
        const selectedProvider = providers.find(p => p.id === instantDraft.providerId) || providers[0] || {};
        const quick = cfg.key === "pharmacy" ? [300,500,800,1000,1500] : cfg.key === "water" ? [1000,1500,2000,3000,5000] : cfg.key === "maid" ? [500,800,1200,2000,5000] : [500,800,1200,1800,2500];
        const hint = cfg.key === "pharmacy" ? {title:"Medicine Details", primary:"Medicine name", secondary:"Quantity / dosage", placeholder:"e.g. Paracetamol 650mg", qty:"e.g. 1 strip / 2 bottles"} : cfg.key === "water" ? {title:"Water Tanker Details", primary:"Water quantity", secondary:"Tanker size / liters", placeholder:"e.g. Drinking water", qty:"e.g. 5000L / 1 tanker"} : cfg.key === "maid" ? {title:"Choose Requirement", primary:"Maid requirement", secondary:"Rooms / work size", placeholder:"Select a requirement below", qty:"e.g. 2 rooms, kitchen and 1 bathroom"} : {title:"Gas Cylinder Details", primary:"Gas brand/type", secondary:"Number of cylinders", placeholder:"e.g. Nepal Gas / LPG", qty:"e.g. 1 cylinder"};
        const setDraft = (patch) => setInstantDraft(v => Object.assign({}, v, patch));
        const card = { background:C.white, border:"1px solid "+C.border, borderRadius:18, padding:14, marginBottom:12, boxShadow:"0 6px 18px rgba(0,0,0,.05)" };
        const mini = { fontSize:11, fontWeight:900, color:cfg.color, marginBottom:5 };
        const field = (label, child, help) => h("div", { style:{marginBottom:12} }, [h("div", { style:S.lbl }, label), child, help ? h("div", { style:{fontSize:10,color:C.muted,marginTop:5,lineHeight:1.4} }, help) : null]);
        const handleInstantPhotos = (files) => {
            const arr = Array.from(files || []).filter(f => f && f.type && f.type.startsWith("image/")).slice(0, 5 - ((instantDraft.photos||[]).length));
            if(!arr.length) { alert("Please choose image files only. Maximum 5 photos."); return; }
            arr.forEach(file => {
                const reader = new FileReader();
                reader.onload = e => setInstantDraft(v => Object.assign({}, v, { photos: (v.photos || []).concat([{ id:"IPH-"+Date.now()+"-"+Math.random().toString(36).slice(2,5), name:file.name, type:file.type, size:file.size, data:e.target.result, uploadedAt:new Date().toISOString() }]).slice(0,5) }));
                reader.readAsDataURL(file);
            });
        };
        const row = (ic,l,v) => h("div", { key:l, style:{display:"flex",gap:12,alignItems:"center",padding:"10px 0",borderBottom:"1px solid "+C.surface} }, [
            h("span", { style:{fontSize:22,width:28,textAlign:"center"} }, ic),
            h("div", { style:{flex:1} }, [h("div", { style:{fontSize:10,fontWeight:900,color:C.muted,textTransform:"uppercase",letterSpacing:.4} }, l), h("div", { style:{fontSize:13,fontWeight:850,color:C.text,lineHeight:1.35} }, v || "Not set")])
        ]);
        const canNext = instantStep === 1 ? (cfg.key==="maid" ? !!(instantDraft.item && instantDraft.qty && instantDraft.duration) : !!(instantDraft.item && instantDraft.qty)) : instantStep === 2 ? !!instantDraft.location : instantStep === 3 ? (cfg.key==="maid" ? !!(instantDraft.time && instantDraft.startDate) : !!instantDraft.time) : instantStep === 4 ? Number(String(instantDraft.amount||'').replace(/[^0-9.]/g,'')) > 0 : instantStep === 5 ? !!(instantDraft.providerId || (providers[0]||{}).id) : true;
        const goNext = () => {
            if(!canNext) return;
            if(instantStep === 5 && !instantDraft.providerId && (providers[0]||{}).id) setDraft({ providerId: providers[0].id });
            setInstantStep(Math.min(6, instantStep + 1));
            setTimeout(()=>{ try{ window.scrollTo(0,0); }catch(e){} }, 0);
        };
        const progressLabels = cfg.key==="maid" ? [[1,"Work"],[2,"Location"],[3,"Schedule"],[4,"Price"],[5,"Maid"],[6,"Review"]] : [[1,"Details"],[2,"Location"],[3,"Timing"],[4,"Offer"],[5,"Provider"],[6,"Review"]];
        const progress = h("div", { style:{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:6,margin:"14px 14px 16px"} }, progressLabels.map(([n,l]) => h("div", { key:n, style:{textAlign:"center"} }, [
            h("div", { style:{width:30,height:30,borderRadius:999,margin:"0 auto 5px",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:950,border:"1px solid "+(instantStep>=n?cfg.color:C.border),background:instantStep>n?cfg.color:(instantStep===n?"#FFF7ED":C.white),color:instantStep>n?C.white:(instantStep===n?cfg.color:C.muted)} }, instantStep>n?"✓":n),
            h("div", { style:{fontSize:9,fontWeight:900,color:instantStep===n?cfg.color:C.muted,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"} }, l)
        ])));
        let body = null;
        if(instantStep === 1){
            body = h("div", { style:{padding:"0 14px"} }, [
                h("div", { style:mini }, "Step 1 of 6"),
                h("div", { style:{fontSize:22,fontWeight:950,color:C.text,marginBottom:3} }, hint.title),
                h("div", { style:{fontSize:12,color:C.muted,lineHeight:1.45,marginBottom:12} }, "Fill the request details. Photos are private and attached to the chat."),
                h("div", { style:card }, [
                    cfg.key === "maid" ? field("Choose requirement", h("div", { style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8} }, ["One-time cleaning","Daily maid","Weekly maid","Monthly maid","Kitchen cleaning","Dishwashing","Laundry assistance","General household work"].map(v=>h("button", { key:v, type:"button", style:{border:"1px solid "+(instantDraft.item===v?cfg.color:C.border),background:instantDraft.item===v?"#FEF2F2":C.white,color:instantDraft.item===v?cfg.color:C.text,borderRadius:12,padding:"10px 7px",fontSize:11,fontWeight:900,fontFamily:"inherit",cursor:"pointer"}, onClick:()=>setDraft({item:v}) }, v)))) : field(hint.primary, h("input", { style:S.inp, value:instantDraft.item||"", placeholder:hint.placeholder, onChange:e=>setDraft({item:e.target.value}) })),
                    field(hint.secondary, h("input", { style:S.inp, value:instantDraft.qty||"", placeholder:hint.qty, onChange:e=>setDraft({qty:e.target.value}) })),
                    cfg.key === "maid" ? field("Booking duration", h("select", { style:S.inp, value:instantDraft.duration||"", onChange:e=>setDraft({duration:e.target.value}) }, [h("option", { key:"", value:"" }, "Select duration"), ...["Hourly","Half day","Full day","Weekly","Monthly"].map(x=>h("option", { key:x, value:x }, x))])) : null,
                    cfg.key === "maid" ? field("Areas included", h("div", { style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8} }, [h("button", { key:"k", type:"button", style:{border:"1px solid "+(instantDraft.kitchen==="yes"?cfg.color:C.border),background:instantDraft.kitchen==="yes"?"#FEF2F2":C.white,color:instantDraft.kitchen==="yes"?cfg.color:C.text,borderRadius:12,padding:"11px",fontWeight:900,fontFamily:"inherit"}, onClick:()=>setDraft({kitchen:instantDraft.kitchen==="yes"?"no":"yes"}) }, (instantDraft.kitchen==="yes"?"✓ ":"")+"Kitchen"), h("button", { key:"b", type:"button", style:{border:"1px solid "+(instantDraft.bathrooms==="yes"?cfg.color:C.border),background:instantDraft.bathrooms==="yes"?"#FEF2F2":C.white,color:instantDraft.bathrooms==="yes"?cfg.color:C.text,borderRadius:12,padding:"11px",fontWeight:900,fontFamily:"inherit"}, onClick:()=>setDraft({bathrooms:instantDraft.bathrooms==="yes"?"no":"yes"}) }, (instantDraft.bathrooms==="yes"?"✓ ":"")+"Bathrooms")])) : null,
                    cfg.key === "maid" ? field("Required tasks", h("textarea", { style:Object.assign({},S.inp,{minHeight:85,resize:"vertical"}), value:instantDraft.tasks||"", placeholder:"e.g. sweeping, mopping, dishes, laundry, kitchen cleaning", onChange:e=>setDraft({tasks:e.target.value}) })) : null,
                    cfg.key === "gas" ? field("Empty cylinder exchange", h("div", { style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8} }, ["yes","no"].map(v=>h("button", { key:v, style:{border:"1px solid "+(instantDraft.exchange===v?cfg.color:C.border),background:instantDraft.exchange===v?"#FFF7ED":C.white,color:instantDraft.exchange===v?cfg.color:C.text,borderRadius:12,padding:"11px",fontWeight:900,fontFamily:"inherit"}, onClick:()=>setDraft({exchange:v}) }, v==="yes"?"Yes, exchange":"No exchange")))) : null,
                    field(cfg.photoLabel+" (optional)", h("div", null, [
                        h("label", { style:{display:"block",border:"2px dashed "+C.border,borderRadius:14,padding:"18px",textAlign:"center",background:"#FAFAFA",cursor:"pointer"} }, [h("div", { style:{fontSize:28,marginBottom:6} }, "📷"), h("div", { style:{fontSize:13,fontWeight:900,color:C.text} }, "Tap to upload photos"), h("div", { style:{fontSize:10,color:C.muted,marginTop:3} }, "JPG/PNG · max 5 images"), h("input", { type:"file", accept:"image/*", multiple:true, style:{display:"none"}, onChange:e=>{ handleInstantPhotos(e.target.files); e.target.value=""; } })]),
                        (instantDraft.photos||[]).length ? h("div", { style:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginTop:10} }, (instantDraft.photos||[]).map((ph,idx)=>h("div", { key:ph.id||idx, style:{position:"relative",border:"1px solid "+C.border,borderRadius:10,overflow:"hidden",background:C.white} }, [h("img", { src:ph.data, style:{width:"100%",height:76,objectFit:"cover",display:"block"} }), h("button", { style:{position:"absolute",top:4,right:4,border:"none",background:"rgba(0,0,0,.55)",color:C.white,borderRadius:999,width:20,height:20,fontSize:10}, onClick:()=>setInstantDraft(v=>Object.assign({},v,{photos:(v.photos||[]).filter((_,i)=>i!==idx)})) }, "×")])) ) : null
                    ]), "Photos are visible only to you, selected provider and admin audit.")
                ])
            ]);
        } else if(instantStep === 2){
            body = h("div", { style:{padding:"0 14px"} }, [h("div", { style:mini }, "Step 2 of 6"), h("div", { style:{fontSize:22,fontWeight:950,color:C.text,marginBottom:3} }, "Delivery location"), h("div", { style:{fontSize:12,color:C.muted,lineHeight:1.45,marginBottom:12} }, "Share where the provider should deliver or arrive."), h("div", { style:card }, [
                h("div", { style:{height:150,borderRadius:16,background:"linear-gradient(135deg,#DBEAFE,#F8FAFC)",border:"1px solid #BFDBFE",position:"relative",overflow:"hidden",marginBottom:12} }, [h("div", { style:{position:"absolute",left:"44%",top:"37%",fontSize:42} }, "📍"), h("div", { style:{position:"absolute",left:18,bottom:14,fontSize:11,fontWeight:900,color:"#1D4ED8",background:C.white,borderRadius:999,padding:"5px 9px"} }, "Mock live location")]),
                field(cfg.key==="maid"?"Home / service location":"Current / delivery location", h("input", { style:S.inp, value:instantDraft.location||"", placeholder:"e.g. Putalisadak, Baneshwor, near landmark", onChange:e=>setDraft({location:e.target.value}) })),
                cfg.key==="maid" ? field("Nearby landmark", h("input", { style:S.inp, value:instantDraft.landmark||"", placeholder:"e.g. near school, temple or chowk", onChange:e=>setDraft({landmark:e.target.value}) })) : null,
                cfg.key==="maid" ? field("Contact / entry instructions", h("textarea", { style:Object.assign({},S.inp,{minHeight:70,resize:"vertical"}), value:instantDraft.contactInstructions||"", placeholder:"Gate number, floor, whom to call on arrival", onChange:e=>setDraft({contactInstructions:e.target.value}) })) : null,
                h("button", { style:Object.assign({}, S.btnS, { width:"100%",padding:"12px 0",borderColor:"#BFDBFE",color:"#1D4ED8" }), onClick:()=>setDraft({location:(settingsEdit&&settingsEdit.address)||"Current GPS location, Kathmandu Valley"}) }, "📍 Use current mock location")
            ])]);
        } else if(instantStep === 3){
            body = h("div", { style:{padding:"0 14px"} }, [h("div", { style:mini }, "Step 3 of 6"), h("div", { style:{fontSize:22,fontWeight:950,color:C.text,marginBottom:3} }, "Timing and urgency"), h("div", { style:{fontSize:12,color:C.muted,lineHeight:1.45,marginBottom:12} }, "Set when you need this service and add an important note."), h("div", { style:card }, [
                cfg.key==="maid" ? field("Start date", h("input", { style:S.inp, type:"date", value:instantDraft.startDate||"", onChange:e=>setDraft({startDate:e.target.value}) })) : null,
                field(cfg.key==="maid"?"Preferred shift":"Preferred time", h("select", { style:S.inp, value:instantDraft.time||(cfg.key==="maid"?"Morning":"ASAP"), onChange:e=>setDraft({time:e.target.value}) }, (cfg.key==="maid"?["Morning","Afternoon","Evening","Custom time"]:["ASAP","Within 1 hour","Within 2 hours","Today evening","Tomorrow morning","Custom time"]).map(x=>h("option", { key:x, value:x }, x)))),
                cfg.key==="maid" ? field("Working time", h("div", { style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8} }, [h("input", { key:"start", style:S.inp, type:"time", value:instantDraft.startTime||"09:00", onChange:e=>setDraft({startTime:e.target.value}) }), h("input", { key:"end", style:S.inp, type:"time", value:instantDraft.endTime||"13:00", onChange:e=>setDraft({endTime:e.target.value}) })])) : null,
                cfg.key==="maid" && (instantDraft.duration==="Weekly" || instantDraft.duration==="Monthly") ? field("Working days", h("input", { style:S.inp, value:instantDraft.workingDays||"", placeholder:"e.g. Sunday, Tuesday, Thursday", onChange:e=>setDraft({workingDays:e.target.value}) })) : null,
                cfg.key!=="maid" ? field("Urgency level", h("div", { style:{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8} }, ["Normal","Important","Urgent"].map(x=>h("button", { key:x, style:{border:"1px solid "+((instantDraft.urgency||"Important")===x?cfg.color:C.border),background:(instantDraft.urgency||"Important")===x?"#FFF7ED":C.white,color:(instantDraft.urgency||"Important")===x?cfg.color:C.text,borderRadius:12,padding:"11px 6px",fontSize:11,fontWeight:900,fontFamily:"inherit"}, onClick:()=>setDraft({urgency:x}) }, x)))) : null,
                field("Additional note", h("textarea", { style:Object.assign({}, S.inp, { minHeight:90, resize:"vertical" }), value:instantDraft.note||"", placeholder:cfg.noteLabel+" / special instruction", onChange:e=>setDraft({note:e.target.value}) }))
            ])]);
        } else if(instantStep === 4){
            body = h("div", { style:{padding:"0 14px"} }, [h("div", { style:mini }, "Step 4 of 6"), h("div", { style:{fontSize:22,fontWeight:950,color:C.text,marginBottom:3} }, "Starting offer"), h("div", { style:{fontSize:12,color:C.muted,lineHeight:1.45,marginBottom:12} }, "Final price can be negotiated in chat."), h("div", { style:card }, [
                cfg.key==="maid" ? field("Pricing type", h("div", { style:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8} }, [["per_hour","Hourly"],["per_day","Daily"],["per_month","Monthly"]].map(([v,l])=>h("button", { key:v, type:"button", style:{border:"1px solid "+((instantDraft.pricingType||"per_day")===v?cfg.color:C.border),background:(instantDraft.pricingType||"per_day")===v?"#FEF2F2":C.white,color:(instantDraft.pricingType||"per_day")===v?cfg.color:C.text,borderRadius:12,padding:"10px 5px",fontSize:11,fontWeight:900,fontFamily:"inherit"}, onClick:()=>setDraft({pricingType:v}) }, l)))) : null,
                h("div", { style:{display:"flex",alignItems:"center",gap:8} }, [h("span", { style:{fontWeight:950,color:"#92400E"} }, "NPR"), h("input", { style:Object.assign({}, S.inp, { flex:1, fontWeight:950, color:cfg.color }), type:"number", min:"1", inputMode:"numeric", value:instantDraft.amount||"", placeholder:String(cfg.base), onChange:e=>setDraft({amount:e.target.value}) })]),
                h("div", { style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:10} }, quick.map(v=>h("button", { key:v, type:"button", onClick:()=>setDraft({amount:String(v)}), style:{border:"1px solid #FCD34D",background:Number(instantDraft.amount)===v?cfg.color:"#fff",color:Number(instantDraft.amount)===v?"#fff":"#92400E",borderRadius:999,padding:"7px 10px",fontSize:11,fontWeight:900,cursor:"pointer"} }, fmt(v)))),
                h("div", { style:{marginTop:12,background:"#FFFBEB",border:"1px solid #FDE68A",borderRadius:12,padding:10,fontSize:11,color:"#92400E",lineHeight:1.5} }, "Both sides can accept or counter. Final price locks only after both accept. GharSewa records 10% commission.")
            ])]);
        } else if(instantStep === 5){
            body = h("div", { style:{padding:"0 14px"} }, [h("div", { style:mini }, "Step 5 of 6"), h("div", { style:{fontSize:22,fontWeight:950,color:C.text,marginBottom:3} }, cfg.key==="maid"?"See nearby verified maids":"Choose nearby provider"), h("div", { style:{fontSize:12,color:C.muted,lineHeight:1.45,marginBottom:12} }, cfg.key==="maid"?"Choose one verified maid directly. Your exact address stays private until you confirm and open the secure chat.":"Directly select one verified provider. A private chat opens after confirmation."), providers.map((p,i)=>h("button", { key:p.id, onClick:()=>setDraft({providerId:p.id}), style:{width:"100%",border:"1px solid "+((instantDraft.providerId||((providers[0]||{}).id))===p.id?cfg.color:C.border),background:C.white,borderRadius:16,padding:12,marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center",fontFamily:"inherit",textAlign:"left",cursor:"pointer",boxShadow:i===0?"0 6px 18px rgba(0,0,0,.06)":"none"} }, [
                h("div", { style:{display:"flex",gap:10,alignItems:"center"} }, [h("div", { style:{width:44,height:44,borderRadius:14,background:"#F8FAFC",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22} }, cfg.icon), h("div", null, [h("div", { style:{fontSize:14,fontWeight:950,color:C.text} }, p.name+(i===0?" · Nearest":"")), h("div", { style:{fontSize:11,color:C.muted,marginTop:2} }, p.area+" · "+p.distanceKm+" km · ETA "+p.etaMin+" min · ⭐ "+p.rating+(p.jobs?" · "+p.jobs+" jobs":"")), h("div", { style:{display:"flex",gap:6,marginTop:6,flexWrap:"wrap"} }, [S.chip("#DCFCE7", "#166534", "Verified"), S.chip("#DBEAFE", "#1D4ED8", p.availability||"Available now"), p.priceHint?S.chip("#FEF3C7", "#92400E", p.priceHint):null])])]),
                h("span", { style:{width:28,height:28,borderRadius:999,border:"1px solid "+((instantDraft.providerId||((providers[0]||{}).id))===p.id?cfg.color:C.border),display:"flex",alignItems:"center",justifyContent:"center",color:cfg.color,fontWeight:950} }, ((instantDraft.providerId||((providers[0]||{}).id))===p.id?"✓":""))
            ]))]);
        } else {
            body = h("div", { style:{padding:"0 14px"} }, [h("div", { style:mini }, "Step 6 of 6"), h("div", { style:{fontSize:22,fontWeight:950,color:C.text,marginBottom:3} }, "Review and start chat"), h("div", { style:{fontSize:12,color:C.muted,lineHeight:1.45,marginBottom:12} }, "After confirmation, the secure chat is created with the selected provider."), h("div", { style:card }, [row(cfg.icon,"Service",cfg.name), row("📦",cfg.itemLabel,instantDraft.item), row("🔢",cfg.qtyLabel,instantDraft.qty), cfg.key==="gas"?row("🔁","Cylinder exchange",instantDraft.exchange==="yes"?"Yes":"No"):null, cfg.key==="maid"?row("🕒","Duration",instantDraft.duration):null, cfg.key==="maid"?row("🧽","Areas included",(instantDraft.kitchen==="yes"?"Kitchen · ":"")+(instantDraft.bathrooms==="yes"?"Bathrooms":"")||"General areas"):null, cfg.key==="maid"?row("📋","Tasks",instantDraft.tasks||"General household work"):null, row("📍",cfg.key==="maid"?"Service location":"Delivery location",instantDraft.location), cfg.key==="maid"?row("📅","Start date",instantDraft.startDate):null, row("⏱️",cfg.key==="maid"?"Preferred shift":"Preferred time",instantDraft.time||"ASAP"), cfg.key!=="maid"?row("🚦","Urgency",instantDraft.urgency||"Important"):null, cfg.key==="maid"?row("💳","Pricing type",(instantDraft.pricingType||"per_day").replace(/_/g," ")):null, row("💰","Starting offer",fmt(Number(instantDraft.amount||cfg.base))), row(cfg.key==="maid"?"👩":"🏪",cfg.key==="maid"?"Selected maid":"Selected provider",(selectedProvider.name||"Nearest provider")+(selectedProvider.etaMin?" · ETA "+selectedProvider.etaMin+" min":"")), row("📷","Photos",String((instantDraft.photos||[]).length||0)+" uploaded")]), h("div", { style:{background:"#ECFDF5",border:"1px solid #BBF7D0",borderRadius:14,padding:12,fontSize:11,color:"#166534",lineHeight:1.55,marginBottom:12} }, cfg.key==="maid"?"Privacy: your exact home address, photos and chat are visible only to you, the selected verified maid, and admin audit.":"Privacy: this request, photos, location and chat are visible only to you, the selected provider, and admin audit.")]);
        }
        return h("div", { style:{padding:"0 0 90px", background:"#F8FAFC", minHeight:"100%"} }, [
            h("div", { style:{background:C.white,borderBottom:"1px solid "+C.border,padding:"12px 14px 10px",position:"sticky",top:0,zIndex:20} }, h("div", { style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:10} }, [h("button", { style:{border:"none",background:"transparent",fontSize:22,fontWeight:900,color:C.text,cursor:"pointer"}, onClick:()=>{ setHomeTab("instant"); setScreen("home"); } }, "‹"), h("div", { style:{flex:1,textAlign:"center"} }, [h("div", { style:{fontSize:17,fontWeight:900,color:C.text} }, cfg.name), h("div", { style:{fontSize:10,color:C.muted,fontWeight:800} }, "Secure instant request · chat + negotiation")]), h("div", { style:{fontSize:11,fontWeight:900,color:cfg.color,border:"1px solid "+cfg.color,borderRadius:999,padding:"5px 9px"} }, cfg.key==="maid"?"VERIFIED":"24/7")])),
            h("div", { style:{padding:"14px 14px 0"} }, h("div", { style:{background:"linear-gradient(135deg,"+cfg.color+",#991B1B)",borderRadius:18,padding:16,color:C.white,marginBottom:14,boxShadow:"0 8px 22px rgba(0,0,0,.12)"} }, h("div", { style:{display:"flex",alignItems:"center",gap:12} }, [h("div", { style:{width:54,height:54,borderRadius:16,background:"rgba(255,255,255,.18)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:30} }, cfg.icon), h("div", { style:{flex:1} }, [h("div", { style:{fontSize:20,fontWeight:950,lineHeight:1.1} }, cfg.name), h("div", { style:{fontSize:12,opacity:.9,marginTop:4,lineHeight:1.4} }, cfg.desc)]), h("div", { style:{fontSize:11,fontWeight:900,background:"rgba(255,255,255,.18)",border:"1px solid rgba(255,255,255,.25)",borderRadius:999,padding:"5px 9px"} }, "ETA "+cfg.eta)]))),
            progress,
            body,
            h("div", { style:{display:"flex",gap:10,margin:"16px 14px 0"} }, [instantStep>1 ? h("button", { style:Object.assign({}, S.btnS, { padding:"12px 0" }), onClick:()=>setInstantStep(Math.max(1,instantStep-1)) }, "Back") : null, instantStep<6 ? h("button", { style:Object.assign({}, S.btnR, { padding:"12px 0", background:cfg.color, opacity:canNext?1:.45 }), onClick:goNext }, instantStep===5?"Next: Review":"Next") : h("button", { style:Object.assign({}, S.btnR, { padding:"12px 0", background:cfg.color }), onClick:submitInstantDeliveryRequest }, "Confirm & Start Chat")])
        ]);
    };
    const renderInstantSubmitted = () => {
        const last = instantLast || {};
        return React.createElement("div", { style:{padding:"18px 14px 90px"} },
            React.createElement("div", { style:{background:C.white,border:"1px solid "+C.border,borderRadius:18,padding:18,textAlign:"center",boxShadow:"0 6px 18px rgba(0,0,0,.07)"} },
                React.createElement("div", { style:{fontSize:52,marginBottom:8} }, "✅"),
                React.createElement("div", { style:{fontSize:21,fontWeight:900,color:C.text,marginBottom:6} }, "Instant request posted"),
                React.createElement("div", { style:{fontSize:12,color:C.muted,lineHeight:1.5,marginBottom:14} }, (last.providerName||"Verified provider")+" received your request. Open chat to discuss details and lock final price."),
                React.createElement("div", { style:{background:"#F9FAFB",borderRadius:14,padding:12,marginBottom:14,textAlign:"left"} },
                    [["Service",last.service||"Instant Service"],["Provider",last.providerName||"Provider"],["ETA",last.etaMin?last.etaMin+" min":"--"],["Starting Offer",fmt(last.amount||0)],["Photos",String(last.photos||0)]].map(([l,v])=>React.createElement("div", { key:l, style:{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid #E5E7EB",fontSize:12} }, React.createElement("b", null, l), React.createElement("span", null, v)))),
                React.createElement("button", { style:Object.assign({}, S.btnR, { width:"100%",padding:"13px 0",borderRadius:12 }), onClick:()=>{ if(last.chatId){ setSelChatBk({ id:last.chatId, provider:{name:last.providerName||"Provider"}, worker:last.providerName||"Provider", chatRole:"customer" }); setScreen("chat"); } } }, "Open Secure Chat"),
                React.createElement("button", { style:Object.assign({}, S.btnS, { width:"100%",padding:"12px 0",borderRadius:12,marginTop:8 }), onClick:()=>{ setHomeTab("instant"); setScreen("home"); } }, "Back to Instant Services"))
        );
    };
    const renderRoadsideFlow = () => {
        const mkLoc = () => ({ label: roadDraft.location || (settingsEdit && settingsEdit.address) || "Current GPS location, Kathmandu Valley", x: Math.round(25 + Math.random()*55), y: Math.round(18 + Math.random()*62), live:true, sharedAt:new Date().toISOString() });
        const loc = roadDraft.mockLoc || mkLoc();
        const nearest = g8FindNearestWorkshops(loc, 5);
        const stepNames = [[1,"Vehicle"],[2,"Problem"],[3,"Location"],[4,"Review"]];
        const handleRoadPhotos = (files) => {
            const arr = Array.from(files || []).filter(f => f && f.type && f.type.startsWith("image/")).slice(0, 5 - ((roadDraft.photos||[]).length));
            if(!arr.length) { alert("Please choose image files only. Maximum 5 photos."); return; }
            arr.forEach(file => {
                const reader = new FileReader();
                reader.onload = e => setRoadDraft(v => {
                    const photos = (v.photos || []).concat([{ id:"RPH-"+Date.now()+"-"+Math.random().toString(36).slice(2,5), name:file.name, type:file.type, size:file.size, data:e.target.result, uploadedAt:new Date().toISOString() }]).slice(0,5);
                    return Object.assign({}, v, { photos, photo:(photos[0]||{}).data || "" });
                });
                reader.readAsDataURL(file);
            });
        };
        const canNext = roadStep === 1 ? !!roadDraft.vehicle : roadStep === 2 ? (!!roadDraft.problem && Number(String(roadPrice||'').replace(/[^0-9.]/g,'')) > 0) : roadStep === 3 ? !!(roadDraft.location || roadDraft.mockLoc) : true;
        const goNext = () => {
            if(!canNext) return;
            if(roadStep === 3){
                const useLoc = roadDraft.mockLoc || mkLoc();
                setRoadDraft(v => Object.assign({}, v, { mockLoc:useLoc, location:v.location || useLoc.label, workshopId:v.workshopId || ((g8FindNearestWorkshops(useLoc,5)[0]||{}).id||"") }));
            }
            setRoadStep(Math.min(4, roadStep+1));
        };
        const top = React.createElement(React.Fragment, null,
            React.createElement("div", { style:S.fhdr },
                React.createElement("button", { style:S.back, onClick:()=>{ setHomeTab("instant"); setScreen("home"); } }, "‹"),
                React.createElement("div", { style:{flex:1,textAlign:"center",fontSize:16,fontWeight:900,color:C.text} }, "Instant Services"),
                React.createElement("div", { style:{fontSize:11,fontWeight:900,color:C.red} }, "🕘 24/7")),
            React.createElement("div", { style:{margin:"12px 14px",background:"linear-gradient(135deg,#DC2626,#B91C1C)",borderRadius:14,padding:16,color:C.white,display:"flex",alignItems:"center",justifyContent:"space-between",boxShadow:"0 8px 22px rgba(220,38,38,.22)"} },
                React.createElement("div", null,
                    React.createElement("div", { style:{fontSize:17,fontWeight:900} }, "Roadside Assistance"),
                    React.createElement("div", { style:{fontSize:12,opacity:.9,marginTop:4} }, "We're here to help you 24/7")),
                React.createElement("div", { style:{fontSize:38} }, "🚚")),
            React.createElement("div", { style:{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,margin:"0 14px 18px"} },
                stepNames.map(([n,l]) => React.createElement("div", { key:n, style:{textAlign:"center",position:"relative"} },
                    React.createElement("div", { style:{margin:"0 auto 6px",width:32,height:32,borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:12,background:roadStep>n?C.red:roadStep===n?C.red:C.white,color:roadStep>=n?C.white:C.muted,border:"1px solid "+(roadStep>=n?C.red:C.border)} }, roadStep>n?"✓":n),
                    React.createElement("div", { style:{fontSize:10,fontWeight:800,color:roadStep===n?C.text:C.muted} }, l))))
        );
        const nav = React.createElement("div", { style:{display:"flex",gap:10,margin:"16px 14px 0"} },
            roadStep>1 && React.createElement("button", { style:Object.assign({}, S.btnS, { padding:"12px 0" }), onClick:()=>setRoadStep(Math.max(1,roadStep-1)) }, "Back"),
            roadStep<4 ? React.createElement("button", { style:Object.assign({}, S.btnR, { padding:"12px 0", opacity:canNext?1:.45 }), onClick:goNext }, roadStep===1?"Next: Select Problem":roadStep===2?"Next: Share Location":"Next: Review & Confirm") :
            React.createElement("button", { style:Object.assign({}, S.btnR, { padding:"12px 0" }), onClick:submitRoadsideRequest }, "Post Request")
        );
        return React.createElement("div", { style:{paddingBottom:90} }, top,
            roadStep===1 && React.createElement("div", { style:{padding:"0 14px"} },
                React.createElement("div", { style:{fontSize:12,fontWeight:900,color:C.red,marginBottom:6} }, "Step 1 of 4"),
                React.createElement("div", { style:{fontSize:20,fontWeight:900,color:C.text,marginBottom:6} }, "Select your vehicle type"),
                React.createElement("div", { style:{fontSize:13,color:C.muted,marginBottom:14} }, "Choose the vehicle that needs assistance"),
                React.createElement("div", { style:{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:10} }, ROAD_VEHICLES.map(([name,ic]) => React.createElement("button", { key:name, onClick:()=>setRoadDraft(v=>Object.assign({},v,{vehicle:name})), style:{position:"relative",border:"1px solid "+(roadDraft.vehicle===name?C.red:C.border),background:roadDraft.vehicle===name?"#FEF2F2":C.white,borderRadius:14,padding:"18px 8px",minHeight:104,fontFamily:"inherit",fontWeight:900,cursor:"pointer",boxShadow:"0 2px 10px rgba(0,0,0,.04)"} },
                    roadDraft.vehicle===name && React.createElement("span", { style:{position:"absolute",top:8,right:8,background:C.red,color:C.white,borderRadius:999,width:20,height:20,fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"} }, "✓"),
                    React.createElement("div", { style:{fontSize:34,marginBottom:8} }, ic),
                    React.createElement("div", { style:{fontSize:13,color:roadDraft.vehicle===name?C.red:C.text} }, name)))) ,
                React.createElement("div", { style:{marginTop:14,background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:12,padding:12,display:"flex",gap:10,alignItems:"center"} },
                    React.createElement("div", { style:{fontSize:24} }, "🛡️"),
                    React.createElement("div", null, React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.text} }, "All service providers are verified"), React.createElement("div", { style:{fontSize:11,color:C.muted} }, "Your safety is our priority")))),
            roadStep===2 && React.createElement("div", { style:{padding:"0 14px"} },
                React.createElement("div", { style:{fontSize:12,fontWeight:900,color:C.red,marginBottom:6} }, "Step 2 of 4"),
                React.createElement("div", { style:{fontSize:20,fontWeight:900,color:C.text,marginBottom:6} }, "What is the problem?"),
                React.createElement("div", { style:{fontSize:13,color:C.muted,marginBottom:14} }, "Select the issue you are facing"),
                ROAD_PROBLEMS.map(p => React.createElement("button", { key:p.id, onClick:()=>{setRoadDraft(v=>Object.assign({},v,{problem:p.id,problemTitle:p.title}));setRoadPrice(p.estimate);}, style:{width:"100%",border:"1px solid "+(roadDraft.problem===p.id?C.red:C.border),background:C.white,borderRadius:13,padding:12,marginBottom:8,display:"flex",gap:12,alignItems:"center",fontFamily:"inherit",textAlign:"left",cursor:"pointer"} },
                    React.createElement("div", { style:{width:42,height:42,borderRadius:12,background:"#F8FAFC",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0} }, p.icon),
                    React.createElement("div", { style:{flex:1} }, React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.text} }, p.title), React.createElement("div", { style:{fontSize:11,color:C.muted,marginTop:3} }, p.sub)),
                    React.createElement("div", { style:{width:22,height:22,borderRadius:11,border:"1px solid "+(roadDraft.problem===p.id?C.red:C.border),display:"flex",alignItems:"center",justifyContent:"center",background:roadDraft.problem===p.id?C.red:C.white,color:C.white,fontSize:12} }, roadDraft.problem===p.id?"✓":""))),
                React.createElement("textarea", { style:Object.assign({}, S.inp, { minHeight:80, resize:"vertical", marginTop:6 }), placeholder:"Add details, landmark, warning light, damage, etc. (optional)", value:roadDraft.problemDetail||"", onChange:e=>setRoadDraft(v=>Object.assign({},v,{problemDetail:e.target.value})) }),
                React.createElement("div", { style:{marginTop:12,background:"#FFFBEB",border:"1px solid #FCD34D",borderRadius:13,padding:12} },
                    React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.text,marginBottom:5} }, "💰 Add starting money / offer"),
                    React.createElement("div", { style:{fontSize:11,color:C.muted,marginBottom:8,lineHeight:1.4} }, "Add the amount you are ready to pay now. The workshop can still negotiate in chat and final price locks only after both sides accept."),
                    React.createElement("div", { style:{display:"flex",gap:8,alignItems:"center"} },
                        React.createElement("span", { style:{fontSize:12,fontWeight:900,color:C.muted} }, "NPR"),
                        React.createElement("input", { style:Object.assign({}, S.inp, { flex:1, fontWeight:900, color:C.red }), type:"number", min:"1", inputMode:"numeric", placeholder:"e.g. 1500", value:roadPrice||"", onChange:e=>setRoadPrice(e.target.value) })),
                    React.createElement("div", { style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:8} }, [500,1000,1500,2000,3000].map(v=>React.createElement("button", { key:v, type:"button", onClick:()=>setRoadPrice(v), style:{border:"1px solid #FCD34D",background:Number(roadPrice)===v?"#F97316":"#fff",color:Number(roadPrice)===v?"#fff":"#92400E",borderRadius:999,padding:"5px 9px",fontSize:11,fontWeight:900,cursor:"pointer"} }, fmt(v))))),
                React.createElement("div", { style:{marginTop:12,background:"#F8FAFC",border:"1px dashed "+C.border,borderRadius:13,padding:12} },
                    React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.text,marginBottom:5} }, "📷 Upload vehicle/problem photos"),
                    React.createElement("div", { style:{fontSize:11,color:C.muted,marginBottom:8,lineHeight:1.4} }, "Add dashboard warning lights, tyre damage, engine area, or accident photos. These are shared only with the selected workshop and admin audit."),
                    React.createElement("label", { style:{display:"block",border:"1px solid "+C.red,background:"#FEF2F2",color:C.red,borderRadius:12,padding:"10px 12px",fontSize:12,fontWeight:900,textAlign:"center",cursor:"pointer"} }, "Choose Photos",
                        React.createElement("input", { type:"file", accept:"image/*", multiple:true, style:{display:"none"}, onChange:e=>{ handleRoadPhotos(e.target.files); e.target.value=""; } })),
                    (roadDraft.photos||[]).length>0 && React.createElement("div", { style:{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginTop:10} }, (roadDraft.photos||[]).map((ph,idx)=>React.createElement("div", { key:ph.id||idx, style:{position:"relative",border:"1px solid "+C.border,borderRadius:10,overflow:"hidden",background:C.white} },
                        React.createElement("img", { src:ph.data, alt:ph.name||"roadside photo", style:{width:"100%",height:72,objectFit:"cover",display:"block"} }),
                        React.createElement("button", { type:"button", onClick:()=>setRoadDraft(v=>{ const photos=(v.photos||[]).filter((_,i)=>i!==idx); return Object.assign({},v,{photos,photo:(photos[0]||{}).data||""}); }), style:{position:"absolute",top:4,right:4,border:"none",background:"rgba(0,0,0,.65)",color:"#fff",borderRadius:999,width:22,height:22,fontWeight:900,cursor:"pointer"} }, "×"))))),
                React.createElement("div", { style:{fontSize:10,color:C.muted,textAlign:"center",marginTop:8} }, "Step 2 requires a problem and a valid starting amount.")),
            roadStep===3 && React.createElement("div", { style:{padding:"0 14px"} },
                React.createElement("div", { style:{fontSize:12,fontWeight:900,color:C.red,marginBottom:6} }, "Step 3 of 4"),
                React.createElement("div", { style:{fontSize:20,fontWeight:900,color:C.text,marginBottom:6} }, "Share your location"),
                React.createElement("div", { style:{fontSize:13,color:C.muted,marginBottom:14} }, "This helps us find nearby verified workshops"),
                React.createElement("div", { style:{height:190,borderRadius:14,border:"1px solid "+C.border,background:"linear-gradient(135deg,#F8FAFC,#E2E8F0)",position:"relative",overflow:"hidden",marginBottom:12} },
                    React.createElement("div", { style:{position:"absolute",left:"10%",right:"10%",top:"20%",height:1,background:"#CBD5E1",transform:"rotate(-20deg)"} }),
                    React.createElement("div", { style:{position:"absolute",left:"20%",right:"5%",top:"62%",height:1,background:"#CBD5E1",transform:"rotate(15deg)"} }),
                    React.createElement("div", { style:{position:"absolute",left:(roadDraft.mockLoc?roadDraft.mockLoc.x:52)+"%",top:(roadDraft.mockLoc?roadDraft.mockLoc.y:48)+"%",transform:"translate(-50%,-50%)",fontSize:40,filter:"drop-shadow(0 6px 10px rgba(220,38,38,.3))"} }, "📍"),
                    React.createElement("div", { style:{position:"absolute",left:"50%",top:"50%",transform:"translate(-50%,-50%)",width:54,height:54,borderRadius:27,background:"rgba(59,130,246,.16)",border:"2px solid rgba(59,130,246,.35)"} })),
                React.createElement("button", { style:{width:"100%",border:"1px solid "+C.border,background:C.white,borderRadius:13,padding:12,display:"flex",alignItems:"center",justifyContent:"space-between",fontFamily:"inherit",cursor:"pointer",marginBottom:10}, onClick:()=>{const useLoc=mkLoc(); setRoadDraft(v=>Object.assign({},v,{mockLoc:useLoc,location:useLoc.label}));} },
                    React.createElement("div", { style:{display:"flex",gap:10,alignItems:"center",textAlign:"left"} }, React.createElement("span", { style:{fontSize:24} }, "🟢"), React.createElement("div", null, React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.text} }, "Use current location"), React.createElement("div", { style:{fontSize:11,color:C.muted} }, "Mock GPS · accurate within 15 meters"))),
                    React.createElement("span", { style:{background:C.red,color:C.white,borderRadius:10,padding:"8px 12px",fontSize:12,fontWeight:900} }, "Use")),
                React.createElement("input", { style:S.inp, placeholder:"Or enter address / landmark manually", value:roadDraft.location||"", onChange:e=>setRoadDraft(v=>Object.assign({},v,{location:e.target.value,mockLoc:null})) })),
            roadStep===4 && React.createElement("div", { style:{padding:"0 14px"} },
                React.createElement("div", { style:{fontSize:12,fontWeight:900,color:C.red,marginBottom:6} }, "Step 4 of 4"),
                React.createElement("div", { style:{fontSize:20,fontWeight:900,color:C.text,marginBottom:6} }, "Review your request"),
                React.createElement("div", { style:{fontSize:13,color:C.muted,marginBottom:14} }, "Please confirm your details"),
                React.createElement("div", { style:Object.assign({}, S.card, { margin:"0 0 12px" }) },
                    [["🏍️","Vehicle Type",roadDraft.vehicle||"Not selected"],["🧰","Problem",roadDraft.problemTitle||"Not selected"],["📍","Location",roadDraft.location||"Mock GPS location"],["💰","Starting Offer",fmt(roadPrice)],["📷","Photos",((roadDraft.photos||[]).length||0)+" uploaded"]].map(([ic,l,v]) => React.createElement("div", { key:l, style:{display:"flex",gap:12,alignItems:"center",padding:"10px 0",borderBottom:"1px solid "+C.surface} }, React.createElement("span", { style:{fontSize:22,width:28,textAlign:"center"} }, ic), React.createElement("div", { style:{flex:1} }, React.createElement("div", { style:{fontSize:10,fontWeight:900,color:C.muted,textTransform:"uppercase"} }, l), React.createElement("div", { style:{fontSize:13,fontWeight:800,color:C.text} }, v)), React.createElement("button", { style:{border:"none",background:"transparent",color:C.red,fontWeight:900,fontSize:11}, onClick:()=>setRoadStep(l==="Vehicle Type"?1:(l==="Problem"||l==="Starting Offer"||l==="Photos")?2:3) }, "Change")))),
                React.createElement("div", { style:Object.assign({}, S.card, { margin:"0 0 12px", background:"#F8FAFC" }) },
                    React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.text,marginBottom:10} }, "Nearest verified workshops"),
                    nearest.map((w,i)=>React.createElement("button", { key:w.id, onClick:()=>setRoadDraft(v=>Object.assign({},v,{workshopId:w.id})), style:{width:"100%",border:"1px solid "+((roadDraft.workshopId||((nearest[0]||{}).id))===w.id?C.red:C.border),background:C.white,borderRadius:12,padding:10,marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center",fontFamily:"inherit",textAlign:"left",cursor:"pointer"} },
                        React.createElement("div", null, React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.text} }, (i+1)+". "+w.shopName), React.createElement("div", { style:{fontSize:11,color:C.muted,marginTop:3} }, (w.distanceKm||"-")+" km · ETA "+(w.etaMin||"-")+" min · "+(w.trustBadge||"Verified"))),
                        React.createElement("span", { style:{color:C.red,fontWeight:900} }, ((roadDraft.workshopId||((nearest[0]||{}).id))===w.id?"✓":""))))),
                React.createElement("div", { style:{fontSize:11,color:C.muted,textAlign:"center",lineHeight:1.5} }, "🔒 Your request is private. Only the selected workshop and admin audit can see this record.")),
            nav);
    };
    const renderRoadsideSubmitted = () => React.createElement("div", { style:{padding:"0 14px 90px"} },
        React.createElement("div", { style:S.fhdr }, React.createElement("button", { style:S.back, onClick:()=>{ setHomeTab("instant"); setScreen("home"); } }, "‹"), React.createElement("div", { style:{flex:1,textAlign:"center",fontSize:16,fontWeight:900,color:C.text} }, "Request Submitted"), React.createElement("div", null)),
        React.createElement("div", { style:{marginTop:16,background:"linear-gradient(180deg,#FEF2F2,#FFFFFF)",border:"1px solid #FECACA",borderRadius:18,padding:20,textAlign:"center"} },
            React.createElement("div", { style:{fontSize:46} }, "✅"),
            React.createElement("div", { style:{fontSize:38,marginTop:4} }, "🚚🏍️"),
            React.createElement("div", { style:{fontSize:19,fontWeight:900,color:C.text,marginTop:12} }, "Your request has been posted!"),
            React.createElement("div", { style:{fontSize:12,color:C.muted,marginTop:6,lineHeight:1.5} }, "We found the nearest verified workshop. You can now chat and negotiate the price securely.")),
        roadLastChat && React.createElement("div", { style:Object.assign({}, S.card, { margin:"12px 0" }) },
            [["Request ID",roadLastChat.id],["Workshop",roadLastChat.workshopName],["Distance",roadLastChat.distanceKm+" km"],["ETA",roadLastChat.etaMin+" min"],["Status","Searching Provider"],["Starting Offer",fmt(roadLastChat.amount)],["Photos",String(roadLastChat.photos||0)+" attached"]].map(([l,v])=>React.createElement("div", { key:l, style:S.row }, React.createElement("span", { style:{color:C.muted} }, l), React.createElement("b", null, v)))),
        React.createElement("div", { style:{background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:14,padding:14,marginBottom:14} },
            React.createElement("div", { style:{fontSize:13,fontWeight:900,color:C.red,marginBottom:8} }, "What's next?"),
            ["Workshop receives your live-location card", "You can chat and negotiate the price", "Final price locks only after both parties accept"].map(x=>React.createElement("div", { key:x, style:{fontSize:12,color:C.text,margin:"6px 0"} }, "✅ "+x))),
        React.createElement("button", { style:Object.assign({}, S.btnR, { width:"100%",padding:13 }), onClick:()=>{ if(roadLastChat){ setSelChatBk({id:roadLastChat.chatId, worker:roadLastChat.workshopName, chatRole:"customer"}); setScreen("chat"); } } }, "Open Secure Chat"),
        React.createElement("button", { style:Object.assign({}, S.btnS, { width:"100%",padding:13,marginTop:10 }), onClick:()=>{ setHomeTab("instant"); setScreen("home"); } }, "Go to Instant Services")
    );
    const renderHome = () => {
        var _a;
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: { background: "linear-gradient(150deg," + (homeTab === "rentals" ? C.ad + ",#1976D2,#1565C0" : React.createElement("div", { style: { padding: "0 14px 14px" } },
                React.createElement("div", { style: { fontSize: 14, fontWeight: 900, color: C.text, marginBottom: 10 } }, "⭐ What Customers Say"),
                [["Rajesh M.", "Thamel", "Plumbing fixed in 30 mins — very professional!", 5, "Bikash KC"], ["Sunita T.", "Baneshwor", "Deep cleaning done perfectly. Will book again!", 5, "Sita Sharma"], ["Bikram R.", "Patan", "AC repaired same day. Highly recommend.", 5, "Ram Tamang"]].map(([nm,area,txt,stars,wkr],i) => React.createElement("div", { key: i, style: { background: C.white, border: "1px solid " + C.border, borderRadius: 16, padding: 14, marginBottom: 10, boxShadow: "0 2px 8px rgba(0,0,0,.06)" } }, React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 8 } }, React.createElement("div", { style: { width: 36, height: 36, borderRadius: 18, background: C.red, display: "flex", alignItems: "center", justifyContent: "center", color: C.white, fontWeight: 900, fontSize: 14 } }, nm.charAt(0)), React.createElement("div", null, React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: C.text } }, nm), React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "📍 " + area + " · Worker: " + wkr))), React.createElement("div", { style: { fontSize: 12, color: C.text, fontStyle: "italic", lineHeight: 1.6, marginBottom: 6 } }, '"' + txt + '"'), React.createElement("div", { style: { color: C.gold, fontSize: 13 } }, "⭐".repeat(stars))))),
            homeTab === "instant" ? "#7F1D1D,#B91C1C,#DC2626" : C.red + "," + C.redL + "," + C.orange) + ")", padding: "18px 16px 22px" } },
                React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.7)", marginBottom: 5 } }, "📍 Kathmandu Valley · " + (((_a = user === null || user === void 0 ? void 0 : user.name) === null || _a === void 0 ? void 0 : _a.split(" ")[0]) || "")),
                points > 0 && React.createElement("div", { style: { background: "rgba(255,255,255,.15)", borderRadius: 10, padding: "4px 12px", marginBottom: 8, display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }, onClick: () => setScreen("loyalty") },
                    React.createElement("span", null, lv.icon),
                    React.createElement("span", { style: { fontSize: 11, color: C.white, fontWeight: 700 } }, points + " pts · " + lv.name)),
                React.createElement("div", { style: { fontSize: 19, fontWeight: 800, color: C.white, lineHeight: 1.3, marginBottom: 12 } }, homeTab === "rentals" ? "Find your perfect space" : homeTab === "instant" ? "Instant help, available now" : "Find trusted home workers"),
                React.createElement("div", { style: { display: "flex", background: "rgba(255,255,255,.18)", borderRadius: 13, padding: 3, marginBottom: 12 } }, [["services", "Services"], ["instant", "Instant Services"], ["rentals", "Rent a Space"]].map(([id, l]) => (React.createElement("button", { key: id, style: { flex: 1, background: homeTab === id ? "rgba(255,255,255,.95)" : "transparent", color: homeTab === id ? (id === "rentals" ? C.ad : C.red) : C.white, border: "none", padding: "8px 0", borderRadius: 10, fontWeight: 800, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }, onClick: () => { setHomeTab(id); setFGroup("all"); if(id==="rentals"){ setRaFilter("all"); } } }, l)))),
                React.createElement("div", { style: { background: C.white, borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8 } },
                    React.createElement("span", null, "\uD83D\uDD0D"),
                    React.createElement("input", { style: { flex: 1, border: "none", outline: "none", fontSize: 13, fontFamily: "inherit", color: C.text, background: "transparent" }, placeholder: homeTab === "rentals" ? "Search rooms, villas..." : homeTab === "instant" ? "Search roadside, pharmacy, tanker, gas or maid..." : "Search services or providers...", value: homeTab === "rentals" ? rQuery : query, onChange: e => homeTab === "rentals" ? setRQuery(e.target.value) : setQuery(e.target.value) }),
                    (homeTab === "rentals" ? rQuery : query) && React.createElement("span", { style: { cursor: "pointer", color: C.muted, fontSize: 12 }, onClick: () => homeTab === "rentals" ? setRQuery("") : setQuery("") }, "\u2715"))),
            homeTab !== "rentals" && React.createElement("div", { style: { margin: "-10px 14px 12px", background: C.white, borderRadius: 18, padding: 14, boxShadow: "0 6px 18px rgba(0,0,0,.09)", border: "1px solid " + C.border } },
                homeTab === "instant"
                    ? React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
                        React.createElement("button", { style: { border: "none", background: C.red, color: C.white, borderRadius: 13, padding: "11px 8px", fontWeight: 900, fontFamily: "inherit", cursor: "pointer" }, onClick: () => setQuery("ambulance") }, "🚑 Emergency"),
                        React.createElement("button", { style: { border: "1px solid " + C.border, background: C.white, color: C.red, borderRadius: 13, padding: "11px 8px", fontWeight: 900, fontFamily: "inherit", cursor: "pointer" }, onClick: () => setQuery("automobile") }, "🚗 Automobile"))
                    : React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
                        React.createElement("button", { style: { border: "none", background: C.red, color: C.white, borderRadius: 13, padding: "11px 8px", fontWeight: 900, fontFamily: "inherit", cursor: "pointer" }, onClick: () => { setHomeTab("services"); setScreen("browse"); } }, "🔍 Find Worker"),
                        React.createElement("button", { style: { border: "1px solid " + C.border, background: C.white, color: C.red, borderRadius: 13, padding: "11px 8px", fontWeight: 900, fontFamily: "inherit", cursor: "pointer" }, onClick: () => { setDashTab("requirements"); setScreen("dashboard"); } }, "📢 Post Requirement"))),
            homeTab === "services" && (React.createElement(React.Fragment, null,
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, padding: "4px 16px 8px" } }, filteredP.length + " providers"),
                filteredP.length === 0
                    ? React.createElement("div", { style: { textAlign: "center", padding: "40px 20px", color: C.muted } },
                        React.createElement("div", { style: { fontSize: 44, marginBottom: 10 } }, "\uD83D\uDD0D"),
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 700, marginBottom: 8 } }, "No providers found"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { padding: "10px 20px", borderRadius: 10 }), onClick: () => { setQuery(""); setFGroup("all"); setFArea("all"); setFMax(20000); setFRat(0); } }, "Show All"))
                    : filteredP.map(p => {
                        const svc = SERVICES.find(s => s.id === p.service);
                        const area = AREAS.find(a => a.id === p.area);
                        const isSaved = !!saved.find(s => s.id === p.id);
                        const live = GSV4.getLiveForProvider(p);
                        const liveStatus = live ? (live.busy ? 'Busy' : (live.online ? 'Online' : 'Away')) : (p.avail ? 'Available' : 'Busy');
                        const liveDist = GSV4.dist(p.area, (settingsEdit && settingsEdit.address) || 'kathmandu');
                        return (React.createElement("div", { key: p.id, style: S.card },
                            getProviderSub(p.id).plan === "premium" && React.createElement("div", { style: { background: "linear-gradient(90deg,#F4A636,#FFC107)", borderRadius: "14px 14px 0 0", margin: "-16px -16px 10px", padding: "3px 14px", fontSize: 10, fontWeight: 800, color: C.white } }, "⭐ FEATURED \u2014 PREMIUM PROVIDER"),
                            React.createElement("div", { style: { display: "flex", gap: 12 } },
                                React.createElement("div", { style: { width: 50, height: 50, background: C.surface, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 } }, p.img),
                                React.createElement("div", { style: { flex: 1 } },
                                    React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: C.text } }, p.name),
                                    React.createElement("div", { style: { fontSize: 10, color: C.muted } }, p.ne + " · " + (svc === null || svc === void 0 ? void 0 : svc.label)),
                                    React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "📍 " + (area === null || area === void 0 ? void 0 : area.name) + " · approx " + liveDist + " km · " + p.exp + " yrs"),
                                    React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 4, marginTop: 5 } },
                                        React.createElement("span", { style: { fontSize: 11, fontWeight: 700, color: C.gold } }, "⭐ " + p.rating),
                                        React.createElement("span", { style: { fontSize: 11, color: C.muted } }, "(" + p.reviews + ") · " + p.jobs + " jobs"),
                                        S.chip(liveStatus === 'Online' || liveStatus === 'Available' ? C.gbg : '#FFF3E0', liveStatus === 'Online' || liveStatus === 'Available' ? C.green : C.orange, liveStatus),
                                        React.createElement(BC, { badge: p.badge })),
                                    React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: C.red, marginTop: 4 } }, "from " + fmt(p.price) + "/" + (svc === null || svc === void 0 ? void 0 : svc.pt))),
                                React.createElement("button", { style: { background: "none", border: "none", fontSize: 18, cursor: "pointer", alignSelf: "flex-start" }, onClick: () => toggleSave(p) }, isSaved ? "❤️" : "🤍")),
                            React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 10 } },
                                React.createElement("button", { style: S.btnS, onClick: () => { setSelP(p); setScreen("profile"); } }, "View Profile"),
                                React.createElement("button", { style: S.btnR, onClick: () => { setSelP(p); setBkStep(1); setScreen("booking"); } }, "Book Now"))));
                    }))),
homeTab === "instant" && (React.createElement(React.Fragment, null,
                React.createElement("div", { style: { margin: "0 14px 12px", background: "linear-gradient(135deg,#7F1D1D,#DC2626)", borderRadius: 18, padding: 16, color: C.white, boxShadow: "0 8px 22px rgba(220,38,38,.22)" } },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 } },
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 18, fontWeight: 900 } }, "⚡ Instant Services"),
                            React.createElement("div", { style: { fontSize: 11, opacity: .85, marginTop: 4 } }, "Roadside, pharmacy, water tanker, gas delivery and maid booking")),
                        React.createElement("div", { style: { background: "rgba(255,255,255,.18)", border: "1px solid rgba(255,255,255,.25)", borderRadius: 999, padding: "6px 10px", fontSize: 10, fontWeight: 900, whiteSpace: "nowrap" } }, "24/7 MOCK"))),
                React.createElement("div", { style: { margin: "0 14px 12px", background: C.white, border: "1px solid #FCA5A5", borderRadius: 18, padding: 14, boxShadow: "0 6px 18px rgba(0,0,0,.07)" } },
                    React.createElement("div", { style: { display:"flex", gap:12, alignItems:"flex-start" } },
                        React.createElement("div", { style:{width:46,height:46,borderRadius:14,background:"#FEF2F2",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0} }, "🆘"),
                        React.createElement("div", { style:{flex:1} },
                            React.createElement("div", { style:{fontSize:16,fontWeight:900,color:C.text} }, "Roadside Assistance for stranded vehicles"),
                            React.createElement("div", { style:{fontSize:11,color:C.muted,lineHeight:1.5,marginTop:4} }, "For vehicles stopped on the road, highway, or jungle area. Customer shares mock live location, GharSewa connects the nearest verified workshop, and the chat opens privately."),
                            React.createElement("div", { style:{display:"flex",gap:6,flexWrap:"wrap",marginTop:8} },
                                S.chip("#DCFCE7", "#166534", "Verified workshops only"),
                                S.chip("#DBEAFE", "#1D4ED8", "Live location mock"),
                                S.chip("#FEE2E2", "#991B1B", "10% commission audit"))),
                        React.createElement("button", { style:{border:"none",background:"#DC2626",color:C.white,borderRadius:12,padding:"10px 12px",fontWeight:900,cursor:"pointer",fontFamily:"inherit"}, onClick:()=>startRoadsideAssistance(1500) }, "Start"))),
                INSTANT_SERVICES.map(group => React.createElement("div", { key: group.group, style: { marginBottom: 12 } },
                    React.createElement("div", { style: { padding: "4px 16px 8px", fontSize: 13, fontWeight: 900, color: C.text } }, group.icon + " " + group.group),
                    group.items.filter(([ic, name, desc]) => !query.trim() || (name + " " + desc + " " + group.group).toLowerCase().includes(query.toLowerCase())).map(([ic, name, desc, eta, price, key]) => React.createElement("div", { key: name, style: Object.assign({}, S.card, { borderLeft: "4px solid #DC2626" }) },
                        React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center" } },
                            React.createElement("div", { style: { width: 48, height: 48, borderRadius: 15, background: "#FEF2F2", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 25, flexShrink: 0 } }, ic),
                            React.createElement("div", { style: { flex: 1 } },
                                React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: C.text } }, name),
                                React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 3 } }, desc),
                                React.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", marginTop: 7 } },
                                    S.chip("#DCFCE7", "#166534", "Available now"),
                                    S.chip("#FEF3C7", "#92400E", "ETA " + eta),
                                    S.chip("#FEE2E2", "#991B1B", "from " + fmt(price)))),
                            React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 6 } },
                                React.createElement("button", { style: { border: "none", background: C.red, color: C.white, borderRadius: 10, padding: "8px 10px", fontWeight: 900, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }, onClick: () => requestInstantService(name, price, key) }, "Start"),
                                React.createElement("button", { style: { border: "1px solid " + C.border, background: C.white, color: C.red, borderRadius: 10, padding: "8px 10px", fontWeight: 900, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }, onClick: () => push("📞", "Mock Call", "Calling " + name + " support...") }, "Call Now"))))))),
                React.createElement("div", { style:{marginBottom:12} },
                    React.createElement("div", { style:{padding:"4px 16px 8px",fontSize:13,fontWeight:900,color:C.text} }, "⏳ Coming Soon"),
                    INSTANT_COMING_SOON.filter(([ic,name]) => !query.trim() || name.toLowerCase().includes(query.toLowerCase())).map(([ic,name]) => React.createElement("div", { key:name, style:Object.assign({}, S.card, { opacity:.65, borderLeft:"4px solid #CBD5E1" }) },
                        React.createElement("div", { style:{display:"flex",gap:12,alignItems:"center"} },
                            React.createElement("div", { style:{width:48,height:48,borderRadius:15,background:"#F1F5F9",display:"flex",alignItems:"center",justifyContent:"center",fontSize:25,flexShrink:0} }, ic),
                            React.createElement("div", { style:{flex:1} },
                                React.createElement("div", { style:{fontSize:15,fontWeight:900,color:C.text} }, name),
                                React.createElement("div", { style:{fontSize:11,color:C.muted,marginTop:3} }, "This instant service is planned for a later mock update."),
                                React.createElement("div", { style:{display:"flex",gap:6,marginTop:7} }, S.chip("#F1F5F9", "#475569", "Coming soon"))),
                            React.createElement("button", { disabled:true, style:{border:"1px solid "+C.border,background:"#F8FAFC",color:C.muted,borderRadius:10,padding:"8px 10px",fontWeight:900,fontSize:11,fontFamily:"inherit"} }, "Soon"))))),
                INSTANT_SERVICES.every(group => group.items.filter(([ic, name, desc]) => !query.trim() || (name + " " + desc + " " + group.group).toLowerCase().includes(query.toLowerCase())).length === 0) && INSTANT_COMING_SOON.filter(([ic,name]) => !query.trim() || name.toLowerCase().includes(query.toLowerCase())).length === 0 &&
                    React.createElement("div", { style: { textAlign: "center", padding: "40px 20px", color: C.muted } },
                        React.createElement("div", { style: { fontSize: 44, marginBottom: 10 } }, "🔍"),
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 700, marginBottom: 8 } }, "No instant services found"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { padding: "10px 20px", borderRadius: 10 }), onClick: () => setQuery("") }, "Show All")))),
                        homeTab === "rentals" && (React.createElement(React.Fragment, null,
                // ── Header ───────────────────────────────────────────
                React.createElement("div", { style: { background: "linear-gradient(135deg,#1565C0,#1976D2)", padding: "16px 16px 14px" } },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" } },
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 20, fontWeight: 900, color: C.white } }, "🏠 Rent a Space"),
                            React.createElement("div", { style: { fontSize: 11, color: "rgba(255,255,255,.8)", marginTop: 3 } },
                                "Browse rooms, flats & villas in Kathmandu Valley"),
                            React.createElement("div", { style: { fontSize: 10, color: "rgba(255,255,255,.7)", marginTop: 6, background: "rgba(255,255,255,.15)", borderRadius: 8, padding: "4px 10px", display: "inline-block" } },
                                "⚡ GharSewa commission: NPR 1,500 on successful deal")),
                        React.createElement("button", { style: { background: C.white, border: "none", color: "#1565C0", borderRadius: 12, padding: "9px 14px", fontWeight: 900, fontSize: 12, cursor: "pointer" },
                            onClick: () => { setShowPostListing(true); setPostStep(1); setPostForm({ type:"", title:"", desc:"", addr:"", price:"", area:"thamel", photos:[], contactPhone: user ? user.phone : "", contactName: user ? user.name : "", amenities:[], floor:"", size:"", furnishing:"", facing:"", parking:"", rooms:"", bathrooms:"", nearbyLandmarks:"" }); } }, "+ Post Listing")),
                    React.createElement("div", { style: { display: "flex", gap: 6, marginTop: 12, overflowX: "auto", scrollbarWidth: "none" } },
                        React.createElement("button", { key: "all", style: { flexShrink: 0, background: rentalTypeFilter === "all" ? C.white : "rgba(255,255,255,.2)", color: rentalTypeFilter === "all" ? "#1565C0" : C.white, border: "none", borderRadius: 20, padding: "6px 14px", fontWeight: 800, fontSize: 11, cursor: "pointer" }, onClick: () => setRentalTypeFilter("all") }, "All"),
                        RENTAL_TYPES.map(t => React.createElement("button", { key: t.id, style: { flexShrink: 0, background: rentalTypeFilter === t.id ? C.white : "rgba(255,255,255,.2)", color: rentalTypeFilter === t.id ? "#1565C0" : C.white, border: "none", borderRadius: 20, padding: "6px 14px", fontWeight: 800, fontSize: 11, cursor: "pointer" }, onClick: () => setRentalTypeFilter(t.id) }, t.icon + " " + t.label)))),

                // ── Post Listing Modal ────────────────────────────────
                showPostListing && React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,.5)", zIndex: 600, display: "flex", alignItems: "center", justifyContent: "center" } },
                    React.createElement("div", { style: { background: "#fff", width: "100%", maxWidth: 430, height: "100%", maxHeight: "100vh", display: "flex", flexDirection: "column", position: "relative" } },
                    React.createElement("div", { style: { background: "#1565C0", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 } },
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: "#fff" } }, "Post Your Listing"),
                            React.createElement("div", { style: { fontSize: 11, color: "rgba(255,255,255,.8)", marginTop: 2 } }, "Step " + postStep + " of 3 — " + (postStep===1?"Property Type":postStep===2?"Photos & Details":"Review & Publish"))),
                        React.createElement("button", { style: { border: "none", background: "rgba(255,255,255,.2)", color: "#fff", borderRadius: 10, padding: "8px 14px", cursor: "pointer", fontSize: 14, fontWeight: 800 }, onClick: () => setShowPostListing(false) }, "✕")),
                    React.createElement("div", { style: { display: "flex", gap: 4, padding: "0 16px", background: "#1565C0", flexShrink: 0 } },
                        [1,2,3].map(n => React.createElement("div", { key: n, style: { flex: 1, height: 4, borderRadius: 2, background: n <= postStep ? "#fff" : "rgba(255,255,255,.3)", marginBottom: 10 } }))),
                    React.createElement("div", { style: { flex: 1, overflowY: "auto", padding: "16px 16px 0", WebkitOverflowScrolling: "touch" } },
                        postStep === 1 && React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 800, color: C.muted, marginBottom: 10 } }, "CHOOSE PROPERTY TYPE"),
                            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 } },
                                RENTAL_TYPES.map(t => React.createElement("div", { key: t.id, style: { border: "2px solid " + (postForm.type === t.id ? "#1565C0" : C.border), borderRadius: 14, padding: "14px 10px", textAlign: "center", cursor: "pointer", background: postForm.type === t.id ? "#E3F2FD" : "#fff" }, onClick: () => setPostForm(f => Object.assign({}, f, { type: t.id, title: t.label + " for Rent" })) },
                                    React.createElement("div", { style: { fontSize: 28, marginBottom: 6 } }, t.icon),
                                    React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: postForm.type === t.id ? "#1565C0" : C.text } }, t.label),
                                    React.createElement("div", { style: { fontSize: 9, color: C.muted, marginTop: 2 } }, t.desc)))),
                            postForm.type && React.createElement("div", null,
                                [["Listing Title","title","text","e.g. Bright 1BHK near Thamel"],["Full Address","addr","text","Ward no., street, area"],["Contact Name","contactName","text","Your name"],["Contact Phone","contactPhone","tel","98XXXXXXXX"]].map(([label,key,type,ph]) =>
                                    React.createElement("div", { key, style: { marginBottom: 10 } },
                                        React.createElement("div", { style: { fontSize: 11, fontWeight: 800, color: C.muted, marginBottom: 4 } }, label),
                                        React.createElement("input", { style: { width: "100%", border: "1px solid " + C.border, borderRadius: 10, padding: "10px 12px", fontSize: 13, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }, type, placeholder: ph, value: postForm[key] || "", onChange: e => setPostForm(f => Object.assign({}, f, { [key]: e.target.value })) }))),
                                React.createElement("div", { style: { marginBottom: 10 } },
                                    React.createElement("div", { style: { fontSize: 11, fontWeight: 800, color: C.muted, marginBottom: 4 } }, "Area"),
                                    React.createElement("select", { style: { width: "100%", border: "1px solid " + C.border, borderRadius: 10, padding: "10px 12px", fontSize: 13, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }, value: postForm.area, onChange: e => setPostForm(f => Object.assign({}, f, { area: e.target.value })) },
                                        AREAS.map(a => React.createElement("option", { key: a.id, value: a.id }, a.name)))),
                                React.createElement("button", { style: { width: "100%", background: postForm.type && postForm.title && postForm.addr && postForm.contactPhone ? "#1565C0" : C.border, border: "none", color: "#fff", borderRadius: 12, padding: "13px 0", fontWeight: 900, fontSize: 14, cursor: "pointer" }, onClick: () => { if (postForm.type && postForm.title && postForm.addr && postForm.contactPhone) setPostStep(2); } }, "Next ->"))),
                        postStep === 2 && React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 800, color: C.muted, marginBottom: 12 } }, "PHOTOS & DETAILS"),
                            React.createElement("div", { style: { marginBottom: 14 } },
                                React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text, marginBottom: 6 } }, "Room Photos (up to 8)"),
                                React.createElement("div", { style: { fontSize: 10, color: C.muted, marginBottom: 8 } }, "Add clear photos: bedroom, kitchen, bathroom, living area."),
                                postForm.photos && postForm.photos.length > 0 && React.createElement("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 } },
                                    postForm.photos.map((url, i) => React.createElement("div", { key: i, style: { position: "relative" } },
                                        React.createElement("img", { src: url, style: { width: 80, height: 80, objectFit: "cover", borderRadius: 10, border: "2px solid " + C.border } }),
                                        React.createElement("div", { style: { position: "absolute", bottom: 2, left: 2, background: "rgba(0,0,0,.6)", color: "#fff", fontSize: 8, fontWeight: 800, padding: "1px 4px", borderRadius: 4 } }, i+1),
                                        React.createElement("button", { style: { position: "absolute", top: -6, right: -6, background: C.red, color: "#fff", border: "none", borderRadius: "50%", width: 18, height: 18, fontSize: 10, cursor: "pointer" }, onClick: () => setPostForm(f => Object.assign({}, f, { photos: f.photos.filter((_,j)=>j!==i) })) }, "x")))),
                                React.createElement("label", { style: { display: "flex", alignItems: "center", gap: 8, border: "1px dashed #1565C0", borderRadius: 12, padding: "12px 16px", cursor: (postForm.photos||[]).length >= 8 ? "not-allowed" : "pointer", fontSize: 12, color: "#1565C0", fontWeight: 800, background: "#E3F2FD", opacity: (postForm.photos||[]).length >= 8 ? 0.5 : 1 } },
                                    "Add Photos (" + (postForm.photos||[]).length + "/8)",
                                    React.createElement("input", { type: "file", accept: "image/*", multiple: true, style: { display: "none" }, disabled: (postForm.photos||[]).length >= 8,
                                        onChange: e => { Array.from(e.target.files||[]).slice(0, 8-(postForm.photos||[]).length).forEach(file => { const r = new FileReader(); r.onload = ev => setPostForm(f => Object.assign({}, f, { photos: [...(f.photos||[]), ev.target.result].slice(0,8) })); r.readAsDataURL(file); }); e.target.value = ""; } }))),
                            React.createElement("div", { style: { marginBottom: 12 } },
                                React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text, marginBottom: 6 } }, "Monthly Rent (NPR)"),
                                React.createElement("input", { style: { width: "100%", border: "2px solid #1565C0", borderRadius: 12, padding: "12px 14px", fontSize: 16, fontFamily: "inherit", outline: "none", fontWeight: 900, color: "#1565C0", boxSizing: "border-box" }, type: "number", placeholder: "e.g. 25000", value: postForm.price || "", onChange: e => setPostForm(f => Object.assign({}, f, { price: e.target.value })) })),
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text, marginBottom: 8 } }, "Room Details"),
                            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 } },
                                [["Floor","floor","e.g. 2nd"],["Size (sqft)","size","e.g. 600"],["Rooms","rooms","e.g. 2"],["Bathrooms","bathrooms","e.g. 1"]].map(([label,key,ph]) =>
                                    React.createElement("div", { key },
                                        React.createElement("div", { style: { fontSize: 10, fontWeight: 800, color: C.muted, marginBottom: 4 } }, label),
                                        React.createElement("input", { style: { width: "100%", border: "1px solid " + C.border, borderRadius: 10, padding: "9px 10px", fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }, placeholder: ph, value: postForm[key]||"", onChange: e => setPostForm(f => Object.assign({}, f, { [key]: e.target.value })) })))),
                            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 12 } },
                                [["Furnishing","furnishing",["Unfurnished","Semi-furnished","Fully furnished"]],["Facing","facing",["East","West","North","South"]],["Parking","parking",["None","Bike","Car","Both"]]].map(([label,key,options]) =>
                                    React.createElement("div", { key },
                                        React.createElement("div", { style: { fontSize: 10, fontWeight: 800, color: C.muted, marginBottom: 4 } }, label),
                                        React.createElement("select", { style: { width: "100%", border: "1px solid " + C.border, borderRadius: 10, padding: "8px 4px", fontSize: 10, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }, value: postForm[key]||"", onChange: e => setPostForm(f => Object.assign({}, f, { [key]: e.target.value })) },
                                            React.createElement("option", { value: "" }, label),
                                            options.map(o => React.createElement("option", { key: o, value: o }, o)))))),
                            React.createElement("div", { style: { marginBottom: 12 } },
                                React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text, marginBottom: 8 } }, "Amenities"),
                                React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 7 } },
                                    ["WiFi","Water 24/7","Hot Water","Electricity Backup","Lift","Parking","CCTV","Security Guard","Gym","Garden","Kitchen","Furnished","AC","Washing Machine"].map(am =>
                                        React.createElement("div", { key: am, style: { display: "flex", alignItems: "center", gap: 4, background: (postForm.amenities||[]).includes(am) ? "#E3F2FD" : C.surface, border: "1px solid " + ((postForm.amenities||[]).includes(am) ? "#1565C0" : C.border), borderRadius: 20, padding: "5px 10px", cursor: "pointer", fontSize: 11, fontWeight: (postForm.amenities||[]).includes(am) ? 800 : 500, color: (postForm.amenities||[]).includes(am) ? "#1565C0" : C.text }, onClick: () => setPostForm(f => { const cur=f.amenities||[]; return Object.assign({}, f, { amenities: cur.includes(am) ? cur.filter(x=>x!==am) : [...cur, am] }); }) },
                                            (postForm.amenities||[]).includes(am) ? "v " : "", am)))),
                            React.createElement("div", { style: { marginBottom: 12 } },
                                React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text, marginBottom: 6 } }, "Detailed Description"),
                                React.createElement("div", { style: { fontSize: 10, color: C.muted, marginBottom: 6 } }, "Describe view, sunlight, nearby places, transport, rules, available from when."),
                                React.createElement("textarea", { style: { width: "100%", border: "1px solid " + C.border, borderRadius: 12, padding: "12px 14px", fontSize: 13, fontFamily: "inherit", outline: "none", minHeight: 100, resize: "vertical", boxSizing: "border-box", lineHeight: 1.6 }, placeholder: "e.g. Bright 2nd floor flat facing east. 5 min walk to Thamel bus stop. Available from Shrawan.", value: postForm.desc||"", onChange: e => setPostForm(f => Object.assign({}, f, { desc: e.target.value })) })),
                            React.createElement("div", { style: { marginBottom: 16 } },
                                React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text, marginBottom: 6 } }, "Nearby Landmarks"),
                                React.createElement("input", { style: { width: "100%", border: "1px solid " + C.border, borderRadius: 10, padding: "10px 12px", fontSize: 12, fontFamily: "inherit", outline: "none", boxSizing: "border-box" }, placeholder: "e.g. 5 min walk to Thamel Chowk, near Civil Mall", value: postForm.nearbyLandmarks||"", onChange: e => setPostForm(f => Object.assign({}, f, { nearbyLandmarks: e.target.value })) })),
                            React.createElement("div", { style: { background: "#E8F5E9", border: "1px solid #C8E6C9", borderRadius: 12, padding: 12, marginBottom: 14 } },
                                React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: "#2D6A4F" } }, "Commission Info"),
                                React.createElement("div", { style: { fontSize: 11, color: "#2D6A4F", marginTop: 4, lineHeight: 1.6 } }, "GharSewa charges NPR 1,500 commission only when deal is confirmed. Listing is FREE.")),
                            React.createElement("div", { style: { display: "flex", gap: 8 } },
                                React.createElement("button", { style: { flex: 1, border: "1px solid " + C.border, background: "#fff", color: C.text, borderRadius: 12, padding: "13px 0", fontWeight: 800, fontSize: 14, cursor: "pointer" }, onClick: () => setPostStep(1) }, "Back"),
                                React.createElement("button", { style: { flex: 2, background: postForm.price && postForm.desc ? "#1565C0" : C.border, border: "none", color: "#fff", borderRadius: 12, padding: "13px 0", fontWeight: 900, fontSize: 14, cursor: "pointer" }, onClick: () => { if (postForm.price && postForm.desc) setPostStep(3); } }, "Next ->"))),
                        postStep === 3 && React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 800, color: C.muted, marginBottom: 10 } }, "REVIEW & PUBLISH"),
                            React.createElement("div", { style: { border: "1px solid " + C.border, borderRadius: 14, overflow: "hidden", marginBottom: 14 } },
                                postForm.photos && postForm.photos.length > 0
                                    ? React.createElement("img", { src: postForm.photos[0], style: { width: "100%", height: 160, objectFit: "cover" } })
                                    : React.createElement("div", { style: { height: 120, background: "#E3F2FD", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44 } }, (RENTAL_TYPES.find(t=>t.id===postForm.type)||{icon:"house"}).icon || "house"),
                                React.createElement("div", { style: { padding: "12px 14px" } },
                                    React.createElement("div", { style: { fontSize: 16, fontWeight: 900, color: C.text } }, postForm.title),
                                    React.createElement("div", { style: { fontSize: 12, color: C.muted, marginTop: 4 } }, postForm.addr),
                                    postForm.nearbyLandmarks && React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 2 } }, postForm.nearbyLandmarks),
                                    React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: "#1565C0", marginTop: 6 } }, "NPR " + Number(postForm.price||0).toLocaleString() + " / month"),
                                    React.createElement("div", { style: { display: "flex", gap: 5, flexWrap: "wrap", marginTop: 8 } },
                                        postForm.rooms && React.createElement("span", { style: { fontSize: 10, background: "#E8F5E9", color: "#2D6A4F", borderRadius: 8, padding: "2px 7px", fontWeight: 700 } }, postForm.rooms + " Room"),
                                        postForm.bathrooms && React.createElement("span", { style: { fontSize: 10, background: "#E8F5E9", color: "#2D6A4F", borderRadius: 8, padding: "2px 7px", fontWeight: 700 } }, postForm.bathrooms + " Bath"),
                                        postForm.size && React.createElement("span", { style: { fontSize: 10, background: "#E3F2FD", color: "#1565C0", borderRadius: 8, padding: "2px 7px", fontWeight: 700 } }, postForm.size + " sqft"),
                                        postForm.furnishing && React.createElement("span", { style: { fontSize: 10, background: "#F3E5F5", color: "#7B1FA2", borderRadius: 8, padding: "2px 7px", fontWeight: 700 } }, postForm.furnishing)),
                                    postForm.amenities && postForm.amenities.length > 0 && React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 4, marginTop: 6 } },
                                        postForm.amenities.slice(0,6).map(a => React.createElement("span", { key: a, style: { fontSize: 9, background: "#F0F4FF", color: "#1565C0", borderRadius: 8, padding: "2px 6px", fontWeight: 700 } }, a))),
                                    postForm.desc && React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 8, lineHeight: 1.5 } }, postForm.desc))),
                            postForm.photos && postForm.photos.length > 0 && React.createElement("div", { style: { marginBottom: 12 } },
                                React.createElement("div", { style: { fontSize: 11, fontWeight: 800, color: C.muted, marginBottom: 6 } }, postForm.photos.length + " photos attached"),
                                React.createElement("div", { style: { display: "flex", gap: 6, overflowX: "auto" } },
                                    postForm.photos.map((ph, i) => React.createElement("img", { key: i, src: ph, style: { width: 60, height: 60, objectFit: "cover", borderRadius: 8, flexShrink: 0 } })))),
                            React.createElement("div", { style: { background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: 12, padding: 12, marginBottom: 16 } },
                                React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: "#E65100" } }, "Commission: NPR 1,500"),
                                React.createElement("div", { style: { fontSize: 11, color: "#E65100", marginTop: 4, lineHeight: 1.6 } }, "Charged only when buyer confirms the deal. You will receive an SMS.")),
                            React.createElement("div", { style: { height: 24 } }))),
                    React.createElement("div", { style: { background: "#fff", borderTop: "1px solid " + C.border, padding: "12px 16px", flexShrink: 0, boxShadow: "0 -4px 20px rgba(0,0,0,.08)" } },
                        postStep === 1 && React.createElement("button", { style: { width: "100%", background: postForm.type && postForm.title && postForm.addr && postForm.contactPhone ? "#1565C0" : "#9CA3AF", border: "none", color: "#fff", borderRadius: 14, padding: "15px 0", fontWeight: 900, fontSize: 15, cursor: postForm.type && postForm.title && postForm.addr && postForm.contactPhone ? "pointer" : "not-allowed" },
                            onClick: () => { if (postForm.type && postForm.title && postForm.addr && postForm.contactPhone) setPostStep(2); } },
                            postForm.type && postForm.title && postForm.addr && postForm.contactPhone ? "Next: Add Photos & Details →" : "Fill in all fields above to continue"),
                        postStep === 2 && React.createElement("div", { style: { display: "flex", gap: 10 } },
                            React.createElement("button", { style: { flex: 1, border: "2px solid #1565C0", background: "#fff", color: "#1565C0", borderRadius: 14, padding: "14px 0", fontWeight: 900, fontSize: 14, cursor: "pointer" }, onClick: () => setPostStep(1) }, "← Back"),
                            React.createElement("button", { style: { flex: 2, background: postForm.price && postForm.desc ? "#1565C0" : "#9CA3AF", border: "none", color: "#fff", borderRadius: 14, padding: "14px 0", fontWeight: 900, fontSize: 15, cursor: postForm.price && postForm.desc ? "pointer" : "not-allowed" },
                                onClick: () => { if (postForm.price && postForm.desc) setPostStep(3); } },
                                postForm.price && postForm.desc ? "Next: Review →" : "Add price & description")),
                        postStep === 3 && React.createElement("div", { style: { display: "flex", gap: 10 } },
                            React.createElement("button", { style: { flex: 1, border: "2px solid #1565C0", background: "#fff", color: "#1565C0", borderRadius: 14, padding: "14px 0", fontWeight: 900, fontSize: 14, cursor: "pointer" }, onClick: () => setPostStep(2) }, "← Back"),
                            React.createElement("button", { style: { flex: 2, background: "#1565C0", border: "none", color: "#fff", borderRadius: 14, padding: "14px 0", fontWeight: 900, fontSize: 15, cursor: "pointer" },
                                onClick: () => { const listing = Object.assign({}, postForm, { id: "LS-"+Date.now(), postedBy: user ? user.name : "Anonymous", postedByPhone: user ? user.phone : postForm.contactPhone, postedAt: new Date().toISOString(), status: "active", inquiries: 0, commissionPaid: false }); const next = [listing, ...rentalListings]; setRentalListings(next); writeLS("g8_rental_listings", next); setShowPostListing(false); setPostStep(1); push("Home", "Listing Published!", "Your " + postForm.title + " is now live."); } },
                                "✅ Publish Listing"))))),

                // ── Listings Grid ─────────────────────────────────────
                React.createElement("div", { style: { padding: "10px 16px 0" } },
                    rentalListings.filter(l => !isUserHiddenRecord(l) && !l.hiddenFromFeed && !["matched","assigned","completed"].includes(String(l.status||"")) && (rentalTypeFilter === "all" || l.type === rentalTypeFilter)).length === 0
                        ? React.createElement("div", { style: { textAlign: "center", padding: "50px 0", color: C.muted } },
                            React.createElement("div", { style: { fontSize: 56, marginBottom: 12 } }, "🏘️"),
                            React.createElement("div", { style: { fontSize: 16, fontWeight: 700, marginBottom: 6 } }, "No listings yet"),
                            React.createElement("div", { style: { fontSize: 12 } }, "Be the first to post a " + (rentalTypeFilter === "all" ? "property" : RENTAL_TYPES.find(t=>t.id===rentalTypeFilter)?.label||"property") + " for rent"),
                            React.createElement("button", { style: { marginTop: 14, background: "#1565C0", border: "none", color: C.white, borderRadius: 12, padding: "11px 20px", fontWeight: 900, fontSize: 13, cursor: "pointer" }, onClick: () => { setShowPostListing(true); setPostStep(1); setPostForm({ type:"", title:"", desc:"", addr:"", price:"", area:"thamel", photos:[], contactPhone: user?user.phone:"", contactName: user?user.name:"", amenities:[] }); } }, "+ Post a Listing"))
                        : rentalListings.filter(l => !isUserHiddenRecord(l) && !l.hiddenFromFeed && !["matched","assigned","completed"].includes(String(l.status||"")) && (rentalTypeFilter === "all" || l.type === rentalTypeFilter)).map(listing => {
                            const rtype = RENTAL_TYPES.find(t => t.id === listing.type) || RENTAL_TYPES[0];
                            const allMedia = (listing.photos||[]).map(u=>({type:"photo",url:u}));
                            const isExpanded = expandedListing === listing.id;
                            const activePhoto = activePhotoMap[listing.id] || 0;
                            const setActivePhoto = fn => setActivePhotoMap(m => Object.assign({}, m, { [listing.id]: typeof fn === "function" ? fn(m[listing.id]||0) : fn }));
                            return React.createElement("div", { key: listing.id, style: { background: C.white, border: "1px solid " + C.border, borderRadius: 18, marginBottom: 16, overflow: "hidden", boxShadow: "0 3px 14px rgba(0,0,0,.08)" } },

                                // ── Media section ──────────────────────────────
                                allMedia.length > 0
                                    ? React.createElement("div", { style: { position: "relative" } },
                                        React.createElement("img", { src: allMedia[activePhoto] ? allMedia[activePhoto].url : "", style: { width: "100%", height: 220, objectFit: "cover", cursor: "zoom-in" }, onClick: () => setViewingMedia({ listing, index: activePhoto, allMedia }) }),
                                        // Media counter badge
                                        React.createElement("div", { style: { position: "absolute", top: 10, right: 10, background: "rgba(0,0,0,.6)", color: C.white, fontSize: 10, fontWeight: 800, padding: "3px 10px", borderRadius: 12 } }, (activePhoto+1) + "/" + allMedia.length),
                                        // Prev / Next arrows
                                        allMedia.length > 1 && React.createElement("button", { style: { position: "absolute", top: "50%", left: 8, transform: "translateY(-50%)", background: "rgba(0,0,0,.5)", border: "none", color: C.white, borderRadius: "50%", width: 32, height: 32, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }, onClick: () => setActivePhoto(p => (p-1+allMedia.length)%allMedia.length) }, "‹"),
                                        allMedia.length > 1 && React.createElement("button", { style: { position: "absolute", top: "50%", right: 8, transform: "translateY(-50%)", background: "rgba(0,0,0,.5)", border: "none", color: C.white, borderRadius: "50%", width: 32, height: 32, fontSize: 16, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }, onClick: () => setActivePhoto(p => (p+1)%allMedia.length) }, "›"),
                                        // Thumbnail strip
                                        allMedia.length > 1 && React.createElement("div", { style: { display: "flex", gap: 4, padding: "6px 8px", background: "rgba(0,0,0,.7)", overflowX: "auto", scrollbarWidth: "none" } },
                                            allMedia.map((m, i) => React.createElement("div", { key: i, style: { flexShrink: 0, width: 48, height: 36, borderRadius: 6, overflow: "hidden", border: "2px solid " + (activePhoto===i?"#fff":"transparent"), cursor: "pointer", position: "relative" }, onClick: () => setActivePhoto(i) },
                                                React.createElement("img", { src: m.url, style: { width: "100%", height: "100%", objectFit: "cover" } })))))
                                    : React.createElement("div", { style: { height: 140, background: "linear-gradient(135deg,#E3F2FD,#BBDEFB)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56 } }, rtype.icon),

                                // ── Card body ──────────────────────────────────
                                React.createElement("div", { style: { padding: "14px 14px 0" } },
                                    // Title + price row
                                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, marginBottom: 8 } },
                                        React.createElement("div", { style: { flex: 1 } },
                                            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 6, marginBottom: 4 } },
                                                React.createElement("span", { style: { fontSize: 9, background: "#E3F2FD", color: "#1565C0", borderRadius: 8, padding: "2px 8px", fontWeight: 800 } }, rtype.icon + " " + rtype.label),
                                                listing.furnishing && React.createElement("span", { style: { fontSize: 9, background: "#F3E5F5", color: "#7B1FA2", borderRadius: 8, padding: "2px 8px", fontWeight: 800 } }, listing.furnishing)),
                                            React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: C.text } }, listing.title),
                                            React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 3 } }, "📍 " + listing.addr),
                                            listing.nearbyLandmarks && React.createElement("div", { style: { fontSize: 10, color: C.muted, marginTop: 2 } }, "🏪 " + listing.nearbyLandmarks)),
                                        React.createElement("div", { style: { textAlign: "right", flexShrink: 0 } },
                                            React.createElement("div", { style: { fontSize: 18, fontWeight: 900, color: "#1565C0" } }, "NPR " + Number(listing.price||0).toLocaleString()),
                                            React.createElement("div", { style: { fontSize: 9, color: C.muted, fontWeight: 700 } }, "per month"))),

                                    // Quick stats chips
                                    (listing.rooms || listing.bathrooms || listing.size || listing.floor || listing.parking) && React.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 } },
                                        listing.rooms     && React.createElement("span", { style: { fontSize: 10, background: "#E8F5E9", color: "#2D6A4F", borderRadius: 8, padding: "3px 8px", fontWeight: 700 } }, "🛏 " + listing.rooms + " Room" + (listing.rooms>1?"s":"")),
                                        listing.bathrooms && React.createElement("span", { style: { fontSize: 10, background: "#E8F5E9", color: "#2D6A4F", borderRadius: 8, padding: "3px 8px", fontWeight: 700 } }, "🚿 " + listing.bathrooms + " Bath"),
                                        listing.size      && React.createElement("span", { style: { fontSize: 10, background: "#E3F2FD", color: "#1565C0", borderRadius: 8, padding: "3px 8px", fontWeight: 700 } }, "📐 " + listing.size + " sq ft"),
                                        listing.floor     && React.createElement("span", { style: { fontSize: 10, background: "#F3E5F5", color: "#7B1FA2", borderRadius: 8, padding: "3px 8px", fontWeight: 700 } }, "🏗 " + listing.floor),
                                        listing.parking   && listing.parking!=="None" && React.createElement("span", { style: { fontSize: 10, background: "#FFF3E0", color: "#E65100", borderRadius: 8, padding: "3px 8px", fontWeight: 700 } }, "🅿 " + listing.parking + " Parking"),
                                        listing.facing    && React.createElement("span", { style: { fontSize: 10, background: "#FFF8E1", color: "#F57F17", borderRadius: 8, padding: "3px 8px", fontWeight: 700 } }, "🧭 " + listing.facing + " Facing")),

                                    // Amenities
                                    listing.amenities && listing.amenities.length > 0 && React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 10 } },
                                        listing.amenities.slice(0, isExpanded ? 99 : 5).map(a => React.createElement("span", { key: a, style: { fontSize: 9, background: "#F0F4FF", color: "#1565C0", borderRadius: 8, padding: "2px 8px", fontWeight: 700 } }, "✓ " + a)),
                                        !isExpanded && listing.amenities.length > 5 && React.createElement("span", { style: { fontSize: 9, color: C.muted, padding: "2px 4px" } }, "+" + (listing.amenities.length-5) + " more")),

                                    // Description — expandable
                                    listing.desc && React.createElement("div", { style: { fontSize: 12, color: C.muted, lineHeight: 1.6, marginBottom: 10, ...(isExpanded ? {} : { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }) } }, listing.desc),

                                    // See more / See less toggle
                                    (listing.desc || (listing.amenities||[]).length > 5) && React.createElement("button", { style: { background: "none", border: "none", color: "#1565C0", fontSize: 11, fontWeight: 800, cursor: "pointer", padding: "0 0 8px", display: "block" }, onClick: () => setExpandedListing(isExpanded ? null : listing.id) }, isExpanded ? "▲ See less" : "▼ See full details"),

                                    // Owner + posted date
                                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderTop: "1px solid " + C.border, marginBottom: 8 } },
                                        React.createElement("div", { style: { fontSize: 11, color: C.muted } },
                                            React.createElement("span", { style: { fontWeight: 800, color: C.text } }, "👤 " + listing.postedBy),
                                            listing.contactPhone && React.createElement("span", null, " · " + listing.contactPhone)),
                                        React.createElement("div", { style: { fontSize: 9, color: C.muted } },
                                            React.createElement("span", null, "📅 " + (listing.postedAt ? new Date(listing.postedAt).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}) : "Recently")),
                                            React.createElement("span", { style: { marginLeft: 6 } }, (listing.inquiries||0) + " inquiries"))),

                                    // Inquiry section
                                    selectedListing && selectedListing.id === listing.id
                                        ? React.createElement("div", { style: { marginBottom: 14, borderTop: "1px solid " + C.border, paddingTop: 10 } },
                                            inquirySent
                                                ? React.createElement("div", { style: { background: "#E8F5E9", border: "1px solid #C8E6C9", borderRadius: 12, padding: "12px 14px", textAlign: "center" } },
                                                    React.createElement("div", { style: { fontSize: 28, marginBottom: 6 } }, "✅"),
                                                    React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: "#2D6A4F" } }, "Inquiry sent to " + listing.postedBy),
                                                    React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 3 } }, "They will contact you at " + (user ? user.phone : "your number")))
                                                : React.createElement("div", null,
                                                    React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text, marginBottom: 6 } }, "Message to Owner"),
                                                    React.createElement("textarea", { style: { width: "100%", border: "1px solid " + C.border, borderRadius: 12, padding: "10px 12px", fontSize: 12, fontFamily: "inherit", outline: "none", minHeight: 80, resize: "vertical", boxSizing: "border-box", marginBottom: 8, lineHeight: 1.5 },
                                                        placeholder: "Introduce yourself — when you want to move in, family size, any questions about the space...",
                                                        value: inquiryMsg, onChange: e => setInquiryMsg(e.target.value) }),
                                                    React.createElement("div", { style: { display: "flex", gap: 8 } },
                                                        React.createElement("button", { style: { flex: 1, border: "1px solid " + C.border, background: C.white, color: C.text, borderRadius: 10, padding: "10px 0", fontSize: 12, fontWeight: 800, cursor: "pointer" }, onClick: () => { setSelectedListing(null); setInquiryMsg(""); setInquirySent(false); } }, "Cancel"),
                                                        React.createElement("button", { style: { flex: 2, background: inquiryMsg.trim() ? "#1565C0" : C.border, border: "none", color: C.white, borderRadius: 10, padding: "10px 0", fontSize: 12, fontWeight: 800, cursor: "pointer" },
                                                            onClick: () => {
                                                                if (!inquiryMsg.trim()) return;
                                                                const renterName = user ? user.name : "Interested Renter";
                                                                const renterPhone = user ? user.phone : "";
                                                                const chatId = "RENTCHAT-" + listing.id + "-" + String(renterPhone || renterName || Date.now()).replace(/[^a-zA-Z0-9]/g,"");
                                                                if(listing.status === "matched" || listing.hiddenFromFeed){ alert("This listing has already been matched and is no longer accepting new chats."); return; }
                                                                const slot = g8CanStartRentalChat(listing.id, renterPhone || renterName);
                                                                if(!slot.ok){ alert("Rental chat slots are full ("+slot.activeCount+"/"+slot.max+"). You can view this listing, but only 5 renters can chat at once. If the owner rejects one renter, a slot opens again."); g8Audit("Rental renter blocked by 5-chat limit", { listingId:listing.id, renter:renterName, activeCount:slot.activeCount }); return; }
                                                                const inq = { id:"INQ-"+Date.now(), chatId, listingId:listing.id, listingTitle:listing.title, from:renterName, fromPhone:renterPhone, to:listing.postedBy, toPhone:listing.contactPhone || listing.postedByPhone || "", message:inquiryMsg.trim(), sentAt:new Date().toISOString(), status:"chat_open" };
                                                                const nextInq = [inq, ...rentalInquiries];
                                                                setRentalInquiries(nextInq);
                                                                writeLS("g8_rental_inquiries", nextInq);
                                                                const ownerPhone = listing.contactPhone || listing.postedByPhone || "";
                                                                upsertChatThread({ id:chatId, type:"rental", listingId:listing.id, title:listing.title, customer:renterName, customerPhone:renterPhone, renter:renterName, owner:listing.postedBy || listing.contactName || "Owner", ownerPhone, worker:listing.postedBy || listing.contactName || "Owner", workerPhone:ownerPhone, propertyAddress:listing.addr, originalPrice:Number(listing.price || listing.rent || 0), currentOffer:Number(listing.price || listing.rent || 0), priceStatus:"negotiating", finalPrice:0, commissionAmount:0, status:"open", createdAt:new Date().toISOString(), lastMessage:maskPhoneNumbers(inquiryMsg.trim()), lastRole:"customer", lastAt:Date.now(), chatSlotLimit:G8_MAX_ACTIVE_DEAL_CHATS, privacy:"participants_only" });
                                                                const current = readLS("g8_chat_"+chatId, []);
                                                                if(current.length===0) writeLS("g8_chat_"+chatId, [{ id:Date.now(), role:"customer", senderRole:"customer", text:maskPhoneNumbers(inquiryMsg.trim()), time:new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"}), createdAt:Date.now(), trackedAt:new Date().toISOString(), threadId:chatId, listingId:listing.id }]);
                                                                const updL = rentalListings.map(l => l.id===listing.id ? Object.assign({},l,{inquiries:(l.inquiries||0)+1, chatSlotsUsed:g8ActiveThreadsForRental(listing.id).length + (slot.existing?0:1), chatSlotLimit:G8_MAX_ACTIVE_DEAL_CHATS}) : l);
                                                                setRentalListings(updL); writeLS("g8_rental_listings", updL);
                                                                GSV4.addNotif("admin","Rental chat started",renterName+" opened chat for "+listing.title,"🏠",{bookingId:chatId, listingId:listing.id});
                                                                GSV4.addNotif("customers","Rental inquiry received","A renter opened chat for "+listing.title,"💬",{bookingId:chatId, listingId:listing.id});
                                                                push("💬", "Chat opened", "Your message was sent to " + (listing.postedBy || "the owner") + ". It is now saved in the Chats tab.");
                                                                setInquirySent(true);
                                                                setSelChatBk({ id:chatId, provider:{ name:listing.postedBy || "Owner" }, worker:listing.postedBy || "Owner", chatRole:"customer" });
                                                                setScreen("chat");
                                                            } }, "💬 Start Chat"))))
                                        : React.createElement("button", { style: { width: "100%", background: "#1565C0", border: "none", color: C.white, borderRadius: 12, padding: "12px 0", fontWeight: 900, fontSize: 13, cursor: "pointer", marginBottom: 14 },
                                            onClick: () => { setSelectedListing(listing); setInquiryMsg(""); setInquirySent(false); } }, "💬 Chat with Owner")));
                        }),

                // ── Fullscreen media lightbox ─────────────────────────
                viewingMedia && React.createElement("div", { style: { position: "fixed", inset: 0, background: "rgba(0,0,0,.95)", zIndex: 9999, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }, onClick: () => setViewingMedia(null) },
                    React.createElement("button", { style: { position: "absolute", top: 16, right: 16, background: "rgba(255,255,255,.2)", border: "none", color: C.white, borderRadius: "50%", width: 38, height: 38, fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }, onClick: () => setViewingMedia(null) }, "✕"),
                    React.createElement("div", { style: { position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)", color: "rgba(255,255,255,.7)", fontSize: 12, fontWeight: 800 } }, (viewingMedia.index+1) + " / " + viewingMedia.allMedia.length),
                    React.createElement("div", { style: { width: "100%", maxWidth: 430, padding: "0 16px" }, onClick: e => e.stopPropagation() },
                        React.createElement("img", { src: viewingMedia.allMedia[viewingMedia.index] ? viewingMedia.allMedia[viewingMedia.index].url : "", style: { width: "100%", borderRadius: 12, maxHeight: "70vh", objectFit: "contain" } })),
                    viewingMedia.allMedia.length > 1 && React.createElement("div", { style: { display: "flex", gap: 6, marginTop: 14, justifyContent: "center" }, onClick: e => e.stopPropagation() },
                        React.createElement("button", { style: { background: "rgba(255,255,255,.2)", border: "none", color: C.white, borderRadius: 10, padding: "8px 20px", fontSize: 18, cursor: "pointer" }, onClick: () => setViewingMedia(v => Object.assign({}, v, { index: (v.index-1+v.allMedia.length)%v.allMedia.length })) }, "‹"),
                        React.createElement("button", { style: { background: "rgba(255,255,255,.2)", border: "none", color: C.white, borderRadius: 10, padding: "8px 20px", fontSize: 18, cursor: "pointer" }, onClick: () => setViewingMedia(v => Object.assign({}, v, { index: (v.index+1)%v.allMedia.length })) }, "›"))),
                React.createElement("div", { style: { padding: "6px 16px 12px" } },
                    React.createElement("div", { style: { background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: 12, padding: "10px 14px" } },
                        React.createElement("div", { style: { fontSize: 11, fontWeight: 900, color: "#E65100" } }, "How it works"),
                        React.createElement("div", { style: { fontSize: 10, color: "#E65100", marginTop: 4, lineHeight: 1.7 } }, "1. Post your property for FREE · 2. Interested buyers message you directly · 3. When deal is confirmed, GharSewa collects NPR 1,500 commission from the seller")))),
                React.createElement("div", { style: { height: 100 } })))));
    };
    const renderBrowse = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "14px 16px 18px" } },
            React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: C.white } }, "Browse All Services"),
            React.createElement("div", { style: { fontSize: 11, color: "rgba(255,255,255,.7)" } }, "41 services \u00B7 8 categories")),
        React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { position: "relative", marginBottom: 12 } },
                    React.createElement("div", { style: { background: C.white, borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8, border: "1px solid " + C.border } },
                        React.createElement("span", null, "🔍"),
                        React.createElement("input", { style: { flex: 1, border: "none", outline: "none", fontSize: 13, fontFamily: "inherit", color: C.text, background: "transparent" }, placeholder: "Search services...", value: browseQ, onChange: e => setBrowseQ(e.target.value), onFocus: () => setShowSuggestions(true), onBlur: () => setTimeout(()=>setShowSuggestions(false), 150) }),
                        browseQ && React.createElement("span", { style: { cursor: "pointer", color: C.muted, fontSize: 12 }, onClick: () => setBrowseQ("") }, "✕")),
                    showSuggestions && React.createElement("div", { style: { position: "absolute", top: "100%", left: 0, right: 0, background: C.white, borderRadius: 12, boxShadow: "0 4px 20px rgba(0,0,0,.12)", border: "1px solid " + C.border, zIndex: 50, overflow: "hidden", marginTop: 4 } },
                        browseQ.length === 0 ? (recentSearches.length > 0 ? React.createElement(React.Fragment, null, React.createElement("div", {style:{fontSize:10,fontWeight:800,color:C.muted,padding:"8px 14px 4px"}}, "🕐 Recent Searches"), recentSearches.slice(0,5).map(rs => React.createElement("div", {key:rs, style:{padding:"9px 14px",cursor:"pointer",fontSize:13,color:C.text,display:"flex",justifyContent:"space-between",alignItems:"center",borderTop:"1px solid "+C.surface}, onMouseDown:()=>{setBrowseQ(rs);setShowSuggestions(false);}}, React.createElement("span",null,rs), React.createElement("span",{style:{color:C.muted,fontSize:10},onMouseDown:e=>{e.stopPropagation();const next=recentSearches.filter(r=>r!==rs);setRecentSearches(next);writeLS("g8_recent_search",next);}}, "✕")))) : null)
                        : SERVICES.filter(s => s.label.toLowerCase().includes(browseQ.toLowerCase())).slice(0,6).map(s => React.createElement("div", {key:s.id, style:{padding:"10px 14px",cursor:"pointer",fontSize:13,color:C.text,display:"flex",alignItems:"center",gap:10,borderTop:"1px solid "+C.surface}, onMouseDown:()=>{setBrowseQ(s.label);const next=[s.label,...recentSearches.filter(r=>r!==s.label)].slice(0,8);setRecentSearches(next);writeLS("g8_recent_search",next);setShowSuggestions(false);}}, React.createElement("span",{style:{fontSize:18}},s.icon), s.label)))),
            GROUPS.map(g => {
                const svcs = SERVICES.filter(s => s.group === g.id && (!browseQ || s.label.toLowerCase().includes(browseQ.toLowerCase())));
                if (!svcs.length)
                    return null;
                return (React.createElement("div", { key: g.id, style: { marginBottom: 18 } },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: C.text, marginBottom: 8, display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: "2px solid " + g.color + "33" } },
                        React.createElement("span", { style: { fontSize: 18 } }, g.icon),
                        g.label,
                        React.createElement("span", { style: { fontSize: 10, color: C.muted, fontWeight: 400 } }, "(" + svcs.length + ")")),
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } }, svcs.map(s => (React.createElement("div", { key: s.id, style: { background: C.white, border: "1px solid " + C.border, borderRadius: 12, padding: "10px 12px", cursor: "pointer", display: "flex", gap: 10, alignItems: "center" }, onClick: () => { setFGroup(g.id); setQuery(s.label); setHomeTab("services"); setScreen("home"); } },
                        React.createElement("span", { style: { fontSize: 22, flexShrink: 0 } }, s.icon),
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: C.text, lineHeight: 1.3 } }, s.label),
                            React.createElement("div", { style: { fontSize: 9, color: C.muted } }, s.labelNe))))))));
            })),
        React.createElement("div", { style: { height: 100 } })));
    const renderProfile = () => {
        var _a, _b;
        if (!selP)
            return null;
        const svc = SERVICES.find(s => s.id === selP.service);
        const area = AREAS.find(a => a.id === selP.area);
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("home") }, "\u2190"),
                React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Provider Profile"),
                React.createElement("button", { style: { background: "none", border: "none", fontSize: 18, cursor: "pointer" }, onClick: () => toggleSave(selP) }, saved.find(s => s.id === selP.id) ? "❤️" : "🤍")),
            React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "22px 16px 38px", textAlign: "center" } },
                React.createElement("div", { style: { fontSize: 50, marginBottom: 8 } }, selP.img),
                React.createElement("div", { style: { fontSize: 20, fontWeight: 800, color: C.white } }, selP.name),
                React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.8)", marginBottom: 8 } }, selP.ne + " · " + (svc === null || svc === void 0 ? void 0 : svc.label) + " · " + selP.exp + " yrs · 📍 " + (area === null || area === void 0 ? void 0 : area.name)),
                React.createElement("div", { style: { display: "flex", justifyContent: "center", gap: 8 } },
                    React.createElement(BC, { badge: selP.badge }),
                    S.chip(selP.avail ? C.gbg : "#FFF3E0", selP.avail ? C.green : C.orange, selP.avail ? "Available" : "Busy"))),
            React.createElement("div", { style: { margin: "-18px 14px 12px", background: C.white, borderRadius: 18, padding: 16, boxShadow: "0 4px 20px rgba(0,0,0,.1)", border: "1px solid " + C.border, display: "flex", justifyContent: "space-around" } }, [[selP.rating + "★", "Rating"], [selP.reviews + "", "Reviews"], [selP.jobs + "", "Jobs"], [fmt(selP.price) + "/" + (svc === null || svc === void 0 ? void 0 : svc.pt), "Rate"]].map(([v, l]) => (React.createElement("div", { key: l, style: { textAlign: "center" } },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: C.red } }, v),
                React.createElement("div", { style: { fontSize: 10, color: C.muted } }, l))))),
            React.createElement("div", { style: S.card },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 6 } }, "Hours: " + ((_a = selP.hrs) === null || _a === void 0 ? void 0 : _a.s) + "–" + ((_b = selP.hrs) === null || _b === void 0 ? void 0 : _b.e)),
                React.createElement("div", { style: { display: "flex", gap: 5, flexWrap: "wrap" } }, ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => { var _a; const a = (_a = selP.days) === null || _a === void 0 ? void 0 : _a.includes(i); return React.createElement("span", { key: d, style: { padding: "3px 9px", borderRadius: 18, fontSize: 10, fontWeight: 700, background: a ? C.gbg : "#FFF3E0", color: a ? C.green : C.orange } }, d); }))),
            React.createElement("div", { style: S.card },
                React.createElement("div", { style: { fontSize: 12, color: C.muted, lineHeight: 1.7 } }, selP.bio)),
            React.createElement("div", { style: S.card },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 8 } }, "Skills"),
                React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 } }, selP.skills.map(sk => React.createElement("span", { key: sk, style: { background: C.surface, border: "1px solid " + C.border, borderRadius: 18, padding: "3px 11px", fontSize: 11, color: C.text } }, sk)))),
            React.createElement("div", { style: { padding: "0 14px 100px" } },
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: "13px 0", borderRadius: 12, fontSize: 14 }), onClick: () => { setBkStep(1); setScreen("booking"); } }, "Book Now"))));
    };
    const renderBooking = () => {
        const price = (selP === null || selP === void 0 ? void 0 : selP.price) || 0;
        const ptD = usePoints ? Math.floor(Math.min(points * P2N, price * 0.2)) : 0;
        const refD = 0;
        const final = Math.max(0, price - ptD - refD - promoDisc);
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("home") }, "\u2190"),
                React.createElement("div", null,
                    React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Book Service"),
                    React.createElement("div", { style: { fontSize: 10, color: C.muted } }, selP === null || selP === void 0 ? void 0 : selP.name))),
            React.createElement("div", { style: { display: "flex", gap: 5, padding: "10px 16px 0" } }, [1, 2, 3, 4].map(n => React.createElement("div", { key: n, style: S.step(n <= bkStep) }))),
            bkStep === 1 && (React.createElement("div", { style: S.sc },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Select Date and Time"),
                React.createElement("input", { type: "datetime-local", style: Object.assign(Object.assign({}, S.inp), { marginBottom: 10 }), value: bkDate, onChange: e => setBkDate(e.target.value), min: new Date().toISOString().slice(0, 16) }),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { width: "100%", marginBottom: 10, padding: 10, borderRadius: 10, fontSize: 12, color: C.text }), onClick: () => setScreen("avCal") }, "Or pick from Calendar"),
                React.createElement("textarea", { style: Object.assign(Object.assign({}, S.inp), { minHeight: 65, resize: "vertical", marginBottom: 10 }), placeholder: "Describe the issue in detail...", value: bkNote, onChange: e => setBkNote(e.target.value) }),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 11, opacity: bkDate ? 1 : 0.4 }), onClick: () => bkDate && setBkStep(2) }, "Next"))),
            bkStep === 2 && (React.createElement("div", { style: S.sc },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Service Address"),
                savedAddrs.length > 0 && React.createElement("div", {style:{marginBottom:8}}, React.createElement("div",{style:{fontSize:11,color:C.muted,fontWeight:700,marginBottom:5}}, "📍 Saved Addresses"), savedAddrs.map(a => React.createElement("div",{key:a.id,style:S.oi(bkAddr===a.addr),onClick:()=>setBkAddr(a.addr)}, React.createElement("span",null,"📍 "+a.label), bkAddr===a.addr&&React.createElement("span",{style:{color:C.red}},"✓")))),
                ["Thamel", "Baneshwor", "Patan", "Bhaktapur"].map(a => (React.createElement("div", { key: a, style: S.oi(bkAddr === a), onClick: () => setBkAddr(a) }, React.createElement("span", null, "📍 " + a), bkAddr === a && React.createElement("span", { style: { color: C.red } }, "✓")))),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { width: "100%", marginBottom: 10, padding: 10, borderRadius: 10, fontSize: 12, color: C.text }), onClick: () => setScreen("addrPick") }, "Pick on Map"),
                React.createElement("div", {style:{border:"1px solid "+C.border,borderRadius:12,padding:"10px 14px",marginBottom:10}},
                    React.createElement("div",{style:{fontSize:11,fontWeight:800,color:C.muted,marginBottom:8}}, "📷 Problem Photos (optional)"),
                    bookingPhotos.length>0&&React.createElement("div",{style:{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}, bookingPhotos.map((url,i)=>React.createElement("div",{key:i,style:{position:"relative"}}, React.createElement("img",{src:url,style:{width:56,height:56,objectFit:"cover",borderRadius:9,border:"1px solid "+C.border}}), React.createElement("button",{style:{position:"absolute",top:-5,right:-5,background:C.red,color:"#fff",border:"none",borderRadius:"50%",width:17,height:17,fontSize:9,cursor:"pointer"},onClick:()=>setBookingPhotos(ps=>ps.filter((_,j)=>j!==i))}, "✕")))),
                    React.createElement("label",{style:{display:"flex",alignItems:"center",gap:8,cursor:"pointer",fontSize:12,color:C.muted,fontWeight:700}}, React.createElement("span",{style:{fontSize:18}},"📷"), bookingPhotos.length>0?"Add More Photos":"Tap to Add Photos", React.createElement("input",{type:"file",accept:"image/*",multiple:true,style:{display:"none"},onChange:e=>{Array.from(e.target.files||[]).forEach(f=>{const r=new FileReader();r.onload=ev=>setBookingPhotos(ps=>[...ps,ev.target.result]);r.readAsDataURL(f);});e.target.value="";}} ))),
                React.createElement("div", { style: { display: "flex", gap: 8 } },
                    React.createElement("button", { style: S.btnS, onClick: () => setBkStep(1) }, "←"),
                    React.createElement("button", { style: S.btnR, onClick: () => setBkStep(3) }, "Next")))),
            bkStep === 3 && (React.createElement("div", { style: S.sc },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Payment Method"),
                [["esewa", "eSewa", "🟢"], ["khalti", "Khalti", "🟣"], ["cash", "Cash on Day", "💵"]].map(([id, l, ic]) => (React.createElement("div", { key: id, style: S.oi(bkPay === id), onClick: () => setBkPay(id) },
                    React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
                        React.createElement("span", null, ic),
                        React.createElement("span", { style: { fontWeight: 600 } }, l)),
                    bkPay === id && React.createElement("span", { style: { color: C.red } }, "\u2713")))),
                points >= 100 && (React.createElement("div", { style: { background: "#FFFDE7", border: "1px solid #FFE082", borderRadius: 11, padding: 10, marginTop: 4 } },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: C.orange } }, "Use " + points + " Points"),
                            React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "Save " + fmt(Math.floor(Math.min(points * P2N, price * 0.2))))),
                        React.createElement("div", { style: S.tog(usePoints, C.green), onClick: () => setUsePoints(v => !v) },
                            React.createElement("div", { style: S.togK(usePoints) }))))),
                React.createElement("div", { style: { background: C.gbg, border: "1px solid " + C.gbr, borderRadius: 11, padding: 10, marginTop: 8 } },
                    React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: C.green, marginBottom: 6 } }, "Promo Code"),
                    React.createElement("div", { style: { display: "flex", gap: 6 } },
                        React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { flex: 1, fontSize: 12, padding: "7px 10px" }), placeholder: "e.g. GHARSEWA200", value: promoIn, onChange: e => setPromoIn(e.target.value.toUpperCase()) }),
                        React.createElement("button", { style: Object.assign(Object.assign({}, S.btnG), { flex: "0 0 auto", padding: "7px 12px", borderRadius: 9, fontSize: 11 }), onClick: applyPromo }, "Apply")),
                    promoMsg && React.createElement("div", { style: { marginTop: 5, fontSize: 11, color: promoMsg.startsWith("✅") ? C.green : C.red, fontWeight: 600 } }, promoMsg)),
                React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 8 } },
                    React.createElement("button", { style: S.btnS, onClick: () => setBkStep(2) }, "\u2190"),
                    React.createElement("button", { style: S.btnR, onClick: () => setBkStep(4) }, "Next")))),
            bkStep === 4 && (React.createElement("div", { style: S.sc },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Confirm Booking"),
                [
                    ["Provider", selP === null || selP === void 0 ? void 0 : selP.name],
                    ["Service", svcLbl(selP === null || selP === void 0 ? void 0 : selP.service)],
                    ["Date", new Date(bkDate).toLocaleString()],
                    ["Address", bkAddr],
                    ["Payment", bkPay.toUpperCase()],
                    ["Rate", fmt(price)],
                    ...(ptD > 0 ? [["Points Disc", "-" + fmt(ptD)]] : []),
                    ...(refD > 0 ? [["Referral", "-" + fmt(refD)]] : []),
                    ...(promoDisc > 0 ? [["Promo", "-" + fmt(promoDisc)]] : []),
                    ["Total", fmt(final)],
                ].map(([k, v]) => (React.createElement("div", { key: k, style: S.row },
                    React.createElement("span", { style: { color: C.muted } }, k),
                    React.createElement("span", { style: { fontWeight: k === "Total" ? 800 : 600, color: k === "Total" ? C.red : ["Points Disc", "Promo", "Referral"].includes(k) ? C.green : C.text } }, v)))),
                React.createElement("div", { style: { background: "#F0FFF4", borderRadius: 9, padding: "7px 11px", fontSize: 11, color: C.green, margin: "8px 0" } }, "Earn " + Math.floor(final * PPR) + " loyalty points!"),
                React.createElement("div", { style: { background: "#FFF8F0", borderRadius: 9, padding: "7px 11px", fontSize: 11, color: C.orange, marginBottom: 12 } }, "Free cancellation 24h+ before service"),
                React.createElement("div", { style: { display: "flex", gap: 8 } },
                    React.createElement("button", { style: S.btnS, onClick: () => setBkStep(3) }, "\u2190"),
                    React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { flex: 2, padding: 11 }), onClick: confirmBk }, "Confirm and Pay")))),
            React.createElement("div", { style: { height: 100 } })));
    };
    const renderAvCal = () => {
        const y = calMonth.getFullYear(), m = calMonth.getMonth();
        const firstDay = new Date(y, m, 1).getDay();
        const daysInMonth = new Date(y, m + 1, 0).getDate();
        const today = new Date();
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("booking") }, "\u2190"),
                React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Pick Date")),
            React.createElement("div", { style: { padding: "14px 14px 0" } },
                React.createElement("div", { style: { background: C.white, borderRadius: 18, border: "1px solid " + C.border, overflow: "hidden", marginBottom: 14 } },
                    React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" } },
                        React.createElement("button", { style: { background: "rgba(255,255,255,.2)", border: "none", color: C.white, padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontSize: 16 }, onClick: () => setCalMonth(new Date(y, m - 1, 1)) }, "<"),
                        React.createElement("div", { style: { fontSize: 15, fontWeight: 800, color: C.white } }, calMonth.toLocaleString("default", { month: "long", year: "numeric" })),
                        React.createElement("button", { style: { background: "rgba(255,255,255,.2)", border: "none", color: C.white, padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontFamily: "inherit", fontSize: 16 }, onClick: () => setCalMonth(new Date(y, m + 1, 1)) }, ">")),
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", padding: "10px 8px 0" } }, ["S", "M", "T", "W", "T", "F", "S"].map((d, i) => React.createElement("div", { key: i, style: { textAlign: "center", fontSize: 11, fontWeight: 700, color: C.muted, padding: "4px 0" } }, d))),
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", padding: "4px 8px 12px", gap: 2 } },
                        Array(firstDay).fill(null).map((_, i) => React.createElement("div", { key: "e" + i })),
                        Array(daysInMonth).fill(null).map((_, i) => {
                            const day = i + 1;
                            const dk = y + "-" + (m + 1) + "-" + day;
                            const isPast = new Date(y, m, day) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
                            const isToday = day === today.getDate() && m === today.getMonth() && y === today.getFullYear();
                            const isSel = !!selDates[dk];
                            return (React.createElement("div", { key: day, style: { textAlign: "center", padding: "6px 0", borderRadius: 8, cursor: isPast ? "default" : "pointer", background: isSel ? C.red : isToday ? "#FFF3F3" : "transparent", color: isSel ? C.white : isPast ? C.border : isToday ? C.red : C.text, fontSize: 13, fontWeight: isSel || isToday ? 800 : 400, opacity: isPast ? 0.35 : 1 }, onClick: () => { if (!isPast)
                                    setSelDates(d => (Object.assign(Object.assign({}, d), { [dk]: !d[dk] }))); } }, day));
                        }))),
                React.createElement("div", { style: { background: "#F0FFF4", borderRadius: 12, padding: 12, marginBottom: 14, border: "1px solid " + C.gbr } },
                    React.createElement("div", { style: { fontSize: 12, color: C.green, fontWeight: 700 } }, Object.values(selDates).filter(Boolean).length + " date(s) selected")),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 13, borderRadius: 12, fontSize: 14, opacity: Object.values(selDates).filter(Boolean).length > 0 ? 1 : 0.4 }), onClick: () => {
                        const entries = Object.entries(selDates).filter(([, v]) => v);
                        if (entries.length > 0) {
                            const [dk] = entries[0];
                            const [yr, mo, dy] = dk.split("-");
                            setBkDate(yr + "-" + mo.padStart(2, "0") + "-" + dy.padStart(2, "0") + "T09:00");
                            setScreen("booking");
                        }
                    } }, "Confirm Date")),
            React.createElement("div", { style: { height: 80 } })));
    };
    const renderAddrPick = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: S.fhdr },
            React.createElement("button", { style: S.back, onClick: () => setScreen("booking") }, "\u2190"),
            React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Select Location")),
        React.createElement("div", { style: { padding: "14px 14px 0" } },
            React.createElement("div", { style: { background: C.white, borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8, border: "1px solid " + C.border, marginBottom: 14 } },
                React.createElement("span", null, "\uD83D\uDD0D"),
                React.createElement("input", { style: { flex: 1, border: "none", outline: "none", fontSize: 13, fontFamily: "inherit", color: C.text, background: "transparent" }, placeholder: "Type your address...", value: customAddr, onChange: e => setCustomAddr(e.target.value) })),
            React.createElement("div", { style: { background: "#E8F5E9", borderRadius: 16, height: 140, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14, border: "1px solid " + C.gbr, position: "relative", overflow: "hidden" } },
                React.createElement("div", { style: { position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0,100,0,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,100,0,.05) 1px,transparent 1px)", backgroundSize: "22px 22px" } }),
                React.createElement("div", { style: { textAlign: "center", position: "relative" } },
                    React.createElement("div", { style: { fontSize: 34, marginBottom: 6 } }, "\uD83D\uDCCD"),
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.wg } }, pickedArea ? aName(pickedArea) : "Select area below"))),
            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 } }, AREAS.map(a => (React.createElement("div", { key: a.id, style: { background: pickedArea === a.id ? "#FFF8F8" : C.white, border: (pickedArea === a.id ? "2px" : "1px") + " solid " + (pickedArea === a.id ? C.red : C.border), borderRadius: 12, padding: "10px 12px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }, onClick: () => setPickedArea(a.id) },
                React.createElement("div", null,
                    React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text } }, a.name),
                    React.createElement("div", { style: { fontSize: 9, color: C.muted } }, a.ne)),
                pickedArea === a.id && React.createElement("span", null, "\uD83D\uDCCD"))))),
            React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 13, borderRadius: 12, fontSize: 14, opacity: (pickedArea || customAddr) ? 1 : 0.4 }), onClick: () => { if (pickedArea || customAddr) {
                    setBkAddr(customAddr || aName(pickedArea));
                    setScreen("booking");
                } } }, "Confirm Location")),
        React.createElement("div", { style: { height: 80 } })));
    const renderBkStatus = () => {
        var _a;
        const b = bookings[0];
        const steps = ["upcoming", "confirmed", "in_progress", "completed"];
        const sL = ["Booking Placed", "Provider Confirmed", "Job In Progress", "Completed"];
        const sI = ["📋", "✅", "🔧", "🎉"];
        const cur = b ? steps.indexOf(b.status) : 0;
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "20px 16px 28px", textAlign: "center" } },
                React.createElement("div", { style: { fontSize: 48, marginBottom: 8 } }, "\u2705"),
                React.createElement("div", { style: { fontSize: 20, fontWeight: 800, color: C.white } }, "Booking Confirmed!"),
                React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.8)", marginTop: 4 } }, b === null || b === void 0 ? void 0 : b.id)),
            React.createElement("div", { style: { margin: "-16px 14px 12px", background: C.white, borderRadius: 18, padding: 20, boxShadow: "0 4px 20px rgba(0,0,0,.1)", border: "1px solid " + C.border } },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 14 } }, "Live Status Tracker"),
                steps.map((st, i) => {
                    const done = i <= cur;
                    const active = i === cur;
                    return (React.createElement("div", { key: st, style: { display: "flex", gap: 12, marginBottom: i < steps.length - 1 ? 14 : 0 } },
                        React.createElement("div", { style: { display: "flex", flexDirection: "column", alignItems: "center" } },
                            React.createElement("div", { style: { width: 34, height: 34, borderRadius: "50%", background: done ? C.green : C.surface, border: "2px solid " + (done ? C.green : C.border), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 } }, done ? sI[i] : i + 1),
                            i < steps.length - 1 && React.createElement("div", { style: { width: 2, height: 18, background: done ? C.green : C.border, marginTop: 3 } })),
                        React.createElement("div", { style: { paddingTop: 5 } },
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: done ? C.text : C.muted } }, sL[i]),
                            active && React.createElement("div", { style: { fontSize: 10, color: C.green, fontWeight: 700, marginTop: 1 } }, "Current status"))));
                })),
            b && (React.createElement("div", { style: S.card }, [["Provider", (_a = b.provider) === null || _a === void 0 ? void 0 : _a.name], ["Date", new Date(b.date).toLocaleString()], ["Address", b.addr], ["Total", fmt(b.amount)]].map(([k, v]) => (React.createElement("div", { key: k, style: S.row },
                React.createElement("span", { style: { color: C.muted } }, k),
                React.createElement("span", { style: { fontWeight: k === "Total" ? 800 : 600, color: k === "Total" ? C.red : C.text } }, v)))))),
            React.createElement("div", { style: { padding: "0 14px 100px", display: "flex", gap: 8 } },
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { fontSize: 12 }), onClick: () => { setDashTab("bookings"); setScreen("dashboard"); } }, "My Bookings"),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { fontSize: 12 }), onClick: () => setScreen("home") }, "Book More"))));
    };
    const renderBookingConfirm = () => {
        var _a, _b, _c;
        if (!selBk)
            return null;
        const sc2 = S_COL[selBk.status] || ["#E3F2FD", "#1565C0"];
        const code = selBk.id.replace("GS-", "").slice(-6);
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("dashboard") }, "\u2190"),
                React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Booking Details")),
            React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "20px 16px 36px", textAlign: "center" } },
                React.createElement("div", { style: { fontSize: 48, marginBottom: 8 } }, S_ICN[selBk.status] || "📋"),
                React.createElement("div", { style: { fontSize: 20, fontWeight: 800, color: C.white } }, S_LBL[selBk.status]),
                React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.7)", marginTop: 4 } }, selBk.id)),
            React.createElement("div", { style: { margin: "-18px 14px 14px", background: C.white, borderRadius: 18, padding: 20, boxShadow: "0 4px 20px rgba(0,0,0,.1)", border: "1px solid " + C.border } },
                React.createElement("div", { style: { textAlign: "center", marginBottom: 14 } },
                    React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 4 } }, "Confirmation Code"),
                    React.createElement("div", { style: { fontFamily: "monospace", fontSize: 28, fontWeight: 800, color: C.red, letterSpacing: 6 } }, code),
                    React.createElement("div", { style: { fontSize: 10, color: C.muted, marginTop: 2 } }, "Show this to your provider on arrival")),
                React.createElement(BookingTracker, { status: selBk.status, reviewed: selBk.reviewed }),
                React.createElement("div", { style: { borderTop: "1px solid " + C.border, paddingTop: 14 } }, [["Provider", ((_a = selBk.provider) === null || _a === void 0 ? void 0 : _a.name) || "—"], ["Service", svcLbl((_b = selBk.provider) === null || _b === void 0 ? void 0 : _b.service)], ["Date", new Date(selBk.date).toLocaleString()], ["Address", selBk.addr || "—"], ["Payment", ((_c = selBk.payment) === null || _c === void 0 ? void 0 : _c.toUpperCase()) || "—"], ["Amount", fmt(selBk.amount)]].map(([k, v]) => (React.createElement("div", { key: k, style: S.row },
                    React.createElement("span", { style: { color: C.muted } }, k),
                    React.createElement("span", { style: { fontWeight: 600, color: k === "Amount" ? C.red : C.text } }, v)))))),
            React.createElement("div", { style: { padding: "0 14px 100px", display: "flex", flexDirection: "column", gap: 10 } },
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 12, borderRadius: 12 }), onClick: () => { var _a; try {
                        (_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText("GharSewa Booking " + selBk.id + " | Code: " + code);
                    }
                    catch (_b) { } push("✅", "Copied!", "Booking details copied."); } }, "Copy Booking Details"),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { width: "100%", padding: 12, borderRadius: 12, color: C.text }), onClick: () => setScreen("invoice") }, "View Tax Invoice"),
                selBk.status === "completed" && !selBk.reviewed && !disputes.find(d => d.bookingId === selBk.id && d.status === "open") && React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 12, borderRadius: 12 }), onClick: () => { setRevBk(selBk); setScreen("review"); } }, "Write Review"),
                (selBk.status === "completed" || selBk.status === "in_progress") && !disputes.find(d => d.bookingId === selBk.id) && React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { width: "100%", padding: 12, borderRadius: 12, color: C.orange, border: "1px solid " + C.orange }), onClick: () => { setDspBk(selBk); setScreen("dispute"); } }, "Raise Dispute"))));
    };
    const postRequirement = () => {
        if (!reqForm.service || !reqForm.location.trim() || !reqForm.description.trim())
            return;
        const item = {
            id: "REQ-" + Date.now().toString().slice(-6),
            service: reqForm.service,
            location: reqForm.location.trim(),
            budget: reqForm.budget || "0",
            description: reqForm.description.trim(),
            image: reqForm.image || "",
            customer: (user === null || user === void 0 ? void 0 : user.name) || "Customer",
            customerPhone: (user === null || user === void 0 ? void 0 : user.phone) || form.phone || "",
            createdAt: new Date().toISOString(),
            status: "open",
            lifecycle: "open",
            chatSlotLimit: G8_MAX_ACTIVE_DEAL_CHATS,
            chatSlotsUsed: 0,
            privacy: "owner_and_active_workers_only"
        };
        const next = [item, ...requirements];
        setRequirements(next);
        ps("g8_requirements", next);
        setReqForm({ service: "plumbing", location: "", budget: "", description: "", image: "" });
        setReqPosted(true);
        push("📢", "Requirement posted", "Service workers can now see your requirement.");
        setTimeout(() => setReqPosted(false), 2500);
    };
    const deleteRequirement = (req) => {
        if (!req) return;
        const ok = window.confirm("Delete this requirement? This will remove it from your list and worker feeds.");
        if (!ok) return;
        const next = requirements.map(x => x.id === req.id ? Object.assign({}, x, { status:"deleted", hiddenFromUsers:true, deletedBy:"customer", deletedAt:new Date().toISOString() }) : x);
        const threads = readLS("g8_chat_threads", []).map(t => t.requirementId === req.id ? Object.assign({}, t, { status:"closed", hiddenFromUsers:true, adminDeleted:true, closedReason:"requirement_deleted_by_customer", closedAt:new Date().toISOString() }) : t);
        writeLS("g8_chat_threads", threads);
        setRequirements(next);
        ps("g8_requirements", next);
        writeLS("g8_requirements", next);
        try {
            const alerts = readLS("g8_notifications", []);
            writeLS("g8_notifications", alerts.filter(n => n.requirementId !== req.id && n.reqId !== req.id));
        } catch(e) {}
        push("🗑️", "Requirement deleted", "Your posted requirement was removed.");
    };
    const assignRequirementOffer = (req, offer) => {
        if (!req || !offer) return;
        const ok = window.confirm("Assigning directly will match this post and remove it from the worker feed. For full fraud protection, prefer finalizing price inside chat. Continue?");
        if(!ok) return;
        const amount = Number(offer.price || req.budget || 0);
        const provider = { name: offer.workerName || "Worker", phone: offer.workerPhone || "", email: offer.workerEmail || "", service: offer.service || req.service, label: svcLbl(offer.service || req.service) };
        const b = { id: "GS-REQ-" + Date.now(), provider, date: new Date().toISOString(), addr: req.location, payment: "cash", note: "Requirement booking: " + (req.description || ""), amount, orig: amount, ptD: 0, refD: 0, promoDisc: 0, status: "confirmed", requirementId: req.id, createdAt: new Date().toISOString() };
        const nb = [b, ...bookings];
        setBookings(nb); ps("g8_bks", nb);
        const nextReqs = requirements.map(x => x.id === req.id ? Object.assign({}, x, { status: "matched", lifecycle:"matched", hiddenFromFeed:true, assignedWorker: provider.name, assignedOfferId: offer.id, finalPrice:amount, commissionAmount:Math.round(amount*0.10), matchedChatId:offer.chatId||"" }) : x);
        setRequirements(nextReqs); ps("g8_requirements", nextReqs); writeLS("g8_requirements", nextReqs);
        try { if(offer.chatId){ const th=readLS("g8_chat_threads", []).find(t=>t.id===offer.chatId); if(th) g8CloseOtherDealThreads(th, "Customer assigned another worker."); } } catch(e){}
        try { const ab = readLS("g8_admin_bookings", []); const adminBooking = { id:b.id, cust:(user && user.name) || form.name || "Customer", custPh:(user && user.phone) || form.phone, prov:provider.name, provEmail:provider.email, workerEmail:provider.email, svc:provider.label || provider.service, svcId:provider.service, addr:req.location, date:b.date, note:b.note, amt:amount, comm:Math.round(amount*0.10), status:"confirmed", type:"requirement", payment:"cash", requirementId:req.id, createdAt:b.createdAt }; writeLS("g8_admin_bookings", [adminBooking, ...ab.filter(x=>x.id!==b.id)]); } catch(e) {}
        g8Audit("Requirement assigned directly by customer", { requirementId:req.id, worker:provider.name, finalPrice:amount, commissionAmount:Math.round(amount*0.10), chatId:offer.chatId||"" });
        push("✅", "Worker assigned", provider.name + " assigned for " + req.id + ". The post was removed from the public worker feed.");
        setDashTab("bookings");
    };
    const rejectRequirementOffer = (req, offer) => {
        if(!req || !offer || !offer.chatId) return;
        const ok = window.confirm("Stop chat with this worker? The chat becomes read-only history and one worker chat slot opens again.");
        if(!ok) return;
        g8RejectDealThread(offer.chatId, "rejected_by_customer");
        const nextReqs = readLS("g8_requirements", []).map(x => x.id === req.id ? Object.assign({}, x, { offers:(x.offers||[]).map(o=>o.chatId===offer.chatId?Object.assign({},o,{status:"rejected",rejectedAt:new Date().toISOString()}):o), status: x.status==='matched' ? x.status : 'open', chatSlotsUsed:g8ActiveThreadsForRequirement(req.id).length }) : x);
        setRequirements(nextReqs); ps("g8_requirements", nextReqs); writeLS("g8_requirements", nextReqs);
        push("🚫", "Worker chat stopped", "The post can now receive another worker chat if a slot is available.");
    };
    const renderDashboard = () => {
        var _a;
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "14px 16px 18px" } },
                React.createElement("div", { style: { fontSize: 19, fontWeight: 800, color: C.white } }, (((_a = user === null || user === void 0 ? void 0 : user.name) === null || _a === void 0 ? void 0 : _a.split(" ")[0]) || "") + "'s Space")),
            React.createElement("div", { style: { padding: "12px 14px 0" } },
                React.createElement("div", { style: { display: "flex", gap: 7, marginBottom: 12, flexWrap: "wrap" } }, [["bookings", "Services (" + bookings.length + ")"], ["requirements", "Post Requirement (" + requirements.length + ")"], ["rentals", "Rentals (" + rentalBks.length + ")"], ["disputes", "Disputes (" + disputes.length + ")"], ["saved", "Saved (" + (saved.length + savedR.length) + ")"]].map(([id, l]) => (React.createElement("button", { key: id, style: S.tab(dashTab === id, id === "rentals" ? C.ad : id === "disputes" ? C.orange : C.red), onClick: () => setDashTab(id) }, l)))),
                dashTab === "bookings" && (bookings.length === 0
                    ? React.createElement("div", { style: { textAlign: "center", padding: "40px 0", color: C.muted } },
                        React.createElement("div", { style: { fontSize: 42 } }, "\uD83D\uDCCB"),
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 600, margin: "10px 0" } }, "No bookings yet."),
                        React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { padding: "10px 20px", borderRadius: 10 }), onClick: () => setScreen("home") }, "Browse Services"))
                    : bookings.map(b => {
                        var _a;
                        const sc2 = S_COL[b.status] || ["#E3F2FD", "#1565C0"];
                        return (React.createElement("div", { key: b.id, style: S.card },
                            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 4 } },
                                React.createElement("div", { style: { fontSize: 10, color: C.muted, fontWeight: 700 } }, b.id),
                                S.chip(sc2[0], sc2[1], (S_ICN[b.status] || "") + " " + (S_LBL[b.status] || b.status))),
                            React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: C.text } }, (_a = b.provider) === null || _a === void 0 ? void 0 : _a.name),
                            React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "📅 " + new Date(b.date).toLocaleString() + " · 📍 " + (b.addr || b.address)),
                            React.createElement("div", { style: { fontSize: 14, fontWeight: 800, color: C.red, marginTop: 5 } }, fmt(b.amount)),
                            React.createElement("div", { style: { display: "flex", gap: 7, marginTop: 9, flexWrap: "wrap" } },
                                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { fontSize: 11 }), onClick: () => { setSelBk(b); setScreen("bookConfirm"); } }, "Details"),
                                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { fontSize: 11 }), onClick: () => { setSelBk(b); setScreen("invoice"); } }, "Invoice"),
                                (b.status === "confirmed" || b.status === "in_progress" || b.status === "completed") && React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { fontSize: 11 }), onClick: () => { setSelChatBk(b); setScreen("chat"); } }, "Chat"),
                                b.status === "upcoming" && React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { fontSize: 11, color: C.red }), onClick: () => { setSelBk(b); setCancelStep(1); setCancelR(null); setScreen("cancel"); } }, "Cancel"),
                                b.status === "completed" && !b.reviewed && !disputes.find(d => d.bookingId === b.id && d.status === "open") && React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { fontSize: 11 }), onClick: () => { setRevBk(b); setScreen("review"); } }, "Review"),
                                b.status === "completed" && React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { fontSize: 11, color: C.green }), onClick: () => { setSelP(b.provider); setBkStep(1); setScreen("booking"); } }, "Re-book"),
                                (b.status === "completed" || b.status === "in_progress") && !disputes.find(d => d.bookingId === b.id) && React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { fontSize: 11, color: C.orange }), onClick: () => { setDspBk(b); setScreen("dispute"); } }, "Dispute"))));
                    })),
                dashTab === "requirements" && (React.createElement(React.Fragment, null,
                    React.createElement("div", { style: S.card },
                        React.createElement("div", { style: { fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 4 } }, "Post Your Requirement"),
                        React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 12 } }, "Describe what you need. Service workers will see it in their feed."),
                        React.createElement("div", { style: S.lbl }, "Service Needed"),
                        React.createElement("select", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 10 }), value: reqForm.service, onChange: e => setReqForm(Object.assign(Object.assign({}, reqForm), { service: e.target.value })) }, SERVICES.map(sv => React.createElement("option", { key: sv.id, value: sv.id }, sv.icon + " " + sv.label))),
                        React.createElement("div", { style: S.lbl }, "Location"),
                        React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 10 }), placeholder: "Example: Baneshwor, Kathmandu", value: reqForm.location, onChange: e => setReqForm(Object.assign(Object.assign({}, reqForm), { location: e.target.value })) }),
                        React.createElement("div", { style: S.lbl }, "Budget (NPR)"),
                        React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 10 }), type: "number", placeholder: "Example: 1500", value: reqForm.budget, onChange: e => setReqForm(Object.assign(Object.assign({}, reqForm), { budget: e.target.value })) }),
                        React.createElement("div", { style: S.lbl }, "Description"),
                        React.createElement("textarea", { style: Object.assign(Object.assign({}, S.inp), { minHeight: 90, resize: "vertical", marginBottom: 10 }), placeholder: "Write details about the work, time, problem, or photo notes...", value: reqForm.description, onChange: e => setReqForm(Object.assign(Object.assign({}, reqForm), { description: e.target.value })) }),
                        React.createElement("div", { style: S.lbl }, "Issue Photo (optional)"),
                        React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 8 }), type: "file", accept: "image/*", onChange: e => { const f=e.target.files && e.target.files[0]; if(!f) return; const rd=new FileReader(); rd.onload=ev=>setReqForm(Object.assign(Object.assign({}, reqForm), { image: ev.target.result })); rd.readAsDataURL(f); } }),
                        reqForm.image && React.createElement("img", { src: reqForm.image, style: { width: "100%", maxHeight: 160, objectFit: "cover", borderRadius: 12, marginBottom: 12, border: "1px solid " + C.border } }),
                        React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 12, borderRadius: 12, opacity: (reqForm.location.trim() && reqForm.description.trim()) ? 1 : 0.45 }), onClick: postRequirement }, reqPosted ? "✅ Posted to Worker Feed" : "Post Requirement")),
                    React.createElement("div", { style: { fontSize: 14, fontWeight: 800, color: C.text, margin: "4px 14px 10px" } }, "My Posted Requirements"),
                    requirements.filter(r=>!(r && (r.hiddenFromUsers || r.adminDeleted || r.status === "deleted"))).length === 0
                        ? React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { textAlign: "center", color: C.muted, padding: 28 }) }, "No requirements posted yet.")
                        : requirements.filter(r=>!(r && (r.hiddenFromUsers || r.adminDeleted || r.status === "deleted"))).map(r => {
                            const sv = SERVICES.find(x => x.id === r.service);
                            return React.createElement("div", { key: r.id, style: S.card },
                                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 5 } },
                                    React.createElement("div", { style: { fontSize: 10, color: C.muted, fontWeight: 700 } }, r.id),
                                    S.chip(r.status === "assigned" ? C.al : C.gbg, r.status === "assigned" ? C.ad : C.green, r.status === "assigned" ? "Assigned" : (r.status === "quoted" ? "Offers" : "Open"))),
                                React.createElement("div", { style: { fontSize: 14, fontWeight: 800, color: C.text } }, ((sv === null || sv === void 0 ? void 0 : sv.icon) || "🔧") + " " + ((sv === null || sv === void 0 ? void 0 : sv.label) || r.service)),
                                React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 4 } }, "📍 " + r.location + " · 💰 " + fmt(Number(r.budget || 0))),
                                React.createElement("div", { style: { fontSize: 12, color: C.text, marginTop: 7, lineHeight: 1.45 } }, r.description),
                                r.image && React.createElement("img", { src: r.image, style: { width: "100%", maxHeight: 150, objectFit: "cover", borderRadius: 12, marginTop: 8, border: "1px solid " + C.border } }),
                                (r.offers && r.offers.length > 0) && React.createElement("div", { style: { marginTop: 10, background: "#F9FAFB", border: "1px solid " + C.border, borderRadius: 12, padding: 10 } },
                                    React.createElement("div", { style: { fontSize: 12, fontWeight: 900, color: C.text, marginBottom: 6 } }, "Worker Offers (" + r.offers.length + ") · Active slots " + g8ActiveThreadsForRequirement(r.id).length + "/" + G8_MAX_ACTIVE_DEAL_CHATS),
                                    r.offers.map(o => React.createElement("div", { key: o.id, style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, borderTop: "1px solid " + C.border, paddingTop: 8, marginTop: 8 } },
                                        React.createElement("div", null, React.createElement("div", { style: { fontSize: 12, fontWeight: 800, color: C.text } }, "👷 " + (o.workerName || "Worker")), React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "💰 " + fmt(Number(o.price || 0)) + " · " + (o.status === "rejected" ? "rejected/history" : (o.kind || "offer")))),
                                        React.createElement("div", { style: { display: "flex", gap: 6, flexWrap:"wrap", justifyContent:"flex-end" } },
                                            o.chatId && React.createElement("button", { style: Object.assign(Object.assign({}, S.btnB), { fontSize: 11, padding: "7px 10px" }), onClick: () => { setSelChatBk({ id: o.chatId, provider: { name: o.workerName || "Worker" } }); setScreen("chat"); } }, o.status === "rejected" ? "History" : "Chat"),
                                            o.chatId && r.status !== "matched" && r.status !== "assigned" && o.status !== "rejected" && React.createElement("button", { style: { border:"1px solid #FCA5A5", background:"#FEF2F2", color:"#B91C1C", borderRadius:10, padding:"7px 10px", fontSize:11, fontWeight:900, cursor:"pointer" }, onClick: () => rejectRequirementOffer(r, o) }, "Reject"),
                                            r.status !== "matched" && r.status !== "assigned" && o.status !== "rejected" && React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { fontSize: 11, padding: "7px 10px" }), onClick: () => assignRequirementOffer(r, o) }, "Assign"))))) ,
                                React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 10 } },
                                    React.createElement("button", { style: { flex: 1, border: "1px solid #FCA5A5", background: "#FEF2F2", color: "#B91C1C", borderRadius: 12, padding: "9px 10px", fontSize: 12, fontWeight: 900, cursor: "pointer" }, onClick: () => deleteRequirement(r) }, "🗑️ Delete")),
                                React.createElement("div", { style: { fontSize: 10, color: C.muted, marginTop: 8 } }, "Posted " + new Date(r.createdAt).toLocaleString()));
                        }))),
                dashTab === "rentals" && (rentalBks.length === 0
                    ? React.createElement("div", { style: { textAlign: "center", padding: "40px 0", color: C.muted } },
                        React.createElement("div", { style: { fontSize: 42 } }, "\uD83C\uDFE0"),
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 600, margin: "10px 0" } }, "No rental bookings yet."),
                        React.createElement("button", { style: Object.assign(Object.assign({}, S.btnB), { padding: "10px 20px", borderRadius: 10 }), onClick: () => { setHomeTab("rentals"); setScreen("home"); } }, "Browse Rentals"))
                    : rentalBks.map(rb => {
                        var _a, _b, _c;
                        return (React.createElement("div", { key: rb.id, style: Object.assign(Object.assign({}, S.card), { border: "1px solid " + C.abr }) },
                            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 4 } },
                                React.createElement("div", { style: { fontSize: 10, color: C.muted, fontWeight: 700 } }, rb.id),
                                S.chip(C.al, C.ad, "Confirmed")),
                            React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center" } },
                                React.createElement("span", { style: { fontSize: 30 } }, (_a = rb.rental) === null || _a === void 0 ? void 0 : _a.img),
                                React.createElement("div", null,
                                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, (_b = rb.rental) === null || _b === void 0 ? void 0 : _b.title),
                                    React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "📍 " + aName((_c = rb.rental) === null || _c === void 0 ? void 0 : _c.area) + " · " + rb.qty + " " + (rb.durType === "daily" ? "night(s)" : rb.durType === "weekly" ? "week(s)" : "month(s)")))),
                            React.createElement("div", { style: { fontSize: 14, fontWeight: 800, color: C.ad, marginTop: 7 } }, fmt(rb.amount))));
                    })),
                dashTab === "disputes" && (disputes.length === 0
                    ? React.createElement("div", { style: { textAlign: "center", padding: "40px 0", color: C.muted } },
                        React.createElement("div", { style: { fontSize: 42 } }, "\u2696\uFE0F"),
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 600, margin: "10px 0" } }, "No disputes raised."))
                    : disputes.map(d => (React.createElement("div", { key: d.id, style: Object.assign(Object.assign({}, S.card), { border: "1px solid " + (d.status === "open" ? "#FFCDD2" : C.gbr) }) },
                        React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 5 } },
                            React.createElement("div", { style: { fontSize: 10, color: C.muted, fontWeight: 700 } }, d.bookingId),
                            S.chip(d.status === "open" ? "#FFEBEE" : C.gbg, d.status === "open" ? C.red : C.green, d.status === "open" ? "Open" : "Resolved")),
                        React.createElement("div", { style: { fontSize: 13, color: C.text } }, d.reason),
                        d.status === "open" && React.createElement("div", { style: { fontSize: 10, color: C.orange, marginTop: 4, fontWeight: 700 } }, "Response within 24 hours"))))),
                dashTab === "saved" && (saved.length === 0 && savedR.length === 0
                    ? React.createElement("div", { style: { textAlign: "center", padding: "40px 0", color: C.muted } },
                        React.createElement("div", { style: { fontSize: 42 } }, "\uD83D\uDC94"),
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 600, margin: "10px 0" } }, "No saved items yet."))
                    : React.createElement(React.Fragment, null,
                        saved.map(p => (React.createElement("div", { key: p.id, style: S.card },
                            React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center" } },
                                React.createElement("div", { style: { width: 42, height: 42, background: C.surface, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 } }, p.img),
                                React.createElement("div", { style: { flex: 1 } },
                                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, p.name),
                                    React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "⭐ " + p.rating + " · " + fmt(p.price))),
                                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { padding: "7px 12px", fontSize: 11 }), onClick: () => { setSelP(p); setBkStep(1); setScreen("booking"); } }, "Book"))))),
                        savedR.map(r => (React.createElement("div", { key: r.id, style: Object.assign(Object.assign({}, S.card), { border: "1px solid " + C.abr }) },
                            React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center" } },
                                React.createElement("div", { style: { width: 42, height: 42, background: C.al, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 } }, r.img),
                                React.createElement("div", { style: { flex: 1 } },
                                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, r.title),
                                    React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "📍 " + aName(r.area) + " · from " + fmt(r.dR) + "/night")),
                                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnB), { padding: "7px 12px", fontSize: 11 }), onClick: () => { setSelR(r); setScreen("rentalDetail"); } }, "View")))))))),
            React.createElement("div", { style: { height: 100 } })));
    };
    const renderCancel = () => {
        if (!selBk)
            return null;
        const ref = getRef(selBk.date);
        const refAmt = Math.round(selBk.amount * ref.pct / 100);
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => { setScreen("dashboard"); setCancelStep(1); } }, "\u2190"),
                React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Cancel Booking")),
            React.createElement("div", { style: { padding: "12px 14px 0" } },
                cancelStep === 1 && (React.createElement(React.Fragment, null,
                    CANCEL_R.map(r => React.createElement("div", { key: r.id, style: S.oi(cancelR === r.id), onClick: () => setCancelR(r.id) },
                        React.createElement("span", null, r.l),
                        cancelR === r.id && React.createElement("span", { style: { color: C.red } }, "\u2713"))),
                    React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 12, borderRadius: 12, marginTop: 4, opacity: cancelR ? 1 : 0.4 }), onClick: () => cancelR && setCancelStep(2) }, "Next"))),
                cancelStep === 2 && (React.createElement(React.Fragment, null,
                    React.createElement("div", { style: { background: refAmt > 0 ? C.gbg : "#FFF5F5", border: "1px solid " + (refAmt > 0 ? C.gbr : "#FFCDD2"), borderRadius: 16, padding: 18, textAlign: "center", marginBottom: 12 } },
                        React.createElement("div", { style: { fontSize: 34, fontWeight: 800, color: refAmt > 0 ? C.green : C.red } }, fmt(refAmt)),
                        React.createElement("div", { style: { fontSize: 12, color: C.muted } }, "Refund amount (" + ref.label + ")")),
                    React.createElement("div", { style: { display: "flex", gap: 8 } },
                        React.createElement("button", { style: S.btnS, onClick: () => setCancelStep(1) }, "Back"),
                        React.createElement("button", { style: { flex: 2, background: C.red, border: "none", color: C.white, padding: "12px 0", borderRadius: 11, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }, onClick: confirmCancel }, "Confirm Cancel")))),
                cancelStep === 3 && (React.createElement("div", { style: { textAlign: "center", padding: "30px 0" } },
                    React.createElement("div", { style: { fontSize: 58, marginBottom: 12 } }, "\u2705"),
                    React.createElement("div", { style: { fontSize: 20, fontWeight: 800, color: C.text } }, "Booking Cancelled"),
                    React.createElement("div", { style: { fontSize: 13, color: C.muted, margin: "8px 0 20px" } }, refAmt > 0 ? fmt(refAmt) + " refund in 3-5 days." : "No refund applicable."),
                    React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 12, borderRadius: 12 }), onClick: () => { setScreen("dashboard"); setCancelStep(1); } }, "Back to Dashboard")))),
            React.createElement("div", { style: { height: 80 } })));
    };
    const renderReview = () => {
        var _a, _b;
        const goodTags = ["On time", "Professional", "Fair price", "Good communication", "Clean work", "Skilled worker", "Fast service", "Respectful behavior"];
        const badTags = ["Late arrival", "Poor communication", "Overcharged", "Incomplete work", "Rude behavior", "Damaged property", "Unsafe behavior", "Low quality work", "Did not follow instructions", "Asked for off-platform payment"];
        const toggleTag = (tag) => setRevTags(t => t.includes(tag) ? t.filter(x => x !== tag) : [...t, tag]);
        const canSubmit = !!revBk && (revRat > 2 || revTxt.trim().length >= 8);
        const addReviewPhoto = (file) => {
            if(!file) return;
            const reader = new FileReader();
            reader.onload = e => setRevPhotos(arr => [...arr, e.target.result].slice(0,4));
            reader.readAsDataURL(file);
        };
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("dashboard") }, "←"),
                React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Write Review")),
            React.createElement("div", { style: S.sc },
                React.createElement("div", { style: { background: C.surface, borderRadius: 14, padding: 14, marginBottom: 14, textAlign: "center" } },
                    React.createElement("div", { style: { fontSize: 38, marginBottom: 6 } }, ((_a = revBk === null || revBk === void 0 ? void 0 : revBk.provider) === null || _a === void 0 ? void 0 : _a.img) || "🔧"),
                    React.createElement("div", { style: { fontSize: 15, fontWeight: 800, color: C.text } }, ((_b = revBk === null || revBk === void 0 ? void 0 : revBk.provider) === null || _b === void 0 ? void 0 : _b.name) || "Worker/Provider"),
                    React.createElement("div", { style: { fontSize: 11, color: C.green, marginTop: 4, fontWeight: 800 } }, "Verified Service")),
                React.createElement("div", { style: S.lbl }, "Rating"),
                React.createElement("div", { style: { display: "flex", gap: 4, marginBottom: 14 } }, [1, 2, 3, 4, 5].map(s => React.createElement("span", { key: s, style: { fontSize: 28, cursor: "pointer", opacity: s <= revRat ? 1 : 0.25 }, onClick: () => { setRevRat(s); setRevTags([]); } }, "⭐"))),
                React.createElement("div", { style: S.lbl }, "Good tags"),
                React.createElement("div", { style: { display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 12 } }, goodTags.map(tag => React.createElement("button", { key: tag, style: { border: "1px solid " + (revTags.includes(tag) ? C.green : C.gbr), background: revTags.includes(tag) ? C.green : C.gbg, color: revTags.includes(tag) ? C.white : C.green, borderRadius: 999, padding: "7px 10px", fontSize: 11, fontWeight: 800, cursor: "pointer" }, onClick: () => toggleTag(tag) }, tag))),
                React.createElement("div", { style: S.lbl }, "Bad tags / issues"),
                React.createElement("div", { style: { display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 12 } }, badTags.map(tag => React.createElement("button", { key: tag, style: { border: "1px solid " + (revTags.includes(tag) ? C.red : "#FFCDD2"), background: revTags.includes(tag) ? C.red : "#FFEBEE", color: revTags.includes(tag) ? C.white : C.red, borderRadius: 999, padding: "7px 10px", fontSize: 11, fontWeight: 800, cursor: "pointer" }, onClick: () => toggleTag(tag) }, tag))),
                React.createElement("div", { style: S.lbl }, "Written review"),
                React.createElement("textarea", { style: Object.assign(Object.assign({}, S.inp), { minHeight: 95, resize: "vertical", marginBottom: 6 }), placeholder: revRat <= 2 ? "Required: explain what went wrong..." : "Optional: describe your experience...", value: revTxt, onChange: e => setRevTxt(e.target.value) }),
                revRat <= 2 && React.createElement("div", { style: { fontSize: 10, color: C.red, marginBottom: 10, fontWeight: 800 } }, "Low rating needs a written reason."),
                React.createElement("div", { style: S.lbl }, "Photos (optional)"),
                React.createElement("label", { style: { display: "block", border: "1px dashed " + C.abr, background: C.surface, borderRadius: 12, padding: 12, textAlign: "center", fontSize: 12, color: C.ad, fontWeight: 900, cursor: "pointer", marginBottom: 10 } }, "📷 Upload review photo", React.createElement("input", { type: "file", accept: "image/*", style: { display: "none" }, onChange: e => { if(e.target.files && e.target.files[0]) addReviewPhoto(e.target.files[0]); e.target.value = ""; } })),
                revPhotos.length > 0 && React.createElement("div", { style: { display: "flex", gap: 8, overflowX: "auto", marginBottom: 12 } }, revPhotos.map((ph,i) => React.createElement("img", { key: i, src: ph, style: { width: 76, height: 64, objectFit: "cover", borderRadius: 10, border: "1px solid " + C.border } }))),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 12, borderRadius: 12, opacity: canSubmit ? 1 : 0.45 }), onClick: submitReview }, "Submit Review"))));
    };
    const renderDispute = () => {
        var _a;
        const reasons = ["Worker did not arrive", "Work not completed", "Bad quality work", "Overcharged", "Damaged property", "Unsafe behavior", "Wrong item/service delivered", "Asked for off-platform payment", "Other"];
        const addDspEvidence = (file) => {
            if(!file) return;
            const reader = new FileReader();
            reader.onload = e => setDspEvidence(e.target.result);
            reader.readAsDataURL(file);
        };
        const canSubmit = !!dspBk && dspR.trim() && dspDetails.trim();
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("dashboard") }, "←"),
                React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Report Problem")),
            React.createElement("div", { style: S.sc }, dspOk
                ? React.createElement("div", { style: { textAlign: "center", padding: "30px 0" } },
                    React.createElement("div", { style: { fontSize: 58, marginBottom: 12 } }, "✅"),
                    React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: C.text } }, "Dispute Submitted!"),
                    React.createElement("div", { style: { fontSize: 12, color: C.muted, marginTop: 6, lineHeight: 1.5 } }, "Admin received the full customer + worker details, chat/booking record, evidence, and requested action."))
                : React.createElement(React.Fragment, null,
                    dspBk && React.createElement("div", { style: { background: C.surface, borderRadius: 12, padding: "10px 14px", marginBottom: 14 } },
                        React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text } }, "Booking: " + dspBk.id),
                        React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "Provider: " + (((_a = dspBk.provider) === null || _a === void 0 ? void 0 : _a.name) || "Worker/Provider") + " · " + fmt(dspBk.amount || 0)),
                        React.createElement("div", { style: { fontSize: 10, color: C.orange, marginTop: 4, fontWeight: 800 } }, "Admin-only full details will be attached automatically.")),
                    React.createElement("div", { style: S.lbl }, "Issue type"),
                    reasons.map(l => (React.createElement("div", { key: l, style: S.oi(dspR === l), onClick: () => setDspR(l) },
                        React.createElement("span", null, l),
                        dspR === l && React.createElement("span", { style: { color: C.red } }, "✓")))),
                    React.createElement("div", { style: S.lbl }, "Explain the problem"),
                    React.createElement("textarea", { style: Object.assign(Object.assign({}, S.inp), { minHeight: 92, resize: "vertical", marginBottom: 12 }), placeholder: "Required: describe what happened...", value: dspDetails, onChange: e => setDspDetails(e.target.value) }),
                    React.createElement("div", { style: S.lbl }, "Preferred resolution"),
                    React.createElement("select", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 12 }), value: dspResolution, onChange: e => setDspResolution(e.target.value) }, ["Admin review", "I want refund", "I want partial refund", "I want provider to fix the issue", "I want admin to contact me", "I only want to report this provider"].map(x => React.createElement("option", { key: x, value: x }, x))),
                    React.createElement("div", { style: S.lbl }, "Evidence photo (optional)"),
                    React.createElement("label", { style: { display: "block", border: "1px dashed #FFCDD2", background: "#FFF7ED", borderRadius: 12, padding: 12, textAlign: "center", fontSize: 12, color: C.orange, fontWeight: 900, cursor: "pointer", marginBottom: 10 } }, "📷 Upload evidence", React.createElement("input", { type: "file", accept: "image/*", style: { display: "none" }, onChange: e => { if(e.target.files && e.target.files[0]) addDspEvidence(e.target.files[0]); e.target.value = ""; } })),
                    dspEvidence && React.createElement("img", { src: dspEvidence, style: { width: "100%", maxHeight: 160, objectFit: "cover", borderRadius: 12, border: "1px solid " + C.border, marginBottom: 12 } }),
                    React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 12, borderRadius: 12, opacity: canSubmit ? 1 : 0.45 }), onClick: submitDispute }, "Submit Dispute")))));
    };
    const renderInvoice = () => {
        var _a, _b, _c;
        if (!selBk)
            return null;
        const tax = Math.round(selBk.amount * VAT);
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("dashboard") }, "\u2190"),
                React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Tax Invoice")),
            React.createElement("div", { style: { margin: 14, background: C.white, borderRadius: 18, padding: 20, boxShadow: "0 4px 20px rgba(0,0,0,.07)", border: "1px solid " + C.border } },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 16 } },
                    React.createElement("div", null,
                        React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: C.red } }, "GharSewa"),
                        React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "PAN: 123456789 \u00B7 Kathmandu, Nepal")),
                    React.createElement("div", { style: { textAlign: "right" } },
                        React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: C.red } }, selBk.id),
                        React.createElement("div", { style: { fontSize: 9, color: C.muted } }, new Date().toLocaleDateString()))),
                [["Provider", (_a = selBk.provider) === null || _a === void 0 ? void 0 : _a.name], ["Service", svcLbl((_b = selBk.provider) === null || _b === void 0 ? void 0 : _b.service)], ["Date", new Date(selBk.date).toLocaleString()], ["Address", selBk.addr || selBk.address], ["Payment", (_c = selBk.payment) === null || _c === void 0 ? void 0 : _c.toUpperCase()], ["Sub-total", fmt(selBk.amount)], ["VAT (13%)", fmt(tax)], ["Total Due", fmt(selBk.amount + tax)]].map(([k, v]) => (React.createElement("div", { key: k, style: S.row },
                    React.createElement("span", { style: { color: C.muted } }, k),
                    React.createElement("span", { style: { fontWeight: k === "Total Due" ? 800 : 600, color: k === "Total Due" ? C.red : C.text } }, v)))),
                React.createElement("div", { style: { marginTop: 14, paddingTop: 10, borderTop: "1px solid " + C.border, fontSize: 10, color: C.muted, textAlign: "center" } }, "Computer-generated invoice \u00B7 hello@gharsewa.com.np"))));
    };
    const renderNotifs = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "14px 16px 18px" } },
            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                React.createElement("div", null,
                    React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: C.white } }, "Notifications"),
                    React.createElement("div", { style: { fontSize: 10, color: "rgba(255,255,255,.7)" } }, unread + " unread")),
                unread > 0 && React.createElement("button", { style: { background: "rgba(255,255,255,.2)", border: "none", color: C.white, padding: "4px 10px", borderRadius: 18, fontSize: 10, cursor: "pointer", fontFamily: "inherit" }, onClick: () => { const u = notifs.map(n => (Object.assign(Object.assign({}, n), { read: true }))); setNotifs(u); ps("g8_notifs", u); } }, "Mark all read"))),
        React.createElement("div", { style: { padding: "12px 14px 0" } },
            React.createElement("div", { style: { display: "flex", gap: 7, marginBottom: 12 } }, [["all", "All"], ["unread", "Unread"]].map(([id, l]) => (React.createElement("button", { key: id, style: S.tab(notifFilter === id), onClick: () => setNotifFilter(id) }, l)))),
            notifs.filter(n => notifFilter === "all" || !n.read).length === 0
                ? React.createElement("div", { style: { textAlign: "center", padding: "48px 0", color: C.muted } },
                    React.createElement("div", { style: { fontSize: 48 } }, "\uD83D\uDD14"),
                    React.createElement("div", { style: { fontSize: 14, fontWeight: 600, marginTop: 10 } }, "No notifications"))
                : notifs.filter(n => notifFilter === "all" || !n.read).map(n => (React.createElement("div", { key: n.id, style: Object.assign(Object.assign({}, S.card), { margin: "0 0 10px", cursor: "pointer", background: n.read ? C.white : "#FFF8F8" }), onClick: () => { const u = notifs.map(x => x.id === n.id ? Object.assign(Object.assign({}, x), { read: true }) : x); setNotifs(u); ps("g8_notifs", u); } },
                    React.createElement("div", { style: { display: "flex", gap: 10 } },
                        React.createElement("span", { style: { fontSize: 22 } }, n.icon),
                        React.createElement("div", { style: { flex: 1 } },
                            React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, n.title),
                            React.createElement("div", { style: { fontSize: 12, color: C.muted } }, n.body),
                            React.createElement("div", { style: { fontSize: 9, color: C.muted, marginTop: 2 } }, n.time)),
                        !n.read && React.createElement("div", { style: { width: 8, height: 8, borderRadius: "50%", background: C.red, flexShrink: 0, marginTop: 4 } })))))),
        React.createElement("div", { style: { height: 80 } })));
    const renderLoyalty = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: { background: "linear-gradient(135deg," + lv.color + "," + lv.color + "CC)", padding: "18px 16px 22px" } },
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 14 } },
                React.createElement("span", { style: { fontSize: 38 } }, lv.icon),
                React.createElement("div", null,
                    React.createElement("div", { style: { fontSize: 20, fontWeight: 800, color: C.white } }, lv.name + " Member"),
                    React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.8)" } }, points.toLocaleString() + " pts"))),
            nextLv && React.createElement(React.Fragment, null,
                React.createElement("div", { style: { background: "rgba(255,255,255,.2)", borderRadius: 8, height: 7, overflow: "hidden" } },
                    React.createElement("div", { style: { width: prog + "%", height: "100%", background: C.white, borderRadius: 8 } })),
                React.createElement("div", { style: { fontSize: 10, color: "rgba(255,255,255,.8)", marginTop: 4 } }, (nextLv.min - points) + " pts to " + nextLv.name + " " + nextLv.icon))),
        React.createElement("div", { style: { padding: "12px 14px 100px" } },
            React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { margin: "0 0 12px", background: "#FFFDE7", border: "1px solid #FFE082" }) },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.orange, marginBottom: 6 } }, "How Points Work"),
                React.createElement("div", { style: { fontSize: 12, color: C.muted, lineHeight: 1.8 } }, "• Earn 1 point per NPR 100 transaction\n• NPR 1,000 transaction = 10 points\n• Successful referral = 100 points after invited user’s first booking/transaction\n• Rewards stay inside Settings")),
            pHist.length === 0
                ? React.createElement("div", { style: { textAlign: "center", padding: "30px 0", color: C.muted } }, "No points history yet. Book a service to start earning!")
                : pHist.map(h => (React.createElement("div", { key: h.id, style: Object.assign(Object.assign({}, S.card), { margin: "0 0 8px" }) },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between" } },
                        React.createElement("div", null,
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 600, color: C.text } }, h.reason),
                            React.createElement("div", { style: { fontSize: 10, color: C.muted } }, h.date)),
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 800, color: C.green } }, "+" + h.earned + " pts"))))))));
    const renderReferral = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: { background: "linear-gradient(135deg," + C.purple + ",#9C27B0)", padding: "16px 16px 20px" } },
            React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: C.white } }, "Refer and Earn"),
            React.createElement("div", { style: { fontSize: 11, color: "rgba(255,255,255,.8)" } }, "Earn 100 points after your invited user completes their first booking/transaction")),
        React.createElement("div", { style: { padding: "14px 14px 100px" } },
            myCode && (React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { margin: "0 0 14px", background: C.pbg, border: "1px solid " + C.purple + "33" }) },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.purple, marginBottom: 8 } }, "Your Referral Code"),
                React.createElement("div", { style: { background: C.white, borderRadius: 10, padding: "10px 16px", fontFamily: "monospace", fontSize: 24, fontWeight: 800, color: C.purple, letterSpacing: 4, textAlign: "center", marginBottom: 8 } }, myCode),
                React.createElement("div", { style: { fontSize: 11, color: C.muted, textAlign: "center", marginBottom: 10 } }, "Share with friends. You earn 100 points only after their first booking/transaction."),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", background: C.purple, padding: 10, borderRadius: 10, fontSize: 12 }), onClick: () => { var _a; try {
                        (_a = navigator.clipboard) === null || _a === void 0 ? void 0 : _a.writeText(myCode);
                    }
                    catch (_b) { } push("✅", "Copied!", "Share code with friends!"); } }, "Copy Code"))),
            React.createElement("div", { style: S.card },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Enter a Friend's Code"),
                React.createElement("div", { style: { display: "flex", gap: 8 } },
                    React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { flex: 1 }), placeholder: "e.g. GS8821", value: codeIn, onChange: e => setCodeIn(e.target.value.toUpperCase()) }),
                    React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { flex: "0 0 auto", padding: "10px 14px", borderRadius: 10, fontSize: 12 }), onClick: applyRef }, "Apply")),
                codeMsg && React.createElement("div", { style: { marginTop: 7, fontSize: 12, color: codeMsg.startsWith("✅") ? C.green : C.red, fontWeight: 600 } }, codeMsg)),
            refs.length > 0 && React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { margin: "10px 0 0", background: C.pbg, border: "1px solid " + C.purple + "33" }) },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.purple } }, "Referral Rewards"),
                React.createElement("div", { style: { fontSize: 10, color: C.muted, marginTop: 3 } }, refs.length + " referral code(s) saved. 100 points are added after the invited user completes their first booking/transaction.")))));
    const renderSupport = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "14px 16px 18px" } },
            React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: C.white } }, "Customer Support"),
            React.createElement("div", { style: { fontSize: 10, color: "rgba(255,255,255,.7)" } }, "Response within 2 hours via SMS")),
        React.createElement("div", { style: { padding: "12px 14px 0" } },
            React.createElement("div", { style: { display: "flex", gap: 7, marginBottom: 12 } }, [["new", "New Ticket"], ["mine", "My Tickets (" + tickets.length + ")"]].map(([id, l]) => (React.createElement("button", { key: id, style: S.tab(suppTab === id), onClick: () => setSuppTab(id) }, l)))),
            suppTab === "new" && (tickSent
                ? React.createElement("div", { style: { textAlign: "center", padding: "40px 0" } },
                    React.createElement("div", { style: { fontSize: 58, marginBottom: 12 } }, "\u2705"),
                    React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: C.text } }, "Ticket Submitted!"),
                    React.createElement("div", { style: { fontSize: 12, color: C.muted, marginTop: 6 } }, "Response within 2 hours."))
                : React.createElement(React.Fragment, null,
                    React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 } }, SUPP_C.map(c => (React.createElement("div", { key: c.id, style: { padding: 12, border: (tickCat === c.id ? "2px" : "1px") + " solid " + (tickCat === c.id ? C.red : C.border), borderRadius: 12, cursor: "pointer", background: tickCat === c.id ? "#FFF8F8" : C.white, textAlign: "center" }, onClick: () => setTickCat(c.id) },
                        React.createElement("div", { style: { fontSize: 22, marginBottom: 4 } }, c.i),
                        React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: tickCat === c.id ? C.red : C.text } }, c.l))))),
                    React.createElement("textarea", { style: Object.assign(Object.assign({}, S.inp), { minHeight: 80, resize: "vertical", marginBottom: 10 }), placeholder: "Describe your issue...", value: tickDesc, onChange: e => setTickDesc(e.target.value) }),
                    React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 11, borderRadius: 12, opacity: tickCat && tickDesc.trim() ? 1 : 0.4 }), onClick: submitTicket }, "Submit Ticket"))),
            suppTab === "mine" && tickets.map(tk => {
                const cat = SUPP_C.find(c => c.id === tk.category);
                return (React.createElement("div", { key: tk.id, style: S.card },
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: 4 } },
                        React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 6 } },
                            React.createElement("span", null, cat === null || cat === void 0 ? void 0 : cat.i),
                            React.createElement("span", { style: { fontSize: 12, fontWeight: 700, color: C.text } }, cat === null || cat === void 0 ? void 0 : cat.l)),
                        S.chip(C.al, C.ad, tk.status)),
                    React.createElement("div", { style: { fontSize: 12, color: C.muted } }, tk.description)));
            })),
        React.createElement("div", { style: { height: 80 } })));
    const renderFAQ = () => {
        const faqs = [
            { q: "How do I book a service?", a: "Browse → choose a provider → Book Now → select date/time → enter address → payment → confirm. Done in under 2 minutes!" },
            { q: "Are all providers verified?", a: "Yes! Every provider submits their Citizenship Card and a selfie. Our team manually verifies each one before they go live." },
            { q: "What payment methods are accepted?", a: "We accept eSewa, Khalti, and Cash on Service Day. All digital payments are fully secured." },
            { q: "Can I cancel a booking?", a: "Yes. Cancel 24+ hours before service for a full refund. 6-24 hours: 50% refund. Less than 6 hours: no refund." },
            { q: "How do rentals work?", a: "Tap Rent a Space → browse properties → choose daily/weekly/monthly → select dates → confirm. The host contacts you within 2 hours." },
            { q: "How do rewards and points work?", a: "Earn 1 point for every NPR 100 transaction. Example: NPR 1,000 = 10 points. A successful referral gives 100 points after the invited user completes their first booking/transaction." },
            { q: "What is the referral program?", a: "Share your referral code. You earn 100 points after the invited user completes their first booking or transaction." },
            { q: "How do I raise a dispute?", a: "Go to My Bookings → tap Dispute on a completed booking → describe the issue. Our team reviews within 24 hours." },
            { q: "What areas does GharSewa cover?", a: "Thamel, Baneshwor, New Road, Lalitpur, Bhaktapur, Patan, Koteshwor, Balaju, Chabahil, and Kirtipur. Expanding soon!" },
            { q: "Is there a mobile app?", a: "Open GharSewa in Chrome and tap Add to Home Screen to install it as a PWA app. Android and iOS apps coming soon!" },
        ];
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("more") }, "\u2190"),
                React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "FAQ")),
            React.createElement("div", { style: { padding: "12px 14px 100px" } }, faqs.map((f, i) => (React.createElement("div", { key: i, style: { background: C.white, borderRadius: 13, marginBottom: 8, border: "1px solid " + (faqOpen === i ? C.red : C.border), overflow: "hidden" } },
                React.createElement("div", { style: { padding: "13px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }, onClick: () => setFaqOpen(faqOpen === i ? null : i) },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, flex: 1, paddingRight: 10 } }, f.q),
                    React.createElement("span", { style: { fontSize: 14, color: C.red, flexShrink: 0, transform: faqOpen === i ? "rotate(180deg)" : "none", transition: "transform .2s" } }, "\u25BC")),
                faqOpen === i && React.createElement("div", { style: { padding: "0 16px 13px", fontSize: 12, color: C.muted, lineHeight: 1.7, borderTop: "1px solid " + C.surface } }, f.a)))))));
    };
    const renderSettings = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: S.fhdr },
            React.createElement("button", { style: S.back, onClick: () => setScreen("more") }, "←"),
            React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Settings")),
        React.createElement("div", { style: { padding: "14px 14px 100px" } },
            React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { margin: "0 0 14px", background: darkMode ? "#1E1E1E" : C.white, border: "1px solid " + (darkMode ? "#333" : C.border) }) },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 } },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: darkMode ? "#F5F5F5" : C.text } }, "👤 Personal Details"),
                    React.createElement("button", { style: { background: "none", border: "1px solid " + C.border, color: C.red, padding: "4px 10px", borderRadius: 8, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }, onClick: () => setSettingsMode(v => !v) }, settingsMode ? "Cancel" : "✏️ Edit")),
                [["Full Name","name","text","Your name"],["Phone","phone","tel","9800000000"],["Email","email","email","you@email.com"],["Address","address","text","Thamel, Kathmandu"]].map(([l,k,t,ph]) => React.createElement("div", {key:k, style:{marginBottom:10}}, React.createElement("div", {style:Object.assign(Object.assign({},S.lbl),{color:darkMode?"#AAA":C.muted})}, l), settingsMode ? React.createElement("input", {style:Object.assign(Object.assign({},S.inp),{fontSize:13,background:darkMode?"#2A2A2A":C.white,color:darkMode?"#F5F5F5":C.text,border:"1px solid "+(darkMode?"#444":C.border)}), type:t, placeholder:ph, value:settingsEdit[k]||"", onChange:e=>setSettingsEdit(p=>(Object.assign(Object.assign({},p),{[k]:e.target.value})))}) : React.createElement("div", {style:{fontSize:13,color:darkMode?"#F5F5F5":C.text,padding:"8px 0",borderBottom:"1px solid "+(darkMode?"#333":C.surface)}}, settingsEdit[k]||"Not set"))),
                settingsMode && React.createElement("button", {style:Object.assign(Object.assign({},S.btnG),{width:"100%",padding:10,borderRadius:11,fontSize:13}), onClick:()=>{setSettingsMode(false);const u=Object.assign(Object.assign({},user),settingsEdit);setUser(u);ps("g8_user",u);push("✅","Profile Updated","Your details have been saved.");}}, "💾 Save Profile")),
            React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { margin: "0 0 14px", background: darkMode ? "#1E1E1E" : C.white, border: "1px solid " + (darkMode ? "#333" : C.border) }) },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 } },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: darkMode ? "#F5F5F5" : C.text } }, "📍 Saved Addresses"),
                    React.createElement("button", { style: { border: "none", background: C.red, color: C.white, borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 800, cursor: "pointer" }, onClick: () => setAddrPickMode(v => !v) }, addrPickMode ? "Done" : "+ Add")),
                savedAddrs.map(a => React.createElement("div", {key:a.id, style:{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid "+(darkMode?"#333":C.surface)}}, React.createElement("div", null, React.createElement("div", {style:{fontSize:11,fontWeight:800,color:C.red}}, a.label), React.createElement("div", {style:{fontSize:12,color:darkMode?"#AAA":C.muted}}, a.addr)), React.createElement("button", {style:{border:"none",background:"#FFEBEE",color:C.red,borderRadius:7,padding:"3px 8px",fontSize:10,fontWeight:800,cursor:"pointer"},onClick:()=>{const next=savedAddrs.filter(x=>x.id!==a.id);setSavedAddrs(next);writeLS("g8_addrs",next);}}, "✕"))),
                addrPickMode && React.createElement("div", {style:{marginTop:10}}, React.createElement("input", {style:Object.assign(Object.assign({},S.inp),{marginBottom:6,fontSize:12}), placeholder:"Label (e.g. Home, Office)", value:newAddr.label, onChange:e=>setNewAddr(v=>Object.assign(Object.assign({},v),{label:e.target.value}))}), React.createElement("input", {style:Object.assign(Object.assign({},S.inp),{marginBottom:8,fontSize:12}), placeholder:"Full address", value:newAddr.addr, onChange:e=>setNewAddr(v=>Object.assign(Object.assign({},v),{addr:e.target.value}))}), React.createElement("button", {style:Object.assign(Object.assign({},S.btnG),{width:"100%",padding:8,fontSize:12}), onClick:()=>{if(!newAddr.label||!newAddr.addr)return;const next=[...savedAddrs,{id:Date.now().toString(),label:newAddr.label,addr:newAddr.addr}];setSavedAddrs(next);writeLS("g8_addrs",next);setNewAddr({label:"",addr:""});setAddrPickMode(false);push("📍","Address saved",newAddr.label+" added.");}}, "Save Address"))),
            React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { margin: "0 0 14px", background: darkMode ? "#1E1E1E" : C.white, border: "1px solid " + (darkMode ? "#333" : C.border) }) },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    React.createElement("div", null, React.createElement("div", {style:{fontSize:13,fontWeight:700,color:darkMode?"#F5F5F5":C.text}}, "🌙 Dark Mode"), React.createElement("div", {style:{fontSize:11,color:darkMode?"#AAA":C.muted}}, darkMode ? "Dark theme is on" : "Light theme is on")),
                    React.createElement("div", {style:{width:48,height:28,borderRadius:14,background:darkMode?C.green:C.border,position:"relative",cursor:"pointer",transition:"background 0.2s",flexShrink:0}, onClick:()=>{const next=!darkMode;setDarkMode(next);writeLS("g8_dark",next);}}, React.createElement("div", {style:{width:22,height:22,borderRadius:11,background:"#fff",position:"absolute",top:3,left:darkMode?23:3,transition:"left 0.2s",boxShadow:"0 1px 4px rgba(0,0,0,.3)"}})))),
            React.createElement("div", { style: { background: "#FFEBEE", border: "1px solid #FFCDD2", borderRadius: 15, padding: 13 } },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    React.createElement("div", null, React.createElement("div", {style:{fontSize:13,fontWeight:700,color:C.red}}, "Sign Out"), React.createElement("div", {style:{fontSize:10,color:C.muted}}, user === null || user === void 0 ? void 0 : user.name)),
                    React.createElement("button", {style:{background:C.red,border:"none",color:C.white,padding:"7px 14px",borderRadius:9,fontSize:11,cursor:"pointer",fontFamily:"inherit",fontWeight:700},onClick:doLogout}, "Logout"))))));
    const renderAbout = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: S.fhdr },
            React.createElement("button", { style: S.back, onClick: () => setScreen("more") }, "\u2190"),
            React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "About GharSewa")),
        React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "24px 16px 32px", textAlign: "center" } },
            React.createElement("div", { style: { fontSize: 52, marginBottom: 8 } }, "\uD83C\uDFE0"),
            React.createElement("div", { style: { fontSize: 22, fontWeight: 800, color: C.white } }, "GharSewa"),
            React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.75)", marginTop: 6, fontStyle: "italic" } }, "घरको काम, अब एक क्लिकमा")),
        React.createElement("div", { style: { padding: "14px 14px 0" } },
            React.createElement("div", { style: S.card },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 } }, "About Us"),
                React.createElement("div", { style: { fontSize: 12, color: C.muted, lineHeight: 1.8 } }, "GharSewa is Kathmandu Valley's first verified home services marketplace. We connect homeowners with trusted, ID-verified local service workers — plumbers, electricians, cleaners, and more.")),
            React.createElement("div", { style: S.card },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Contact"),
                contactSent
                    ? React.createElement("div", { style: { textAlign: "center", padding: "16px 0" } },
                        React.createElement("div", { style: { fontSize: 36, marginBottom: 8 } }, "\u2705"),
                        React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: C.text } }, "Message Sent!"))
                    : React.createElement(React.Fragment, null,
                        ["name", "email", "phone"].map(field => (React.createElement("div", { key: field, style: { marginBottom: 10 } },
                            React.createElement("div", { style: S.lbl }, field.charAt(0).toUpperCase() + field.slice(1)),
                            React.createElement("input", { style: S.inp, placeholder: field === "name" ? "Your full name" : field === "email" ? "your@email.com" : "+977 9XXXXXXXXX", value: contactForm[field], onChange: e => setContactForm(f => (Object.assign(Object.assign({}, f), { [field]: e.target.value }))) })))),
                        React.createElement("div", { style: { marginBottom: 12 } },
                            React.createElement("div", { style: S.lbl }, "Message"),
                            React.createElement("textarea", { style: Object.assign(Object.assign({}, S.inp), { minHeight: 80, resize: "vertical" }), placeholder: "How can we help?", value: contactForm.msg, onChange: e => setContactForm(f => (Object.assign(Object.assign({}, f), { msg: e.target.value }))) })),
                        React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { width: "100%", padding: 12, borderRadius: 12 }), onClick: () => { setContactSent(true); push("✅", "Message Received", "We will reply within 24 hours."); } }, "Send Message")),
                React.createElement("div", { style: { marginTop: 14, display: "flex", flexDirection: "column", gap: 7 } }, [["📍", "Office", "Thamel, Kathmandu, Nepal"], ["📞", "Phone", "+977 01-XXXXXXX"], ["📧", "Email", "hello@gharsewa.com.np"]].map(([i, l, v]) => (React.createElement("div", { key: l, style: { display: "flex", gap: 8, fontSize: 12 } },
                    React.createElement("span", null, i),
                    React.createElement("span", { style: { color: C.muted, width: 50, flexShrink: 0 } }, l + ":"),
                    React.createElement("span", { style: { color: C.text, fontWeight: 600 } }, v))))))),
        React.createElement("div", { style: { height: 80 } })));
    const renderPlans = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: S.fhdr },
            React.createElement("button", { style: S.back, onClick: () => setScreen("more") }, "\u2190"),
            React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Subscription Plans")),
        React.createElement("div", { style: { background: "linear-gradient(135deg," + C.wg + "," + C.wl + ")", padding: "20px 16px 28px", textAlign: "center" } },
            React.createElement("div", { style: { fontSize: 48, marginBottom: 8 } }, "\uD83C\uDFC6"),
            React.createElement("div", { style: { fontSize: 20, fontWeight: 800, color: C.white } }, "Provider Plans"),
            React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.8)", marginTop: 4 } }, "First 3 months FREE for founding providers")),
        React.createElement("div", { style: { padding: "14px 14px 100px" } }, PLANS.map(p => (React.createElement("div", { key: p.id, style: { background: C.white, border: (p.rec ? "2" : "1") + "px solid " + (p.rec ? p.color : C.border), borderRadius: 18, padding: 20, marginBottom: 14, position: "relative" } },
            p.rec && React.createElement("div", { style: { position: "absolute", top: -10, left: "50%", transform: "translateX(-50%)", background: p.color, color: C.white, fontSize: 11, fontWeight: 800, padding: "3px 16px", borderRadius: 20 } }, "MOST POPULAR"),
            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 } },
                React.createElement("div", null,
                    React.createElement("div", { style: { fontSize: 20, fontWeight: 800, color: p.color } }, p.name)),
                React.createElement("div", { style: { textAlign: "right" } },
                    React.createElement("div", { style: { fontSize: 28, fontWeight: 800, color: C.text } }, fmt(p.price)),
                    React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "/month"))),
            React.createElement("div", { style: { borderTop: "1px solid " + C.border, paddingTop: 12, marginBottom: 14 } }, p.features.map(f => (React.createElement("div", { key: f, style: { display: "flex", alignItems: "center", gap: 8, padding: "5px 0", fontSize: 13, color: C.text } },
                React.createElement("span", { style: { color: C.green, fontWeight: 800 } }, "✓"),
                f)))),
            (selPlan === null || selPlan === void 0 ? void 0 : selPlan.id) === p.id
                ? React.createElement("div", { style: { background: "#F0FFF4", borderRadius: 12, padding: 12, border: "1px solid " + C.gbr } },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.green, marginBottom: 10 } }, "Pay via:"),
                    React.createElement("div", { style: { display: "flex", gap: 8 } }, [["eSewa", "#3E7D44"], ["Khalti", "#5C2D91"]].map(([l, col]) => (React.createElement("button", { key: l, style: { flex: 1, background: col, border: "none", color: C.white, padding: "10px 0", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }, onClick: () => { try { const subs = JSON.parse(localStorage.getItem("g8_admin_customer_subscriptions") || "[]"); const sub = { id: "SUB-" + Date.now(), customer: (user && user.name) || form.name || "Customer", phone: (user && user.phone) || form.phone, plan: p.id, planName: p.name, amount: p.price, gateway: l, status: "active", expires: addDaysISO(30), createdAt: new Date().toISOString() }; localStorage.setItem("g8_admin_customer_subscriptions", JSON.stringify([sub, ...subs.filter(x => x.phone !== sub.phone)])); } catch(e) {} setSelPlan(null); push("✅", "Plan Activated!", p.name + " plan is now active."); } }, "Pay " + l)))))
                : React.createElement("button", { style: { background: p.color, border: "none", color: C.white, width: "100%", padding: "13px 0", borderRadius: 12, fontSize: 14, fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }, onClick: () => setSelPlan(p) }, "Get " + p.name + " — " + fmt(p.price) + "/mo")))))));
    const renderDocUpload = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: S.fhdr },
            React.createElement("button", { style: S.back, onClick: () => setScreen("more") }, "\u2190"),
            React.createElement("div", { style: { fontSize: 15, fontWeight: 700, color: C.text } }, "Document Upload")),
        React.createElement("div", { style: { padding: "14px 14px 0" } },
            React.createElement("div", { style: { background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: 12, padding: 12, marginBottom: 14 } },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.orange, marginBottom: 4 } }, "Verification Required"),
                React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "Documents securely stored. Verification takes 24-48 hours. SMS notification on approval.")),
            [{ key: "citizenship", icon: "🪪", title: "Citizenship Card", sub: "Front + Back photo required" }, { key: "selfie", icon: "🤳", title: "Selfie / Face Photo", sub: "Clear photo holding your ID" }].map(doc => (React.createElement("div", { key: doc.key, style: { background: uploadedDocs[doc.key] ? "#F0FFF4" : C.white, border: (uploadedDocs[doc.key] ? "2" : "1") + "px solid " + (uploadedDocs[doc.key] ? C.green : C.border), borderRadius: 16, padding: 16, marginBottom: 12 } },
                React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center", marginBottom: 10 } },
                    React.createElement("div", { style: { width: 48, height: 48, background: uploadedDocs[doc.key] ? C.gbg : C.surface, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 } }, uploadedDocs[doc.key] ? "✅" : doc.icon),
                    React.createElement("div", { style: { flex: 1 } },
                        React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, doc.title),
                        React.createElement("div", { style: { fontSize: 11, color: C.muted } }, doc.sub))),
                React.createElement("div", { style: { border: "2px dashed " + (uploadedDocs[doc.key] ? C.green : C.border), borderRadius: 10, padding: "16px", textAlign: "center", cursor: "pointer", background: uploadedDocs[doc.key] ? "#F0FFF4" : "#FAFAFA" }, onClick: () => setUploadedDocs(d => (Object.assign(Object.assign({}, d), { [doc.key]: true }))) }, uploadedDocs[doc.key]
                    ? React.createElement("div", null,
                        React.createElement("div", { style: { fontSize: 24, marginBottom: 4 } }, "\u2705"),
                        React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.green } }, "Uploaded Successfully"))
                    : React.createElement("div", null,
                        React.createElement("div", { style: { fontSize: 24, marginBottom: 4 } }, "\uD83D\uDCE4"),
                        React.createElement("div", { style: { fontSize: 12, color: C.muted } }, "Tap to upload"),
                        React.createElement("div", { style: { fontSize: 10, color: C.muted, marginTop: 2 } }, "JPG, PNG \u2014 max 5MB")))))),
            React.createElement("div", { style: { background: C.white, border: "1px solid " + C.border, borderRadius: 16, padding: 16, marginBottom: 14 } },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 4 } }, "Portfolio Photos (Optional)"),
                React.createElement("div", { style: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 } },
                    uploadedDocs.portfolio.map((_, i) => (React.createElement("div", { key: i, style: { width: 64, height: 64, background: C.gbg, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, position: "relative" } },
                        "🖼️",
                        React.createElement("button", { style: { position: "absolute", top: -4, right: -4, background: C.red, border: "none", color: C.white, width: 18, height: 18, borderRadius: 9, fontSize: 10, cursor: "pointer" }, onClick: () => setUploadedDocs(d => (Object.assign(Object.assign({}, d), { portfolio: d.portfolio.filter((_, j) => j !== i) }))) }, "✕")))),
                    uploadedDocs.portfolio.length < 6 && (React.createElement("div", { style: { width: 64, height: 64, border: "2px dashed " + C.border, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 24, color: C.muted }, onClick: () => setUploadedDocs(d => (Object.assign(Object.assign({}, d), { portfolio: [...d.portfolio, "photo"] }))) }, "+")))),
            React.createElement("button", { style: Object.assign(Object.assign({}, S.btnG), { width: "100%", padding: 13, borderRadius: 12, fontSize: 14, opacity: uploadedDocs.citizenship && uploadedDocs.selfie ? 1 : 0.4 }), onClick: () => { if (uploadedDocs.citizenship && uploadedDocs.selfie) {
                    push("📄", "Documents Submitted", "Under review — expect SMS in 24 hrs.");
                    setScreen("more");
                } } }, uploadedDocs.citizenship && uploadedDocs.selfie ? "Submit for Verification" : "Upload Required Documents First")),
        React.createElement("div", { style: { height: 80 } })));
    const renderMore = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "14px 16px 18px" } },
            React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: C.white } }, "More")),
        React.createElement("div", { style: { padding: 14 } },
            [
                { icon: "🌟", l: "Rewards and Points", sub: points + " pts · " + lv.name + " " + lv.icon, sc: "loyalty", col: lv.color },
                { icon: "🎁", l: "Refer and Earn", sub: "Earn 100 points after invited user’s first booking", sc: "referral", col: C.purple },
                { icon: "⚙️", l: "Settings", sub: "Profile, notifications, language", sc: "settings", col: C.blue },
                { icon: "📄", l: "Upload Documents", sub: "For provider verification", sc: "docupload", col: C.blue },
                { icon: "🎧", l: "Customer Support", sub: tickets.length + " open ticket(s)", sc: "support", col: C.red },
                { icon: "❓", l: "FAQ", sub: "Help and frequently asked questions", sc: "faq", col: C.purple },
                { icon: "ℹ️", l: "About and Contact", sub: "GharSewa info and contact us", sc: "about", col: C.red },
            ].map(item => (React.createElement("div", { key: item.sc, style: { background: C.white, borderRadius: 15, padding: 13, marginBottom: 8, border: "1px solid " + C.border, cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }, onClick: () => setScreen(item.sc) },
                React.createElement("div", { style: { width: 42, height: 42, borderRadius: 12, background: item.col + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 } }, item.icon),
                React.createElement("div", { style: { flex: 1 } },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, item.l),
                    React.createElement("div", { style: { fontSize: 10, color: C.muted, marginTop: 1 } }, item.sub)),
                React.createElement("span", { style: { color: C.muted, fontSize: 18 } }, "›")))),
            React.createElement("div", { style: { background: "#FFEBEE", border: "1px solid #FFCDD2", borderRadius: 15, padding: 13 } },
                React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center" } },
                    React.createElement("div", null,
                        React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.red } }, "Sign Out"),
                        React.createElement("div", { style: { fontSize: 10, color: C.muted } }, (user === null || user === void 0 ? void 0 : user.name) + " · " + (user === null || user === void 0 ? void 0 : user.phone))),
                    React.createElement("button", { style: { background: C.red, border: "none", color: C.white, padding: "7px 14px", borderRadius: 9, fontSize: 11, cursor: "pointer", fontFamily: "inherit", fontWeight: 700 }, onClick: doLogout }, "Logout")))),
        React.createElement("div", { style: { height: 80 } })));
    const renderRentalDetail = () => {
        if (!selR)
            return null;
        const area = AREAS.find(a => a.id === selR.area);
        const rtype = RTYPES.find(t => t.id === selR.type);
        const isSaved = !!savedR.find(s => s.id === selR.id);
        const amenCount = selR.amen ? selR.amen.length : 0;
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("home") }, "\u2190"),
                React.createElement("div", { style: { flex: 1, fontSize: 14, fontWeight: 700, color: C.text } }, "Property Details"),
                React.createElement("button", { style: { background: "none", border: "none", fontSize: 20, cursor: "pointer" }, onClick: () => toggleSaveR(selR) }, isSaved ? "❤️" : "🤍")),
            React.createElement("div", { style: { background: "linear-gradient(135deg," + C.ad + ",#1976D2)", height: 150, display: "flex", alignItems: "center", justifyContent: "center" } },
                React.createElement("span", { style: { fontSize: 70 } }, selR.img)),
            React.createElement("div", { style: { margin: "-18px 14px 12px", background: C.white, borderRadius: 18, padding: 18, boxShadow: "0 4px 20px rgba(0,0,0,.1)", border: "1px solid " + C.abr } },
                React.createElement("div", { style: { fontSize: 18, fontWeight: 800, color: C.text, marginBottom: 4 } }, selR.title),
                React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 10 } }, "📍 " + selR.addr),
                React.createElement("div", { style: { display: "flex", justifyContent: "space-around", borderTop: "1px solid " + C.surface, paddingTop: 12 } }, [[selR.bd > 0 ? selR.bd + " BHK" : "Studio", "Beds"], [selR.ba + " Bath", "Bathrooms"], [selR.sqft + " sqft", "Area"]].map(([v, l]) => (React.createElement("div", { key: l, style: { textAlign: "center" } },
                    React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: C.ad } }, v),
                    React.createElement("div", { style: { fontSize: 10, color: C.muted } }, l)))))),
            React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { border: "1px solid " + C.abr }) },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Pricing"),
                [["Per Night", fmt(selR.dR)], ["Per Week", fmt(selR.wR)], ["Per Month", fmt(selR.mR)]].map(([k, v]) => (React.createElement("div", { key: k, style: S.row },
                    React.createElement("span", { style: { color: C.muted } }, k),
                    React.createElement("span", { style: { fontWeight: 700, color: C.ad } }, v))))),
            React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { border: "1px solid " + C.abr }) },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 8 } }, "About"),
                React.createElement("div", { style: { fontSize: 12, color: C.muted, lineHeight: 1.7 } }, selR.desc)),
            React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { border: "1px solid " + C.abr }) },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 10 } }, "Amenities (" + amenCount + ")"),
                React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 } }, selR.amen.map(a => (React.createElement("div", { key: a, style: { display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: C.text } },
                    React.createElement("span", { style: { color: C.green, fontWeight: 800 } }, "✓"),
                    a))))),
            React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { border: "1px solid " + C.abr }) },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 8 } }, "House Rules"),
                selR.rules.map((rule, i) => (React.createElement("div", { key: i, style: { fontSize: 11, color: C.muted, marginBottom: 5, display: "flex", gap: 7 } },
                    React.createElement("span", { style: { color: C.orange } }, "•"),
                    rule)))),
            React.createElement("div", { style: Object.assign(Object.assign({}, S.card), { border: "1px solid " + C.abr }) },
                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text, marginBottom: 8 } }, "Host"),
                React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center" } },
                    React.createElement("div", { style: { width: 40, height: 40, background: C.al, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 } }, "\uD83D\uDC64"),
                    React.createElement("div", null,
                        React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, selR.host),
                        selR.vrf && React.createElement("span", { style: { fontSize: 9, background: C.gbg, color: C.green, fontWeight: 700, padding: "1px 7px", borderRadius: 8 } }, "✓ Verified Host")))),
            React.createElement("div", { style: { padding: "0 14px 100px" } },
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnB), { width: "100%", padding: "13px 0", borderRadius: 12, fontSize: 14, opacity: selR.avail ? 1 : 0.5 }), onClick: () => { if (selR.avail) {
                        setRbStep(1);
                        setRbDur(rdur);
                        setScreen("rentalBook");
                    } } }, selR.avail ? "Reserve This Property" : "Currently Unavailable"))));
    };
    const renderRentalBook = () => {
        if (!selR)
            return null;
        const rv = rRateV(selR, rbDur);
        const base = rv * rbQty;
        const final = Math.max(0, base - rPromoDisc);
        const durL = rbDur === "daily" ? "night(s)" : rbDur === "weekly" ? "week(s)" : "month(s)";
        return (React.createElement(React.Fragment, null,
            React.createElement("div", { style: S.fhdr },
                React.createElement("button", { style: S.back, onClick: () => setScreen("rentalDetail") }, "\u2190"),
                React.createElement("div", null,
                    React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: C.text } }, "Reserve Property"),
                    React.createElement("div", { style: { fontSize: 10, color: C.muted } }, selR.title))),
            React.createElement("div", { style: { display: "flex", gap: 5, padding: "10px 16px 0" } }, [1, 2, 3, 4].map(n => React.createElement("div", { key: n, style: S.bstep(n <= rbStep) }))),
            rbStep === 1 && (React.createElement("div", { style: S.sc },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.ad, marginBottom: 12 } }, "Duration"),
                RDURS.map(d => (React.createElement("div", { key: d.id, style: S.ob(rbDur === d.id), onClick: () => setRbDur(d.id) },
                    React.createElement("div", null,
                        React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text } }, d.label),
                        React.createElement("div", { style: { fontSize: 10, color: C.muted } }, rRateL(selR, d.id))),
                    rbDur === d.id && React.createElement("span", { style: { color: C.ad, fontWeight: 800 } }, "✓")))),
                React.createElement("div", { style: { background: C.al, borderRadius: 13, padding: 13, border: "1px solid " + C.abr, marginTop: 4 } },
                    React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.ad, marginBottom: 10 } }, "How many " + (rbDur === "daily" ? "nights" : rbDur === "weekly" ? "weeks" : "months") + "?"),
                    React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 14, justifyContent: "center" } },
                        React.createElement("button", { style: { width: 38, height: 38, borderRadius: 19, background: C.ad, border: "none", color: C.white, fontSize: 18, cursor: "pointer" }, onClick: () => setRbQty(q => Math.max(1, q - 1)) }, "−"),
                        React.createElement("div", { style: { fontSize: 26, fontWeight: 800, color: C.ad, minWidth: 48, textAlign: "center" } }, rbQty),
                        React.createElement("button", { style: { width: 38, height: 38, borderRadius: 19, background: C.ad, border: "none", color: C.white, fontSize: 18, cursor: "pointer" }, onClick: () => setRbQty(q => q + 1) }, "+")),
                    React.createElement("div", { style: { textAlign: "center", fontSize: 11, color: C.muted, marginTop: 6 } }, rbQty + " " + durL + " · " + fmt(base) + " total")),
                React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 } },
                    React.createElement("div", null,
                        React.createElement("div", { style: S.lbl }, "Check-In"),
                        React.createElement("input", { type: "date", style: S.inp, value: rbIn, onChange: e => setRbIn(e.target.value), min: new Date().toISOString().split("T")[0] })),
                    React.createElement("div", null,
                        React.createElement("div", { style: S.lbl }, "Check-Out"),
                        React.createElement("input", { type: "date", style: S.inp, value: rbOut, onChange: e => setRbOut(e.target.value), min: rbIn || new Date().toISOString().split("T")[0] }))),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnB), { width: "100%", padding: 11, borderRadius: 12, marginTop: 12, opacity: rbIn && rbQty > 0 ? 1 : 0.5 }), onClick: () => rbIn && rbQty > 0 && setRbStep(2) }, "Next"))),
            rbStep === 2 && (React.createElement("div", { style: S.sc },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.ad, marginBottom: 12 } }, "Your Information"),
                React.createElement("div", { style: S.lbl }, "Full Name"),
                React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 10 }), value: (user === null || user === void 0 ? void 0 : user.name) || "", readOnly: true }),
                React.createElement("div", { style: S.lbl }, "Phone"),
                React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 10 }), value: "+977-" + ((user === null || user === void 0 ? void 0 : user.phone) || ""), readOnly: true }),
                React.createElement("div", { style: S.lbl }, "Special Requests"),
                React.createElement("textarea", { style: Object.assign(Object.assign({}, S.inp), { minHeight: 70, resize: "vertical", marginBottom: 12 }), placeholder: "Early check-in, parking...", value: rbNote, onChange: e => setRbNote(e.target.value) }),
                React.createElement("div", { style: { display: "flex", gap: 8 } },
                    React.createElement("button", { style: S.btnS, onClick: () => setRbStep(1) }, "←"),
                    React.createElement("button", { style: S.btnB, onClick: () => setRbStep(3) }, "Next")))),
            rbStep === 3 && (React.createElement("div", { style: S.sc },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.ad, marginBottom: 12 } }, "Payment"),
                [["esewa", "eSewa", "🟢"], ["khalti", "Khalti", "🟣"], ["cash", "Cash / Bank Transfer", "💵"]].map(([id, l, ic]) => (React.createElement("div", { key: id, style: S.ob(rbPay === id), onClick: () => setRbPay(id) },
                    React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } },
                        React.createElement("span", null, ic),
                        React.createElement("span", { style: { fontWeight: 600 } }, l)),
                    rbPay === id && React.createElement("span", { style: { color: C.ad } }, "✓")))),
                React.createElement("div", { style: { background: C.al, border: "1px solid " + C.abr, borderRadius: 11, padding: 10, marginTop: 4 } },
                    React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: C.ad, marginBottom: 7 } }, "Promo Code"),
                    React.createElement("div", { style: { display: "flex", gap: 7 } },
                        React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { flex: 1, fontSize: 12, padding: "7px 10px" }), placeholder: "RENT500, VILLA1000, WELCOME100", value: rPromo, onChange: e => setRPromo(e.target.value.toUpperCase()) }),
                        React.createElement("button", { style: Object.assign(Object.assign({}, S.btnB), { flex: "0 0 auto", padding: "7px 12px", borderRadius: 9, fontSize: 11 }), onClick: applyRPromo }, "Apply")),
                    rPromoMsg && React.createElement("div", { style: { marginTop: 5, fontSize: 11, color: rPromoMsg.startsWith("✅") ? C.green : C.red, fontWeight: 600 } }, rPromoMsg)),
                React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 10 } },
                    React.createElement("button", { style: S.btnS, onClick: () => setRbStep(2) }, "←"),
                    React.createElement("button", { style: S.btnB, onClick: () => setRbStep(4) }, "Next")))),
            rbStep === 4 && (React.createElement("div", { style: S.sc },
                React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.ad, marginBottom: 12 } }, "Confirm Reservation"),
                React.createElement("div", { style: { background: C.al, borderRadius: 12, padding: 12, marginBottom: 12, border: "1px solid " + C.abr, display: "flex", gap: 12, alignItems: "center" } },
                    React.createElement("span", { style: { fontSize: 34 } }, selR.img),
                    React.createElement("div", null,
                        React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: C.text } }, selR.title),
                        React.createElement("div", { style: { fontSize: 10, color: C.muted } }, "📍 " + aName(selR.area)))),
                [["Check-In", rbIn || "—"], ["Check-Out", rbOut || "—"], ["Duration", rbQty + " " + durL], ["Payment", rbPay.toUpperCase()], ["Base Rate", fmt(rv) + " x " + rbQty], ...(rPromoDisc > 0 ? [["Promo", "-" + fmt(rPromoDisc)]] : []), ["Total", fmt(final)]].map(([k, v]) => (React.createElement("div", { key: k, style: S.row },
                    React.createElement("span", { style: { color: C.muted } }, k),
                    React.createElement("span", { style: { fontWeight: k === "Total" ? 800 : 600, color: k === "Total" ? C.ad : k === "Promo" ? C.green : C.text } }, v)))),
                React.createElement("div", { style: { background: "#F0F7FF", borderRadius: 9, padding: "7px 11px", fontSize: 11, color: C.ad, margin: "8px 0" } }, "Earn " + Math.floor(final * PPR) + " loyalty points!"),
                React.createElement("div", { style: { background: "#FFF8F0", borderRadius: 9, padding: "7px 11px", fontSize: 11, color: C.orange, marginBottom: 12 } }, "Full refund if cancelled 48h+ before check-in"),
                React.createElement("div", { style: { display: "flex", gap: 8 } },
                    React.createElement("button", { style: S.btnS, onClick: () => setRbStep(3) }, "←"),
                    React.createElement("button", { style: Object.assign(Object.assign({}, S.btnB), { flex: 2, padding: 11, borderRadius: 11 }), onClick: confirmRental }, "Confirm and Pay")))),
            React.createElement("div", { style: { height: 100 } })));
    };
    const renderRentalOk = () => {
        var _a;
        return (React.createElement("div", { style: { textAlign: "center", padding: "60px 24px" } },
            React.createElement("div", { style: { fontSize: 68, marginBottom: 14 } }, "\uD83C\uDFE0"),
            React.createElement("div", { style: { fontSize: 22, fontWeight: 800, color: C.text, marginBottom: 8 } }, "Reservation Confirmed!"),
            React.createElement("div", { style: { fontSize: 13, color: C.muted, marginBottom: 22 } }, "SMS sent. Host will contact you within 2 hours."),
            React.createElement("div", { style: { background: C.al, border: "1px solid " + C.abr, borderRadius: 18, padding: 18, marginBottom: 20, display: "inline-block" } },
                React.createElement("div", { style: { fontSize: 32, fontWeight: 800, color: C.ad } }, "+" + Math.floor((((_a = rentalBks[0]) === null || _a === void 0 ? void 0 : _a.amount) || 0) * PPR) + " pts"),
                React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "Loyalty points earned!")),
            React.createElement("div", { style: { fontSize: 11, color: C.muted } }, "Redirecting to dashboard...")));
    };
    // ── ONBOARDING ──────────────────────────────────────────────────
    if (appState === "admin")
        return React.createElement(AdminShell, { onLogout: doLogout });
    if (appState === "worker")
        return React.createElement(WorkerShell, { workerData: workerData, onLogout: doLogout, lang: lang, setLang: setLang });
    if (appState === "loading")
        return (React.createElement("div", { style: { fontFamily: "system-ui,sans-serif", maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" } },
            React.createElement("div", { style: { fontSize: 62, marginBottom: 14 } }, "\uD83C\uDFE0"),
            React.createElement("div", { style: { fontSize: 22, fontWeight: 800, color: C.white } }, "GharSewa"),
            React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.7)", marginTop: 5 } }, "Loading...")));
    if (appState === "onboarding") {
        const authAccent = role === "worker" ? "#16A34A" : role === "admin" ? "#5B3FD6" : C.orange;
        const authSoft = role === "worker" ? "#ECFDF3" : role === "admin" ? "#F3F0FF" : "#FFF4EC";
        const inputWrap = { display: "flex", alignItems: "center", gap: 10, border: "1px solid #E5E7EB", background: C.white, borderRadius: 12, padding: "0 12px", height: 46, marginBottom: 12 };
        const cleanInput = { border: "none", outline: "none", flex: 1, fontSize: 14, fontFamily: "inherit", background: "transparent", color: C.text };
        const authBtn = { width: "100%", border: "none", borderRadius: 13, padding: "14px 0", background: "linear-gradient(135deg,#FF6A00,#F04B16)", color: C.white, fontWeight: 900, fontSize: 15, fontFamily: "inherit", cursor: "pointer", boxShadow: "0 10px 22px rgba(255,88,20,.22)" };
        const roleTabs = () => React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", border: "1px solid #E5E7EB", borderRadius: 12, overflow: "hidden", marginBottom: 18, background: C.white } },
            [["customer", "👤", "Customer", C.orange], ["worker", "👷", "Worker", "#16A34A"], ["admin", "🛡️", "Admin", "#5B3FD6"]].map(([id, ic, label, col]) => React.createElement("button", { key: id, style: { border: "none", borderRight: id !== "admin" ? "1px solid #E5E7EB" : "none", background: role === id ? (id === "customer" ? "#FFF4EC" : id === "worker" ? "#ECFDF3" : "#F3F0FF") : C.white, padding: "12px 4px", color: role === id ? col : C.text, fontWeight: 800, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }, onClick: () => { setRole(id); setForm(f => (Object.assign(Object.assign({}, f), { otpSent: false, otp: "" }))); } },
                React.createElement("div", { style: { fontSize: 18, marginBottom: 3 } }, ic), label)));
        const openAuth = (r, mode) => { setRole(r); setAuthMode(mode); setObStep(3); setForm(f => (Object.assign(Object.assign({}, f), { otpSent: false, otp: "" }))); };
        if (obStep === 1)
            return (React.createElement("div", { style: { fontFamily: "system-ui,sans-serif", maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: "linear-gradient(150deg," + C.red + "," + C.redL + "," + C.orange + ")", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center" } },
                React.createElement("div", { style: { position: "absolute", top: 16, right: 16 } }, React.createElement(LanguageToggle, { lang: lang, setLang: setLang })),
                React.createElement("div", { style: { fontSize: 78, marginBottom: 18 } }, "\uD83C\uDFE0"),
                React.createElement("div", { style: { fontSize: 34, fontWeight: 800, color: C.white, lineHeight: 1.2, marginBottom: 8 } }, "GharSewa"),
                React.createElement("div", { style: { fontSize: 16, color: "rgba(255,255,255,.9)", fontWeight: 700, marginBottom: 4 } }, "घरसेवा"),
                React.createElement("div", { style: { fontSize: 12, color: "rgba(255,255,255,.7)", marginBottom: 30 } }, "41 Services \u00B7 10 Rentals \u00B7 Kathmandu Valley"),
                React.createElement("div", { style: { display: "flex", gap: 10, marginBottom: 28, flexWrap: "wrap", justifyContent: "center" } }, [["41", "Services"], ["10", "Rentals"], ["10+", "Workers"], ["4.8★", "Rating"]].map(([v, l]) => (React.createElement("div", { key: l, style: { background: "rgba(255,255,255,.2)", borderRadius: 13, padding: "9px 15px", textAlign: "center", minWidth: 68 } },
                    React.createElement("div", { style: { fontSize: 17, fontWeight: 800, color: C.white } }, v),
                    React.createElement("div", { style: { fontSize: 9, color: "rgba(255,255,255,.75)" } }, l))))),
                React.createElement("button", { style: { background: C.white, border: "none", color: C.red, padding: "14px 48px", borderRadius: 15, fontSize: 16, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", width: "100%", maxWidth: 340 }, onClick: () => setObStep(2) }, "Get Started")));
        if (obStep === 2)
            return (React.createElement("div", { style: { fontFamily: "system-ui,sans-serif", maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: C.cream } },
                React.createElement("div", { style: { background: "linear-gradient(135deg," + C.red + "," + C.redL + ")", padding: "22px 20px 26px" } },
                    React.createElement("div", { style: { fontSize: 10, color: "rgba(255,255,255,.7)", marginBottom: 7, fontWeight: 600, textTransform: "uppercase" } }, "Step 1 of 3"),
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 } },
                        React.createElement("div", { style: { fontSize: 21, fontWeight: 800, color: C.white } }, "Who are you?"),
                        React.createElement(LanguageToggle, { lang: lang, setLang: setLang }))),
                React.createElement("div", { style: { padding: "20px 20px 0" } },
                    [
                        ["customer", "🏠", "Customer", "Book services, rent homes, and earn reward points.", ["Book instantly", "Rent rooms/villas", "Pay eSewa/Khalti", "Earn reward points"], "#B71C1C"],
                        ["worker", "👷", "Service Worker", "Offer services, receive bookings, earn money.", ["Get ID-verified", "Unlimited bookings", "Earnings dashboard", "3 months FREE"], "#2D6A4F"],
                        ["admin", "🛡️", "Admin", "Manage the entire GharSewa platform.", ["Verify providers", "All bookings", "Revenue dashboard", "Disputes and promo"], "#0D47A1"],
                    ].map(([id, ic, title, desc, feats, col]) => (React.createElement("div", { key: id, style: { background: role === id ? "#FFF8F8" : C.white, border: (role === id ? "2" : "1") + "px solid " + (role === id ? col : C.border), borderRadius: 18, padding: 16, marginBottom: 12, cursor: "pointer" }, onClick: () => setRole(id) },
                        React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "flex-start" } },
                            React.createElement("div", { style: { width: 48, height: 48, background: col + "18", borderRadius: 13, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 } }, ic),
                            React.createElement("div", { style: { flex: 1 } },
                                React.createElement("div", { style: { fontSize: 15, fontWeight: 800, color: C.text, marginBottom: 3 } }, title),
                                React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 8 } }, desc),
                                React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 4 } }, feats.map(f => React.createElement("span", { key: f, style: { fontSize: 9, background: col + "18", color: col, border: "1px solid " + col + "33", padding: "2px 7px", borderRadius: 9, fontWeight: 600 } }, f)))),
                            React.createElement("div", { style: { width: 20, height: 20, borderRadius: "50%", border: "2px solid " + (role === id ? col : C.border), background: role === id ? col : "transparent", flexShrink: 0, marginTop: 2, display: "flex", alignItems: "center", justifyContent: "center" } }, role === id && React.createElement("div", { style: { width: 8, height: 8, borderRadius: "50%", background: C.white } })))))),
                    React.createElement("button", { style: { background: role ? C.red : "#D1D5DB", border: "none", color: C.white, padding: "13px 0", borderRadius: 13, fontSize: 15, fontWeight: 800, cursor: role ? "pointer" : "not-allowed", fontFamily: "inherit", width: "100%" }, onClick: () => { if(role){ setAuthMode("signup"); setObStep(3); } } }, "Continue"),
                    React.createElement("button", { style: { marginTop: 10, background: C.white, border: "1px solid " + C.border, color: C.wg, padding: "12px 0", borderRadius: 13, fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", width: "100%" }, onClick: () => { setRole("worker"); setAuthMode("login"); setObStep(3); } }, "Approved Worker? Login with Email"))));
        if (obStep === 3)
            return (React.createElement("div", { style: { fontFamily: "system-ui,sans-serif", maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: "#FAFAFA", padding: "20px 18px", boxSizing: "border-box" } },
                React.createElement("button", { style: { border: "none", background: "transparent", fontSize: 28, cursor: "pointer", marginBottom: 20, color: C.text }, onClick: () => setObStep(1) }, "‹"),
                React.createElement("div", { style: { background: C.white, border: "1px solid #ECECEC", borderRadius: 22, padding: "24px 22px", boxShadow: "0 10px 32px rgba(0,0,0,.06)" } },
                    React.createElement("div", { style: { textAlign: "center", marginBottom: 22 } },
                        React.createElement("div", { style: { fontSize: 28, fontWeight: 950, color: C.text } }, role === "admin" ? "Admin Access" : authMode === "login" ? "Welcome Back!" : "Create Account"),
                        React.createElement("div", { style: { fontSize: 13, color: C.muted, marginTop: 5 } }, role === "admin" ? "Manage the GharSewa platform" : authMode === "login" ? "Login to your GharSewa account" : "Join GharSewa today")),
                    roleTabs(),
                    role !== "admin" && React.createElement("div", { style: { display: "flex", background: "#F5F5F5", borderRadius: 12, padding: 4, marginBottom: 16 } },
                        React.createElement("button", { style: { flex: 1, border: "none", borderRadius: 9, padding: "10px 0", background: authMode === "login" ? C.white : "transparent", color: authMode === "login" ? authAccent : C.muted, fontWeight: 900, cursor: "pointer", fontFamily: "inherit", boxShadow: authMode === "login" ? "0 3px 12px rgba(0,0,0,.06)" : "none" }, onClick: () => setAuthMode("login") }, "Login"),
                        React.createElement("button", { style: { flex: 1, border: "none", borderRadius: 9, padding: "10px 0", background: authMode === "signup" ? C.white : "transparent", color: authMode === "signup" ? authAccent : C.muted, fontWeight: 900, cursor: "pointer", fontFamily: "inherit", boxShadow: authMode === "signup" ? "0 3px 12px rgba(0,0,0,.06)" : "none" }, onClick: () => setAuthMode("signup") }, "Sign up")),
                    role === "admin" ? React.createElement("div", null,
                        React.createElement("div", { style: { textAlign: "center", fontSize: 44, marginBottom: 12 } }, "🛡️"),
                        React.createElement("div", { style: inputWrap }, React.createElement("span", null, "🔐"), React.createElement("input", { style: Object.assign(Object.assign({}, cleanInput), { textAlign: "center", letterSpacing: 5, fontWeight: 900 }), placeholder: "1234", type: "password", value: form.otp, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { otp: e.target.value }))) })),
                        React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 14, textAlign: "center" } }, "Demo code: 1234"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, authBtn), { background: isTestOtp(form.otp) ? "linear-gradient(135deg,#6554F0,#5B3FD6)" : "#D1D5DB" }), onClick: () => doAdmin() }, "Enter Admin Panel")) : role === "worker" && authMode === "login" ? React.createElement("div", null,
                        React.createElement("div", { style: { background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: 12, padding: 11, color: C.orange, fontSize: 12, marginBottom: 14, lineHeight: 1.45 } }, "Only admin-approved workers can login."),
                        React.createElement("label", { style: S.lbl }, "Email Address"),
                        React.createElement("div", { style: inputWrap }, React.createElement("span", null, "✉️"), React.createElement("input", { style: cleanInput, type: "email", placeholder: "worker@email.com", value: form.email, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { email: e.target.value }))) })),
                        React.createElement("label", { style: S.lbl }, "Password"),
                        React.createElement("div", { style: inputWrap }, React.createElement("span", null, "🔒"), React.createElement("input", { style: cleanInput, type: "password", placeholder: "Password", value: form.password, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { password: e.target.value }))) }), React.createElement("span", { style: { color: C.muted } }, "👁")),
                        React.createElement("button", { style: Object.assign(Object.assign({}, authBtn), { background: form.email && form.password.length >= 4 ? "linear-gradient(135deg,#22C55E,#16A34A)" : "#D1D5DB" }), onClick: () => form.email && form.password.length >= 4 && doWorkerLogin() }, "Login"),
                        React.createElement("div", { style: { textAlign: "center", marginTop: 16, fontSize: 13, color: C.muted } }, "Don’t have an account? ", React.createElement("button", { style: { border: "none", background: "transparent", color: "#16A34A", fontWeight: 900, cursor: "pointer" }, onClick: () => setAuthMode("signup") }, "Sign up"))) : React.createElement("div", null,
                        authMode === "signup" && React.createElement(React.Fragment, null,
                            React.createElement("label", { style: S.lbl }, "Full Name"),
                            React.createElement("div", { style: inputWrap }, React.createElement("span", null, "👤"), React.createElement("input", { style: cleanInput, placeholder: "Your full name", value: form.name, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { name: e.target.value }))) }))),
                        React.createElement("label", { style: S.lbl }, role === "worker" ? "Phone Number" : "Phone Number"),
                        React.createElement("div", { style: inputWrap }, React.createElement("span", null, "📞"), React.createElement("input", { style: cleanInput, placeholder: "98XXXXXXXX", value: form.phone, maxLength: 10, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { phone: e.target.value }))) })),
                        role === "worker" && React.createElement(React.Fragment, null,
                            React.createElement("label", { style: S.lbl }, "Email Address"),
                            React.createElement("div", { style: inputWrap }, React.createElement("span", null, "✉️"), React.createElement("input", { style: cleanInput, type: "email", placeholder: "worker@email.com", value: form.email, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { email: e.target.value }))) }))),
                        authMode === "signup" && role === "customer" && React.createElement(React.Fragment, null,
                            React.createElement("label", { style: S.lbl }, "Location"),
                            React.createElement("div", { style: inputWrap }, React.createElement("span", null, "📍"), React.createElement("select", { style: cleanInput, defaultValue: "Kathmandu Valley" }, React.createElement("option", null, "Kathmandu Valley"), React.createElement("option", null, "Lalitpur"), React.createElement("option", null, "Bhaktapur"), React.createElement("option", null, "Pokhara")))),
                        role === "customer" && form.otpSent && React.createElement(React.Fragment, null,
                            React.createElement("label", { style: S.lbl }, "Enter OTP (1234)"),
                            React.createElement("div", { style: inputWrap }, React.createElement("span", null, "🔐"), React.createElement("input", { style: Object.assign(Object.assign({}, cleanInput), { letterSpacing: 4, fontWeight: 900 }), placeholder: "1234", maxLength: 4, value: form.otp, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { otp: e.target.value.replace(/\D/g, "") }))) })),
                            React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 4, textAlign: "right" } }, React.createElement("button", { style: { border: "none", background: "transparent", color: authAccent, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", fontSize: 11 }, onClick: sendCustomerOtp, disabled: authBusy }, "Resend OTP"))),
                        authError && React.createElement("div", { style: { background: "#FFEBEE", border: "1px solid #FFCDD2", color: "#C62828", borderRadius: 10, padding: "8px 12px", fontSize: 12, marginBottom: 10, fontWeight: 700 } }, authError),
                        role !== "customer" && React.createElement(React.Fragment, null,
                        React.createElement("label", { style: S.lbl }, authMode === "signup" ? "Password" : "Password"),
                        React.createElement("div", { style: inputWrap }, React.createElement("span", null, "🔒"), React.createElement("input", { style: cleanInput, type: "password", placeholder: "1234", value: form.password, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { password: e.target.value }))) }), React.createElement("span", { style: { color: C.muted } }, "👁")),
                        authMode === "signup" && React.createElement(React.Fragment, null,
                            React.createElement("label", { style: S.lbl }, "Confirm Password"),
                            React.createElement("div", { style: inputWrap }, React.createElement("span", null, "🔒"), React.createElement("input", { style: cleanInput, type: "password", placeholder: "Confirm your password" }))))),
                        role === "worker" && authMode === "signup" && React.createElement("div", { style: { background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: 12, padding: 11, color: C.orange, fontSize: 12, marginBottom: 14, lineHeight: 1.45 } }, "After signup, admin must approve your account. Only approved workers can login."),
                        authMode === "login" && role === "customer" && React.createElement("button", { style: { border: "none", background: "transparent", color: C.orange, fontWeight: 800, fontSize: 12, margin: "-3px 0 14px auto", display: "block", cursor: "pointer" } }, "Forgot password?"),
                        React.createElement("button", { style: Object.assign(Object.assign({}, authBtn), { background: authBusy ? "#D1D5DB" : ((authMode === "login" || form.name) && form.phone.length >= 8 && (role !== "worker" || (form.email && form.password.length >= 4))) ? (role === "worker" ? "linear-gradient(135deg,#22C55E,#16A34A)" : "linear-gradient(135deg,#FF6A00,#F04B16)") : "#D1D5DB" }), onClick: () => {
                            if (authBusy) return;
                            if (role === "customer") {
                                if (form.phone.length < 8) return;
                                if (authMode === "signup" && !form.name) return;
                                return form.otpSent ? verifyCustomerOtp() : sendCustomerOtp();
                            }
                            if (!((authMode === "login" || form.name) && form.phone.length >= 8 && (role !== "worker" || (form.email && form.password.length >= 4)))) return;
                            if (role === "worker") { authMode === "signup" ? setObStep(4) : doWorkerLogin(); } else { setObStep(5); }
                        } }, role === "customer" ? (authBusy ? "Please wait…" : form.otpSent ? "Verify and Continue" : "Send OTP") : (authMode === "login" ? "Login" : "Sign Up")),
                        role === "customer" && React.createElement(React.Fragment, null,
                            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 12, margin: "18px 0 14px" } }, React.createElement("div", { style: { height: 1, background: "#E5E7EB", flex: 1 } }), React.createElement("span", { style: { color: C.muted, fontSize: 13 } }, "or"), React.createElement("div", { style: { height: 1, background: "#E5E7EB", flex: 1 } })),
                            React.createElement("button", { style: { width: "100%", border: "1px solid #E5E7EB", background: C.white, borderRadius: 12, padding: "12px 0", fontWeight: 800, color: C.text, fontFamily: "inherit" } }, "🌐  Continue with Google")),
                        React.createElement("div", { style: { textAlign: "center", marginTop: 16, fontSize: 13, color: C.muted } }, authMode === "login" ? "Don’t have an account? " : "Already have an account? ", React.createElement("button", { style: { border: "none", background: "transparent", color: authAccent, fontWeight: 900, cursor: "pointer" }, onClick: () => setAuthMode(authMode === "login" ? "signup" : "login") }, authMode === "login" ? "Sign up" : "Login")))));
        if (obStep === 4 && role === "worker") {
            const ws = wForm.step;
            return (React.createElement("div", { style: { fontFamily: "system-ui,sans-serif", maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: C.cream } },
                React.createElement("div", { style: { background: "linear-gradient(135deg," + C.wg + "," + C.wl + ")", padding: "18px 20px 22px" } },
                    React.createElement("div", { style: { fontSize: 10, color: "rgba(255,255,255,.7)", marginBottom: 7, fontWeight: 600, textTransform: "uppercase" } }, "Step 3 of 4 \u2014 Worker Setup"),
                    React.createElement("div", { style: { display: "flex", gap: 5, marginBottom: 8 } }, [1, 2, 3, 4].map(n => React.createElement("div", { key: n, style: { flex: 1, height: 4, borderRadius: 2, background: n <= ws ? "rgba(255,255,255,.9)" : "rgba(255,255,255,.3)" } }))),
                    React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 } },
                        React.createElement("div", { style: { fontSize: 17, fontWeight: 800, color: C.white } }, ws === 1 ? "Choose Service" : ws === 2 ? "Area and Rate" : ws === 3 ? "Upload Docs" : "Choose Plan"),
                        React.createElement(LanguageToggle, { lang: lang, setLang: setLang }))),
                React.createElement("div", { style: { padding: "16px 20px 0" } },
                    ws === 1 && (React.createElement(React.Fragment, null,
                        React.createElement("div", { style: { fontSize: 11, color: C.muted, marginBottom: 6 } }, "Select one or more services you can offer:"),
                        React.createElement("div", { style: { background: "#F0FFF4", border: "1px solid " + C.gbr, borderRadius: 10, padding: "7px 12px", marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center" } },
                            React.createElement("span", { style: { fontSize: 12, color: C.wg, fontWeight: 700 } }, wForm.svcs.length === 0 ? "No services selected yet" : wForm.svcs.length + " service(s) selected"),
                            wForm.svcs.length > 0 && React.createElement("button", { style: { background: "none", border: "none", color: C.muted, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }, onClick: () => setWForm(f => (Object.assign(Object.assign({}, f), { svcs: [] }))) }, "Clear all")),
                        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7, maxHeight: 360, overflowY: "auto", marginBottom: 12 } }, SERVICES.map(s => {
                            const selected = wForm.svcs.includes(s.id);
                            return (React.createElement("div", { key: s.id, style: { background: selected ? "#EFF8F3" : C.white, border: (selected ? "2" : "1") + "px solid " + (selected ? C.wl : C.border), borderRadius: 11, padding: 9, cursor: "pointer", textAlign: "center", position: "relative" }, onClick: () => setWForm(f => (Object.assign(Object.assign({}, f), { svcs: selected ? f.svcs.filter(x => x !== s.id) : [...f.svcs, s.id] }))) },
                                selected && React.createElement("div", { style: { position: "absolute", top: 4, right: 6, fontSize: 11, fontWeight: 800, color: C.wl } }, "✓"),
                                React.createElement("div", { style: { fontSize: 18, marginBottom: 2 } }, s.icon),
                                React.createElement("div", { style: { fontSize: 10, fontWeight: 600, color: C.text, lineHeight: 1.3 } }, s.label),
                                React.createElement("div", { style: { fontSize: 9, color: C.muted } }, s.labelNe)));
                        })),
                        React.createElement("button", { style: { background: wForm.svcs.length > 0 ? C.wg : "#D1D5DB", border: "none", color: C.white, padding: "12px 0", borderRadius: 12, fontSize: 14, fontWeight: 800, cursor: wForm.svcs.length > 0 ? "pointer" : "not-allowed", fontFamily: "inherit", width: "100%" }, onClick: () => wForm.svcs.length > 0 && setWForm(f => (Object.assign(Object.assign({}, f), { step: 2 }))) }, "Next — " + wForm.svcs.length + " service(s) selected"))),
                    ws === 2 && (React.createElement(React.Fragment, null,
                        React.createElement("div", { style: S.lbl }, "Service Area"),
                        React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7, marginBottom: 12 } }, AREAS.map(a => (React.createElement("div", { key: a.id, style: { background: wForm.area === a.id ? "#EFF8F3" : C.white, border: (wForm.area === a.id ? "2" : "1") + "px solid " + (wForm.area === a.id ? C.wl : C.border), borderRadius: 11, padding: "9px 12px", cursor: "pointer", display: "flex", justifyContent: "space-between" }, onClick: () => setWForm(f => (Object.assign(Object.assign({}, f), { area: a.id }))) },
                            React.createElement("div", null,
                                React.createElement("div", { style: { fontSize: 12, fontWeight: 700, color: C.text } }, a.name),
                                React.createElement("div", { style: { fontSize: 9, color: C.muted } }, a.ne)),
                            wForm.area === a.id && React.createElement("span", { style: { color: C.wl, fontWeight: 800 } }, "✓"))))),
                        React.createElement("div", { style: S.lbl }, "Rate (NPR)"),
                        React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 10 }), type: "number", placeholder: "e.g. 800", value: wForm.price, onChange: e => setWForm(f => (Object.assign(Object.assign({}, f), { price: e.target.value }))) }),
                        React.createElement("div", { style: S.lbl }, "Years of Experience"),
                        React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 10 }), type: "number", placeholder: "e.g. 5", value: wForm.exp, onChange: e => setWForm(f => (Object.assign(Object.assign({}, f), { exp: e.target.value }))) }),
                        React.createElement("div", { style: S.lbl }, "Short Bio"),
                        React.createElement("textarea", { style: Object.assign(Object.assign({}, S.inp), { minHeight: 60, resize: "vertical", marginBottom: 12 }), placeholder: "Brief description...", value: wForm.bio, onChange: e => setWForm(f => (Object.assign(Object.assign({}, f), { bio: e.target.value }))) }),
                        React.createElement("div", { style: { display: "flex", gap: 8 } },
                            React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { flex: "0 0 auto", padding: "11px 16px", borderRadius: 11 }), onClick: () => setWForm(f => (Object.assign(Object.assign({}, f), { step: 1 }))) }, "←"),
                            React.createElement("button", { style: { background: wForm.area && wForm.price ? C.wg : "#D1D5DB", border: "none", color: C.white, padding: "11px 0", borderRadius: 11, fontSize: 13, fontWeight: 800, cursor: wForm.area && wForm.price ? "pointer" : "not-allowed", fontFamily: "inherit", flex: 1 }, onClick: () => wForm.area && wForm.price && setWForm(f => (Object.assign(Object.assign({}, f), { step: 3 }))) }, "Next")))),
                    ws === 3 && (React.createElement(React.Fragment, null,
                        React.createElement("div", { style: { background: "#E3F2FD", border: "1px solid #90CAF9", borderRadius: 12, padding: "10px 14px", marginBottom: 14 } },
                            React.createElement("div", { style: { fontSize: 12, fontWeight: 800, color: "#1565C0", marginBottom: 3 } }, "📋 Required Documents"),
                            React.createElement("div", { style: { fontSize: 11, color: "#1565C0" } }, "Admin will review these before approving. Upload at least the 3 required docs marked ★.")),
                        [{ key:"cit_front", label:"Citizenship Card — Front ★", icon:"🪪" },
                         { key:"cit_back",  label:"Citizenship Card — Back ★",  icon:"🪪" },
                         { key:"selfie",    label:"Your Selfie / Face Photo ★",  icon:"🤳" },
                         { key:"work_cert", label:"Work Experience Certificate (optional)", icon:"📋" },
                         { key:"skill_cert",label:"Skill / Trade Certificate (optional)", icon:"🏆" },
                        ].map(function(doc) {
                          var saved = wForm.uploadedDocs && wForm.uploadedDocs[doc.key];
                          return React.createElement("div", { key: doc.key, style: { background: saved ? "#F1F8E9" : C.white, border: "1px solid " + (saved ? C.wl : C.border), borderRadius: 12, padding: "10px 13px", marginBottom: 8, display: "flex", alignItems: "center", gap: 10 } },
                            React.createElement("span", { style: { fontSize: 22, flexShrink: 0 } }, saved ? "✅" : doc.icon),
                            React.createElement("div", { style: { flex: 1, minWidth: 0 } },
                              React.createElement("div", { style: { fontSize: 11, fontWeight: 800, color: C.text } }, doc.label),
                              React.createElement("div", { style: { fontSize: 9, color: C.muted } }, saved ? "✓ " + saved.name : "Not uploaded")),
                            React.createElement("label", { style: { flexShrink: 0, background: saved ? C.wl : C.wg, color: C.white, borderRadius: 8, padding: "6px 10px", fontSize: 10, fontWeight: 800, cursor: "pointer" } },
                              saved ? "Replace" : "Upload",
                              React.createElement("input", { type: "file", accept: "image/*,.pdf", style: { display: "none" },
                                onChange: function(e) {
                                  var file = e.target.files && e.target.files[0];
                                  if (!file) return;
                                  var reader = new FileReader();
                                  reader.onload = function(ev) {
                                    var newDocs = Object.assign({}, wForm.uploadedDocs || {}, { [doc.key]: { name: file.name, url: ev.target.result, savedAt: new Date().toLocaleString() } });
                                    var hasReq = !!(newDocs.cit_front && newDocs.cit_back && newDocs.selfie);
                                    setWForm(function(f) { return Object.assign({}, f, { uploadedDocs: newDocs, docs: hasReq }); });
                                    try { localStorage.setItem("g8_worker_docs_" + (form.email || "w"), JSON.stringify(newDocs)); } catch(err) {}
                                  };
                                  reader.readAsDataURL(file);
                                }})));
                        }),
                        React.createElement("div", { style: { background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: 11, padding: "10px 13px", marginBottom: 12, marginTop: 6 } },
                            React.createElement("div", { style: { fontSize: 11, color: C.orange, fontWeight: 700 } }, "Verification Process"),
                            React.createElement("div", { style: { fontSize: 10, color: C.muted, marginTop: 4, lineHeight: 1.7 } }, "Documents reviewed within 24 hours · Background check 1–2 business days · Approval SMS sent to your number")),
                        React.createElement("div", { style: { display: "flex", gap: 8 } },
                            React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { flex: "0 0 auto", padding: "11px 16px", borderRadius: 11 }), onClick: () => setWForm(f => (Object.assign(Object.assign({}, f), { step: 2 }))) }, "←"),
                            React.createElement("button", { style: { background: wForm.docs ? C.wg : "#D1D5DB", border: "none", color: C.white, padding: "11px 0", borderRadius: 11, fontSize: 13, fontWeight: 800, cursor: wForm.docs ? "pointer" : "not-allowed", fontFamily: "inherit", flex: 1 }, onClick: () => wForm.docs && setWForm(f => (Object.assign(Object.assign({}, f), { step: 4 }))) }, wForm.docs ? "Next ✓" : "Upload 3 required docs first")))),
                    ws === 4 && (React.createElement(React.Fragment, null,
                        React.createElement("div", { style: { fontSize: 11, color: C.green, fontWeight: 700, marginBottom: 12 } }, "First 3 months FREE for founding providers!"),
                        PLANS.map(p => (React.createElement("div", { key: p.id, style: { background: wForm.plan === p.id ? "#EFF8F3" : C.white, border: (wForm.plan === p.id ? "2" : "1") + "px solid " + (wForm.plan === p.id ? C.wl : C.border), borderRadius: 15, padding: 13, marginBottom: 8, cursor: "pointer" }, onClick: () => setWForm(f => (Object.assign(Object.assign({}, f), { plan: p.id }))) },
                            React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 } },
                                React.createElement("div", { style: { fontSize: 14, fontWeight: 800, color: p.color } },
                                    p.name,
                                    p.rec && React.createElement("span", { style: { fontSize: 9, background: p.color, color: C.white, padding: "2px 6px", borderRadius: 8, marginLeft: 5 } }, "Best")),
                                wForm.plan === p.id && React.createElement("span", { style: { fontSize: 16, color: p.color } }, "✓")),
                            React.createElement("div", { style: { fontSize: 15, fontWeight: 800, color: C.text } },
                                fmt(p.price),
                                React.createElement("span", { style: { fontSize: 9, color: C.muted, fontWeight: 400 } }, "/month")),
                            p.features.map(f => React.createElement("div", { key: f, style: { fontSize: 10, color: C.muted, marginTop: 2 } }, "• " + f))))),
                        React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 4 } },
                            React.createElement("button", { style: Object.assign(Object.assign({}, S.btnS), { flex: "0 0 auto", padding: "11px 16px", borderRadius: 11 }), onClick: () => setWForm(f => (Object.assign(Object.assign({}, f), { step: 3 }))) }, "←"),
                            React.createElement("button", { style: { background: C.wg, border: "none", color: C.white, padding: "12px 0", borderRadius: 12, fontSize: 14, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", flex: 1 }, onClick: () => setObStep(5) }, "Submit Application")))),
                React.createElement("div", { style: { height: 40 } }))));
        }
        if (obStep === 6)
            return (React.createElement("div", { style: { fontFamily: "system-ui,sans-serif", maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: C.cream } },
                React.createElement("div", { style: { background: "linear-gradient(135deg," + C.wg + "," + C.wl + ")", padding: "22px 20px 26px" } },
                    React.createElement("div", { style: { fontSize: 10, color: "rgba(255,255,255,.7)", marginBottom: 7, fontWeight: 600, textTransform: "uppercase" } }, "Worker Login"),
                    React.createElement("div", { style: { fontSize: 21, fontWeight: 800, color: C.white } }, "Login with Email and OTP 1234")),
                React.createElement("div", { style: { padding: "20px 20px 0" } },
                    React.createElement("div", { style: { background: "#FFF8E1", border: "1px solid #FFE082", borderRadius: 12, padding: 12, fontSize: 12, color: C.orange, marginBottom: 14, lineHeight: 1.5 } }, "Only admin-approved workers can access the Worker Portal."),
                    React.createElement("div", { style: S.lbl }, "Email Address"),
                    React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 12 }), type: "email", placeholder: "worker@email.com", value: form.email, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { email: e.target.value }))) }),
                    React.createElement("div", { style: S.lbl }, "Password"),
                    React.createElement("input", { style: Object.assign(Object.assign({}, S.inp), { marginBottom: 12 }), type: "password", placeholder: "Password", value: form.password, onChange: e => setForm(f => (Object.assign(Object.assign({}, f), { password: e.target.value }))) }),
                    React.createElement("button", { style: { background: form.email && form.password ? C.wg : "#D1D5DB", border: "none", color: C.white, padding: "13px 0", borderRadius: 13, fontSize: 15, fontWeight: 800, cursor: form.email && form.password ? "pointer" : "not-allowed", fontFamily: "inherit", width: "100%" }, onClick: () => form.email && form.password.length >= 4 && doWorkerLogin() }, "Login to Worker Portal"),
                    React.createElement("button", { style: { marginTop: 10, background: C.white, border: "1px solid " + C.border, color: C.wg, padding: "12px 0", borderRadius: 13, fontSize: 13, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", width: "100%" }, onClick: () => { setRole("worker"); setAuthMode("signup"); setObStep(3); } }, "New Worker? Create Account"),
                    React.createElement("button", { style: { marginTop: 10, background: "none", border: "none", color: C.muted, fontSize: 12, cursor: "pointer", fontFamily: "inherit", width: "100%" }, onClick: () => setObStep(2) }, "Back"))));
        if (obStep === 5)
            return (React.createElement("div", { style: { fontFamily: "system-ui,sans-serif", maxWidth: 430, margin: "0 auto", minHeight: "100vh", background: C.cream, position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", textAlign: "center" } },
                React.createElement("div", { style: { position: "absolute", top: 16, right: 16 } }, React.createElement(LanguageToggle, { lang: lang, setLang: setLang, dark: true })),
                React.createElement("div", { style: { fontSize: 78, marginBottom: 14 } }, role === "worker" ? "📋" : "🎉"),
                React.createElement("div", { style: { fontSize: 23, fontWeight: 800, color: C.text, marginBottom: 8 } }, role === "worker" ? "Application Submitted!" : "Welcome to GharSewa!"),
                React.createElement("div", { style: { fontSize: 13, color: C.muted, lineHeight: 1.8, marginBottom: 28, maxWidth: 310 } }, role === "worker" ? "Your documents are being reviewed. You will receive an SMS within 24 hours once approved." : "Hi " + form.name + "! Browse 41 services and 10 rental properties across Kathmandu Valley."),
                React.createElement("button", { style: { background: role === "worker" ? C.wg : C.red, border: "none", color: C.white, padding: "13px 40px", borderRadius: 13, fontSize: 15, fontWeight: 800, cursor: "pointer", fontFamily: "inherit", width: "100%", maxWidth: 330 }, onClick: role === "worker" ? () => { doWorker(); setAuthMode("login"); setObStep(3); } : () => setObStep(1) }, role === "worker" ? "Go to Worker Login" : "Explore GharSewa")));
        return null;
    }
    const renderDevices = () => (React.createElement(React.Fragment, null,
        React.createElement("div", { style: { background: "linear-gradient(135deg,#7F1D1D,#B91C1C,#DC2626)", padding: "16px 16px 18px", color: C.white } },
            React.createElement("div", { style: { fontSize: 20, fontWeight: 900 } }, "🌐 Network"),
            React.createElement("div", { style: { fontSize: 12, opacity: .85, marginTop: 4 } }, "Buy network items or book setup for WiFi, CCTV, smart locks and networking."),
            React.createElement("div", { style: { background: C.white, borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8, marginTop: 12 } },
                React.createElement("span", null, "🔍"),
                React.createElement("input", { style: { flex: 1, border: "none", outline: "none", fontSize: 13, fontFamily: "inherit", color: C.text, background: "transparent" }, placeholder: "Search router, CCTV, cable, setup...", value: query, onChange: e => setQuery(e.target.value) }),
                query && React.createElement("span", { style: { cursor: "pointer", color: C.muted, fontSize: 12 }, onClick: () => setQuery("") }, "✕"))),
        React.createElement("div", { style: { margin: "-8px 14px 12px", background: C.white, borderRadius: 18, padding: 14, boxShadow: "0 6px 18px rgba(0,0,0,.09)", border: "1px solid " + C.border } },
            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 } },
                React.createElement("button", { style: { border: "none", background: ndMode === "buy" ? C.red : C.white, color: ndMode === "buy" ? C.white : C.red, borderRadius: 13, padding: "11px 8px", fontWeight: 900, fontFamily: "inherit", cursor: "pointer" }, onClick: () => setNdMode("buy") }, "🛒 Buy Network Items"),
                React.createElement("button", { style: { border: "1px solid " + C.border, background: ndMode === "install" ? C.red : C.white, color: ndMode === "install" ? C.white : C.red, borderRadius: 13, padding: "11px 8px", fontWeight: 900, fontFamily: "inherit", cursor: "pointer" }, onClick: () => setNdMode("install") }, "🔧 Installation"))),
        React.createElement("div", { style: { padding: "4px 16px 8px" } },
            React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: C.text } }, ndMode === "buy" ? "Buy Network Items" : "Installation & Setup"),
            React.createElement("div", { style: { fontSize: 12, color: C.muted, marginTop: 3 } }, ndMode === "buy" ? "Choose a device and send an order request." : "Choose setup service and post installation request.")),
        (ndMode === "buy" ? ND_BUY_DEVICES : ND_INSTALL_SERVICES)
            .filter(([ic, name]) => !query.trim() || name.toLowerCase().includes(query.toLowerCase()))
            .map(([ic, name]) => React.createElement("div", { key: name, style: S.card },
                React.createElement("div", { style: { display: "flex", gap: 12, alignItems: "center" } },
                    React.createElement("div", { style: { width: 46, height: 46, borderRadius: 14, background: C.surface, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 } }, ic),
                    React.createElement("div", { style: { flex: 1 } },
                        React.createElement("div", { style: { fontSize: 15, fontWeight: 900, color: C.text } }, name),
                        React.createElement("div", { style: { fontSize: 11, color: C.muted, marginTop: 3 } }, ndMode === "buy" ? "Device order request" : "Technician setup request")),
                    React.createElement("button", { style: { border: "none", background: C.red, color: C.white, borderRadius: 11, padding: "9px 12px", fontWeight: 900, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }, onClick: () => requestNetworkDevice(name, ndMode) }, ndMode === "buy" ? "Order" : "Book")))),
        (ndMode === "buy" ? ND_BUY_DEVICES : ND_INSTALL_SERVICES).filter(([ic, name]) => !query.trim() || name.toLowerCase().includes(query.toLowerCase())).length === 0 &&
            React.createElement("div", { style: { textAlign: "center", padding: "40px 20px", color: C.muted } },
                React.createElement("div", { style: { fontSize: 44, marginBottom: 10 } }, "🔍"),
                React.createElement("div", { style: { fontSize: 14, fontWeight: 700, marginBottom: 8 } }, "No network items or setup services found"),
                React.createElement("button", { style: Object.assign(Object.assign({}, S.btnR), { padding: "10px 20px", borderRadius: 10 }), onClick: () => setQuery("") }, "Show All"))));
    // ── CUSTOMER APP RENDER ──────────────────────────────────────────
    const moreScreens = ["more", "loyalty", "referral", "support", "faq", "about", "settings", "docupload"];
    const customerChatUnread = getChatThreadsForRole("customer", user, null).reduce((s,t)=>s+unreadForThread(t,"customer"),0);
    const navItems = [
        { id: "home", icon: "🏠", l: "Home" },
        { id: "browse", icon: "🔍", l: "Browse" },
        { id: "devices", icon: "🌐", l: "Network" },
        { id: "chatInbox", icon: "💬", l: "Chats", badge: customerChatUnread },
        { id: "notifs", icon: "🔔", l: "Alerts", badge: unread },
        { id: "more", icon: "⚙️", l: "More" },
    ];
    const navActive = id => {
        if (id === "home")
            return ["home", "profile", "booking", "bkStatus", "roadsideFlow", "roadsideSubmitted", "instantFlow", "instantSubmitted", "rentalDetail", "rentalBook", "rentalOk", "avCal", "addrPick"].includes(screen);
        if (id === "browse")
            return screen === "browse";
        if (id === "devices")
            return screen === "devices";
        if (id === "dashboard")
            return ["dashboard", "invoice", "cancel", "review", "dispute", "bookConfirm"].includes(screen);
        if (id === "chatInbox")
            return ["chatInbox", "chat"].includes(screen);
        if (id === "notifs")
            return screen === "notifs";
        if (id === "more")
            return moreScreens.includes(screen);
        return false;
    };
    const hdrBg = ["rentalDetail", "rentalBook", "rentalOk"].includes(screen) || (screen === "home" && homeTab === "rentals")
        ? "linear-gradient(135deg," + C.ad + ",#1976D2)"
        : "linear-gradient(135deg," + C.red + "," + C.redL + ")";
    return (React.createElement("div", { style: S.app },
        React.createElement("div", { style: Object.assign(Object.assign({}, S.hdr), { background: hdrBg }) },
            React.createElement("div", { style: { fontSize: 17, fontWeight: 800, color: C.white, cursor: "pointer" }, onClick: () => setScreen("home") }, "GharSewa \uD83C\uDFE0"),
            React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
                React.createElement("div", { style: { fontSize: 11, color: "rgba(255,255,255,.8)" } }, "घरको काम, एक क्लिकमा"),
                React.createElement(LanguageToggle, { lang: lang, setLang: setLang }))),
        React.createElement("div", { style: { paddingBottom: 82 } },
            screen === "home" && renderHome(),
            screen === "browse" && renderBrowse(),
            screen === "devices" && renderDevices(),
            screen === "roadsideFlow" && renderRoadsideFlow(),
            screen === "roadsideSubmitted" && renderRoadsideSubmitted(),
            screen === "instantFlow" && renderInstantDeliveryFlow(),
            screen === "instantSubmitted" && renderInstantSubmitted(),
            screen === "profile" && renderProfile(),
            screen === "booking" && renderBooking(),
            screen === "avCal" && renderAvCal(),
            screen === "addrPick" && renderAddrPick(),
            screen === "bkStatus" && renderBkStatus(),
            screen === "bookConfirm" && renderBookingConfirm(),
            screen === "chat" && selChatBk && React.createElement(ChatPanel, { bookingId: selChatBk.id, role: selChatBk.chatRole || "customer", title: "Chat with " + ((selChatBk.provider && selChatBk.provider.name) || selChatBk.prov || selChatBk.worker || "Owner/Worker"), onBack: () => setScreen("chatInbox") }),
            screen === "chatInbox" && React.createElement(ChatInbox, { role: "customer", user: user, onOpen: (t) => { const side = chatUserSide(t, user); const other = chatCounterpartName(t, side, user); setSelChatBk({ id: t.id, provider: { name: other }, worker: other, chatRole: side }); setScreen("chat"); }, title: "My Chats" }),
            screen === "dashboard" && renderDashboard(),
            screen === "cancel" && renderCancel(),
            screen === "review" && renderReview(),
            screen === "dispute" && renderDispute(),
            screen === "invoice" && renderInvoice(),
            screen === "notifs" && renderNotifs(),
            screen === "loyalty" && renderLoyalty(),
            screen === "referral" && renderReferral(),
            screen === "support" && renderSupport(),
            screen === "faq" && renderFAQ(),
            screen === "settings" && renderSettings(),
            screen === "about" && renderAbout(),
            screen === "plans" && renderPlans(),
            screen === "docupload" && renderDocUpload(),
            screen === "more" && renderMore(),
            screen === "rentalDetail" && renderRentalDetail(),
            screen === "rentalBook" && renderRentalBook(),
            screen === "rentalOk" && renderRentalOk()),
        React.createElement("div", { style: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 430, background: C.white, borderTop: "1px solid " + C.border, display: "flex", zIndex: 500 } }, navItems.map(item => {
            const active = navActive(item.id);
            return (React.createElement("button", { key: item.id, style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "9px 0", cursor: "pointer", border: "none", background: "none", color: active ? C.red : C.muted, position: "relative" }, onClick: () => {
                    if (item.id === "home") {
                        setScreen("home");
                        setHomeTab("services");
                    }
                    if (item.id === "browse")
                        setScreen("browse");
                    if (item.id === "devices")
                        setScreen("devices");
                    if (item.id === "dashboard") {
                        setDashTab("bookings");
                        setScreen("dashboard");
                    }
                    if (item.id === "chatInbox")
                        setScreen("chatInbox");
                    if (item.id === "notifs")
                        setScreen("notifs");
                    if (item.id === "more")
                        setScreen("more");
                } },
                React.createElement("span", { style: { fontSize: 20 } }, item.icon),
                item.badge > 0 && React.createElement("span", { style: { position: "absolute", top: 6, left: "50%", transform: "translateX(4px)", background: C.red, color: C.white, fontSize: 9, fontWeight: 800, borderRadius: 10, padding: "1px 5px", minWidth: 16, textAlign: "center" } }, item.badge),
                React.createElement("span", { style: { fontSize: 9, fontWeight: 600 } }, item.l)));
        }))));
}
ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(GharSewa));


