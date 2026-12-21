document.querySelectorAll('[data-scroll]').forEach(button=>button.addEventListener('click',()=>document.querySelector(button.dataset.scroll).scrollIntoView({behavior:'smooth'})));
document.querySelectorAll('.tab').forEach(tab=>tab.addEventListener('click',()=>{document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));document.querySelectorAll('.dash-panel').forEach(p=>p.classList.remove('active'));tab.classList.add('active');document.getElementById(tab.dataset.panel).classList.add('active')}));

// Firebase Google Authentication. Keep the admin allow-list exact and fail closed.
const firebaseConfig={apiKey:'AIzaSyCz6bAcN9kCvU6Fp822wq_W9Jc4hfupS48',authDomain:'picture-connect-with-kapil.firebaseapp.com',databaseURL:'https://picture-connect-with-kapil-default-rtdb.asia-southeast1.firebasedatabase.app',projectId:'picture-connect-with-kapil',storageBucket:'picture-connect-with-kapil.firebasestorage.app',messagingSenderId:'461344041752',appId:'1:461344041752:web:be01873e0d4eff25d04c6d'};
const ADMIN_EMAIL='kapilnarula27july@gmail.com';
const authBtn=document.getElementById('authBtn');
const authState=document.getElementById('authState');
const regForm=document.getElementById('reg-form');
let auth=null;
try{firebase.initializeApp(firebaseConfig);auth=firebase.auth();auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL)}catch(error){authState.textContent='Authentication is temporarily unavailable. Please try again later.';authBtn.disabled=true}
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
  });
  authBtn.addEventListener('click',async()=>{try{if(auth.currentUser){await auth.signOut()}else{await auth.signInWithPopup(provider)}}catch(error){authState.textContent=error.code==='auth/popup-blocked'?'Please allow popups for Google sign-in.':'Google sign-in was not completed.'}});
}
regForm.addEventListener('submit',e=>{e.preventDefault();if(!auth?.currentUser){authState.textContent='Please sign in with Google before registering.';return}document.getElementById('form-note').textContent='Identity verified. Your registration is ready for secure payment verification.';e.target.reset()});

// 60-second narrated intro controller. Starts muted for browser autoplay compliance.
const videoTitle=document.getElementById('videoTitle'),videoProgress=document.getElementById('videoProgress'),videoTime=document.getElementById('videoTime'),videoPlay=document.getElementById('videoPlay'),audioToggle=document.getElementById('audioToggle'),videoPoster=document.getElementById('videoPoster');
const introScenes=[['A new year.','A new national ambition.','ChatGPT Image Dec 21, 2026, 11_42_41 AM.png'],['One individual.','Three focused hours.','ChatGPT Image Dec 21, 2026, 11_42_33 AM.png'],['Aptitude. Algorithms.','Soft skills. Real-world thinking.','ChatGPT Image Dec 21, 2026, 11_42_18 AM.png'],['Learn. Build. Compete.','Showcase. Grow.','ChatGPT Image Dec 21, 2026, 11_42_04 AM.png'],['India’s monthly','career-readiness championship.','ChatGPT Image Dec 21, 2026, 11_42_27 AM.png'],['NEXATHON','Your stage is ready.','ChatGPT Image Dec 21, 2026, 11_42_33 AM.png']]; let introStarted=false,introStart=0,audioOn=false,lastScene=-1;
function speakScene(text,voiceGender){if(!audioOn||!('speechSynthesis'in window))return;speechSynthesis.cancel();const utter=new SpeechSynthesisUtterance(text);utter.lang='en-US';utter.rate=.9;const voices=speechSynthesis.getVoices();const preferred=voices.find(v=>v.lang==='en-US'&&new RegExp(voiceGender,'i').test(v.name))||voices.find(v=>v.lang==='en-US');if(preferred)utter.voice=preferred;speechSynthesis.speak(utter)}
function runIntro(){introStarted=true;introStart=performance.now();lastScene=-1;videoPlay.textContent='❚❚';function frame(now){const elapsed=Math.min(60000,now-introStart),scene=Math.min(introScenes.length-1,Math.floor(elapsed/10000));if(scene!==lastScene){lastScene=scene;videoPoster.src=introScenes[scene][2];videoTitle.innerHTML=introScenes[scene][0]+'<br><em>'+introScenes[scene][1]+'</em>';speakScene(introScenes[scene][0]+' '+introScenes[scene][1],scene%2?'male':'female')}videoProgress.style.width=(elapsed/60000*100)+'%';videoTime.textContent='00:'+String(Math.floor(elapsed/1000)).padStart(2,'0')+' / 01:00';if(elapsed<60000)requestAnimationFrame(frame);else{videoPlay.textContent='↻';introStarted=false}}requestAnimationFrame(frame)}
videoPlay.addEventListener('click',()=>{if(introStarted){introStarted=false;videoPlay.textContent='▶';speechSynthesis?.cancel()}else runIntro()});audioToggle.addEventListener('click',()=>{audioOn=!audioOn;audioToggle.textContent=audioOn?'🔊 Audio on':'🔇 Audio off';if(audioOn&&introStarted)speakScene('Welcome to NEXATHON, aptitude to algorithms.','female')});setTimeout(runIntro,700);
