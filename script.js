document.querySelectorAll('[data-scroll]').forEach(button=>button.addEventListener('click',()=>document.querySelector(button.dataset.scroll).scrollIntoView({behavior:'smooth'})));
document.querySelectorAll('.tab').forEach(tab=>tab.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));document.querySelectorAll('.dash-panel').forEach(p=>p.classList.remove('active'));tab.classList.add('active');document.getElementById(tab.dataset.panel).classList.add('active')}));

// Firebase Google Authentication. Keep the admin allow-list exact and fail closed.
const firebaseConfig={apiKey:'AIzaSyCz6bAcN9kCvU6Fp822wq_W9Jc4hfupS48',authDomain:'picture-connect-with-kapil.firebaseapp.com',databaseURL:'https://picture-connect-with-kapil-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'picture-connect-with-kapil',storageBucket:'picture-connect-with-kapil.firebasestorage.app',messagingSenderId:'461344041752',appId:'1:461344041752:web:be01873e0d4eff25d04c6d'};
const ADMIN_EMAIL='kapilnarula27july@gmail.com';
const authBtn=document.getElementById('authBtn');
const authState=document.getElementById('authState');
const regForm=document.getElementById('reg-form');
const adminPreview=document.getElementById('adminPreview');
const userDashboard=document.getElementById('userDashboard');
const adminNotifications=document.getElementById('adminNotifications');
const navActions=document.querySelector('.nav-actions');
const istClock=document.createElement('div');istClock.className='ist-clock';istClock.setAttribute('aria-label','Current India Standard Time');navActions.prepend(istClock);
function updateIstClock(){const now=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true}).format(new Date());istClock.textContent=`IST · ${now}`}
updateIstClock();setInterval(updateIstClock,1000);
const recognitionTools=document.getElementById('recognitionTools');
const registrationStatus=document.getElementById('registrationStatus');
const notificationMenu=document.getElementById('notificationMenu');
const popoverList=document.getElementById('popoverList');
const bellBadge=document.getElementById('bellBadge');
const popoverCount=document.getElementById('popoverCount');
let auth=null,db=null;
try{firebase.initializeApp(firebaseConfig);auth=firebase.auth();auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(error){authState.textContent='Authentication is temporarily unavailable. Please try again later.';authBtn.disabled=true}
try{if(auth)db=firebase.database()}catch(error){db=null}
if(auth){
  const provider=new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});
  auth.onAuthStateChanged(user=>{
    const signedIn=!!user;
    authBtn.textContent=signedIn?`Sign out · ${user.displayName||user.email}`:'Sign in with Google ↗';
    authBtn.classList.toggle('signed-in',signedIn);
    regForm.classList.toggle('locked',!signedIn);
    authState.innerHTML=signedIn?`Verified Google account: <strong>${user.email}</strong>${user.email.toLowerCase()===ADMIN_EMAIL?'<br><span class="admin-badge">ADMIN ACCESS ENABLED</span>':''}`:'Sign-in required before registration.';
    document.body.classList.toggle('admin-user',signedIn&&user.email.toLowerCase()===ADMIN_EMAIL);
    adminPreview.hidden=!(signedIn&&user.email.toLowerCase()===ADMIN_EMAIL);
    userDashboard.hidden=!signedIn;
    adminNotifications.hidden=!(signedIn&&user.email.toLowerCase()===ADMIN_EMAIL);
    recognitionTools.hidden=!(signedIn&&user.email.toLowerCase()===ADMIN_EMAIL);
    notificationMenu.hidden=!signedIn;
    const isAdmin=signedIn&&user.email.toLowerCase()===ADMIN_EMAIL;
    const notes=isAdmin?['12 payments need verification','Assessment configuration incomplete','Edition published successfully']:['Registration window is open','Payment verification guidance'];
    popoverList.innerHTML=notes.map((note,i)=>`<div class="popover-note ${i<2?'unread':''}"><b>${i<2?'•':'✓'}</b><span>${note}<small>${i===0?'Now':'Today'}</small></span></div>`).join('');
    bellBadge.textContent=notes.filter((_,i)=>i<2).length;popoverCount.textContent=`${notes.filter((_,i)=>i<2).length} unread`;
    if(signedIn&&db){db.ref(`sessions/${user.uid}/${Date.now()}`).set({email:user.email,displayName:user.displayName||'',signedInAt:firebase.database.ServerValue.TIMESTAMP,userAgent:navigator.userAgent.slice(0,180)});if(isAdmin){db.ref('registrations').limitToLast(100).on('value',snap=>{const count=snap.numChildren();const metric=document.querySelector('#admin .admin-metrics strong');if(metric)metric.textContent=count})}}
  });
  authBtn.addEventListener('click',async()=>{try{if(auth.currentUser){await auth.signOut()}else{await auth.signInWithPopup(provider)}}catch(error){authState.textContent=error.code==='auth/popup-blocked'?'Please allow popups for Google sign-in.':'Google sign-in was not completed.'}});
}
function istNow(){return new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}))}
function registrationWindow(){const now=istNow(),day=now.getDate(),hour=now.getHours();if(hour>=18||hour<9)return {open:false,label:'Portal locked for daily maintenance · reopens at 9:00 AM IST'};if(day>=1&&day<25)return {open:true,label:'Registrations open · closes on the 25th at 6:00 PM IST'};return {open:false,label:'Registrations closed for this edition · opens on the 1st'} }
function refreshRegistrationWindow(){const state=registrationWindow();registrationStatus.textContent=state.label;regForm.classList.toggle('schedule-locked',!state.open);regForm.querySelector('button[type=submit]').disabled=!state.open}
refreshRegistrationWindow();setInterval(refreshRegistrationWindow,30000);
regForm.addEventListener('submit',async e=>{e.preventDefault();const state=registrationWindow();if(!state.open){document.getElementById('form-note').textContent=state.label;return}if(!auth?.currentUser){authState.textContent='Please sign in with Google before registering.';return}const user=auth.currentUser,key=`nexathon-unpaid-${user.uid}`,attempts=Number(localStorage.getItem(key)||0);if(attempts>=2){document.getElementById('form-note').textContent='This account is blocked from further unpaid registrations.';return}const registrationId=`NX-${Date.now()}`;const payload={registrationId,uid:user.uid,email:user.email,displayName:user.displayName||'',name:regForm.querySelector('input[placeholder*="Arjun"]').value,mobile:regForm.querySelector('input[placeholder*="98765"]').value,track:regForm.querySelector('select').value,education:regForm.querySelectorAll('select')[1].value,utr:document.getElementById('utr').value,paymentStatus:'verification_pending',receiptProvided:!!document.getElementById('receipt').files.length,createdAt:firebase.database.ServerValue.TIMESTAMP};try{if(!db)throw new Error('database unavailable');await db.ref(`registrations/${user.uid}/${registrationId}`).set(payload);await db.ref(`users/${user.uid}/profile`).update({email:user.email,displayName:user.displayName||'',lastRegistrationAt:firebase.database.ServerValue.TIMESTAMP});localStorage.setItem(key,attempts+1);document.getElementById('form-note').textContent=`Registration ${registrationId} submitted. Admin verification is pending.`;regForm.reset()}catch(error){document.getElementById('form-note').textContent='We could not save the registration. Please try again.'}});
document.getElementById('copyUpi').addEventListener('click',async()=>{await navigator.clipboard.writeText('9873152277@PTSBI');document.getElementById('copyUpi').textContent='Copied ✓';setTimeout(()=>document.getElementById('copyUpi').textContent='Copy UPI ID',1800)});
document.getElementById('bellButton').addEventListener('click',()=>document.getElementById('notificationPopover').classList.toggle('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.notification-menu'))document.getElementById('notificationPopover').classList.remove('open')});
const recognitionForm=document.getElementById('recognitionForm');let issuedRecognition=null;
document.querySelectorAll('.award-poster').forEach(poster=>poster.remove());document.querySelectorAll('.award-content').forEach(content=>{const banner=document.createElement('img');banner.className='award-banner';banner.src='ChatGPT Image Dec 21, 2026, 11_42_04 AM.png';banner.alt='Nexathon championship banner';content.prepend(banner)});
document.getElementById('winnerName').value='Demo Winner';document.getElementById('winnerScore').value='92/100';document.getElementById('winnerDate').value='2027-01-31';
recognitionForm.addEventListener('submit',async e=>{e.preventDefault();if(!auth?.currentUser||auth.currentUser.email.toLowerCase()!==ADMIN_EMAIL)return;const id=`NX-${new Date().getFullYear()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`,data={id,name:document.getElementById('winnerName').value,edition:document.getElementById('winnerEdition').value,track:document.getElementById('winnerTrack').value,score:document.getElementById('winnerScore').value||'Not published',date:document.getElementById('winnerDate').value,issuedBy:ADMIN_EMAIL,issuedAt:firebase.database.ServerValue.TIMESTAMP,status:'valid'};issuedRecognition=data;document.getElementById('certificateName').textContent=data.name;document.getElementById('certificateEdition').textContent=data.edition;document.getElementById('certificateTrack').textContent=data.track;document.getElementById('certificateScore').textContent=data.score;document.getElementById('lorName').textContent=data.name;document.getElementById('lorEdition').textContent=data.edition;document.getElementById('certificateId').textContent=`Certificate ID: ${id}`;document.getElementById('lorId').textContent=`Verification ID: ${id}`;document.getElementById('certificateQr').innerHTML='';document.getElementById('lorQr').innerHTML='';const verifyUrl=`${location.origin}${location.pathname.replace('index.html','')}verify.html?id=${encodeURIComponent(id)}`;new QRCode(document.getElementById('certificateQr'),{text:verifyUrl,width:82,height:82,colorDark:'#0b0909',colorLight:'#fff7e8'});new QRCode(document.getElementById('lorQr'),{text:verifyUrl,width:82,height:82,colorDark:'#0b0909',colorLight:'#fff7e8'});document.getElementById('recognitionPreview').hidden=false;document.getElementById('recognitionNote').textContent=`Issued ${id}. QR verification is ready.`;if(db)await db.ref(`recognition/${id}`).set(data)});
document.getElementById('printRecognition').addEventListener('click',()=>{if(!issuedRecognition){document.getElementById('recognitionNote').textContent='Generate a certificate first.';return}window.print()});
document.querySelectorAll('label.check').forEach(label=>{if(label.textContent.includes('competition rules'))label.innerHTML='<input type="checkbox" required /> I accept the <a href="#terms">Terms & Competition Rules</a> and <a href="#privacy">Privacy Policy</a>.'});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js'));
// Never display placeholder business metrics as if they were real.
const adminMetricCards=document.querySelectorAll('#admin .admin-metrics>div');
if(adminMetricCards.length===4){adminMetricCards[0].querySelector('strong').textContent='0';adminMetricCards[0].querySelector('span').textContent='No confirmed participants yet';adminMetricCards[1].querySelector('strong').textContent='0';adminMetricCards[1].querySelector('span').textContent='Awaiting manual review';adminMetricCards[2].querySelector('strong').textContent='₹0';adminMetricCards[2].querySelector('span').textContent='Confirmed payments only';adminMetricCards[3].querySelector('strong').textContent='Not calculated';adminMetricCards[3].querySelector('span').textContent='Based on recorded setup tasks'}
if(auth&&db)auth.onAuthStateChanged(user=>{if(!user||user.email.toLowerCase()!==ADMIN_EMAIL)return;db.ref('registrations').on('value',snap=>{let confirmed=0,pending=0,revenue=0;snap.forEach(u=>u.forEach(r=>{const item=r.val()||{};if(item.paymentStatus==='confirmed'){confirmed++;revenue+=199}else if(item.paymentStatus==='verification_pending')pending++}));if(adminMetricCards.length===4){adminMetricCards[0].querySelector('strong').textContent=confirmed;adminMetricCards[0].querySelector('span').textContent=confirmed?'Live database count':'No confirmed participants yet';adminMetricCards[1].querySelector('strong').textContent=pending;adminMetricCards[2].querySelector('strong').textContent=`₹${revenue.toLocaleString('en-IN')}`}})});
document.querySelectorAll('#adminNotifications .notification-list .notification').forEach((item,index)=>{const title=item.querySelector('strong'),body=item.querySelector('p'),time=item.querySelector('time');if(index===0){title.textContent='Payment queue';body.textContent='Live payment records appear here after Firebase rules are active.';time.textContent='Live'}if(index===1){title.textContent='Assessment readiness';body.textContent='No readiness data has been recorded yet.';time.textContent='Live'}if(index===2){title.textContent='Edition status';body.textContent='Edition status will be shown from recorded administrator actions.';time.textContent='Live'}});

// 60-second narrated intro controller. Starts muted for browser autoplay compliance.
const videoPoster=document.getElementById('videoPoster');
const introScenes=['ChatGPT Image Dec 21, 2026, 11_42_41 AM.png','ChatGPT Image Dec 21, 2026, 11_42_33 AM.png','ChatGPT Image Dec 21, 2026, 11_42_18 AM.png','ChatGPT Image Dec 21, 2026, 11_42_04 AM.png','ChatGPT Image Dec 21, 2026, 11_42_27 AM.png']; let introScene=0;
function speakScene(text,voiceGender){if(!audioOn||!('speechSynthesis'in window))return;speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text);utter.lang='en-US';utter.rate=.9;const voices=speechSynthesis.getVoices();const preferred=voices.find(v=>v.lang==='en-US'&&new RegExp(voiceGender,'i').test(v.name))||voices.find(v=>v.lang==='en-US');if(preferred)utter.voice=preferred;speechSynthesis.speak(utter)}
function runIntro(){videoPoster.src=introScenes[introScene];introScene=(introScene+1)%introScenes.length;setTimeout(runIntro,12000)}
setTimeout(runIntro,12000);
