"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase/client";

const AuthContext = createContext<{user:User|null;loading:boolean}>({user:null,loading:true});
export function Providers({children}:{children:React.ReactNode}) {
  const [user,setUser]=useState<User|null>(null);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{ if(!auth){setLoading(false);return;} return onAuthStateChanged(auth,u=>{setUser(u);setLoading(false);}); },[]);
  return <AuthContext.Provider value={{user,loading}}>{children}</AuthContext.Provider>;
}
export const useHolsAuth=()=>useContext(AuthContext);
