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
