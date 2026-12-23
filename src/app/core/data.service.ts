import { Injectable, inject } from '@angular/core';
import { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, DocumentData } from 'firebase/firestore';
import { AuthService } from './auth.service';
import { Transaction, Budget, Goal, currentMonth } from './models';
@Injectable({providedIn:'root'})
export class DataService {
  private auth = inject(AuthService);
  private path(kind:string): string { const uid=this.auth.user.value?.uid; if(!uid) throw new Error('Please log in first.'); return `users/${uid}/${kind}`; }
  private local<T>(kind:string): T[] {
    const key='budget:'+this.path(kind); const stored=localStorage.getItem(key);
    if(stored) return JSON.parse(stored) as T[];
    const m=currentMonth();
    const seed: Record<string,unknown[]> = {
      transactions:[{id:'t1',description:'Salary',category:'Salary',amount:10000,date:m+'-01',type:'income',recurring:true},{id:'t2',description:'Freelance',category:'Freelance',amount:2000,date:m+'-05',type:'income',recurring:false},{id:'t3',description:'Groceries',category:'Food',amount:1500,date:m+'-07',type:'expense',recurring:false},{id:'t4',description:'Rent',category:'Rent',amount:3500,date:m+'-01',type:'expense',recurring:true},{id:'t5',description:'Transport',category:'Transport',amount:800,date:m+'-08',type:'expense',recurring:false}],
      budgets:[{id:'b1',category:'Food',limit:2500,month:m},{id:'b2',category:'Transport',limit:1500,month:m},{id:'b3',category:'Rent',limit:3500,month:m}],
      goals:[{id:'g1',name:'New laptop',target:10000,saved:3000,date:''},{id:'g2',name:'Emergency fund',target:2000,saved:1500,date:''}]
    }; const data=(seed[kind]||[]) as T[]; localStorage.setItem(key,JSON.stringify(data));return data;
  }
  private async list<T extends {id?:string}>(kind:string):Promise<T[]> {
    if(!this.auth.db) return this.local<T>(kind);
    const snap=await getDocs(collection(this.auth.db,this.path(kind)));return snap.docs.map(d=>({...d.data(),id:d.id} as T));
  }
  private async save<T extends {id?:string}>(kind:string,item:T) {
    const {id,...data}=item;
    if(!this.auth.db){ const rows=this.local<T>(kind); const next=id?rows.map(r=>r.id===id?item:r):[...rows,{...item,id:crypto.randomUUID()}];localStorage.setItem('budget:'+this.path(kind),JSON.stringify(next));return; }
    const ref=collection(this.auth.db,this.path(kind));if(id) await updateDoc(doc(ref,id),data as DocumentData);else await addDoc(ref,data as DocumentData);
  }
  private async remove(kind:string,id:string) {
    if(!this.auth.db){const rows=this.local<{id?:string}>(kind);localStorage.setItem('budget:'+this.path(kind),JSON.stringify(rows.filter(r=>r.id!==id)));return;}
    await deleteDoc(doc(this.auth.db,this.path(kind),id));
  }
  transactions(){return this.list<Transaction>('transactions');} saveTransaction(t:Transaction){return this.save('transactions',t);} deleteTransaction(id:string){return this.remove('transactions',id);}
  budgets(){return this.list<Budget>('budgets');} saveBudget(b:Budget){return this.save('budgets',b);} deleteBudget(id:string){return this.remove('budgets',id);}
  goals(){return this.list<Goal>('goals');} saveGoal(g:Goal){return this.save('goals',g);} deleteGoal(id:string){return this.remove('goals',id);}
}
