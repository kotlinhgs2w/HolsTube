"use client";
import { useEffect } from "react";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";

export function CapacitorBridge(){
 useEffect(()=>{
  if(!Capacitor.isNativePlatform())return;
  StatusBar.setBackgroundColor({color:"#08060F"}).catch(()=>{});
  const update=()=>{const light=document.documentElement.dataset.theme==="light";StatusBar.setStyle({style:light?Style.Dark:Style.Light}).catch(()=>{});};
  update();
  const observer=new MutationObserver(update);observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  const listener=App.addListener("backButton",({canGoBack})=>{if(canGoBack||window.history.length>1)window.history.back();else App.exitApp();});
  return()=>{observer.disconnect();listener.then(h=>h.remove());};
 },[]);
 return null;
}
