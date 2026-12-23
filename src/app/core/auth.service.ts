import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, onAuthStateChanged } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { firebaseConfig } from './firebase.config';
interface Session { uid: string; name: string; email: string; }
@Injectable({providedIn:'root'})
export class AuthService {
  readonly demo = !firebaseConfig.apiKey;
  private app = this.demo ? null : initializeApp(firebaseConfig);
  private auth = this.app ? getAuth(this.app) : null;
  readonly db = this.app ? getFirestore(this.app) : null;
  readonly user = new BehaviorSubject<Session|null|undefined>(undefined);
  constructor() {
    if (this.auth) onAuthStateChanged(this.auth, u => this.user.next(u ? {uid:u.uid, name:u.displayName || u.email || 'User', email:u.email || ''} : null));
    else this.user.next(sessionStorage.getItem('budget-demo') ? {uid:'demo',name:'Demo User',email:'demo@example.com'} : null);
  }
  async login(email:string,password:string) {
    if (!this.auth) { sessionStorage.setItem('budget-demo','1'); this.user.next({uid:'demo',name:'Demo User',email}); return; }
    const result = await signInWithEmailAndPassword(this.auth,email,password);
    const u=result.user; this.user.next({uid:u.uid,name:u.displayName||u.email||'User',email:u.email||''});
  }
  async register(name:string,email:string,password:string) {
    if (!this.auth) { await this.login(email,password); return; }
    const result = await createUserWithEmailAndPassword(this.auth,email,password);
    await updateProfile(result.user,{displayName:name});
    this.user.next({uid:result.user.uid,name,email});
  }
  async logout() { if (this.auth) await signOut(this.auth); else {sessionStorage.removeItem('budget-demo');this.user.next(null);} }
}
