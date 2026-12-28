// Ludus · fichas — módulo comum (Jack, 22/12/2026)
// Dados de sistema copiados do Quick Reference / Player's Guide v2026-11-17-1753.
// Conexão com o Firebase (projeto ludus-fichas). A chave web do Firebase é pública por desenho;
// quem protege os dados são as regras do Firestore (código longo e aleatório, sem listagem).
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { initializeFirestore, persistentLocalCache, doc, getDoc, setDoc, updateDoc, onSnapshot, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyD-eRmHELz2EwxMR13WjhVPNefEH1NokwQ",
  authDomain: "ludus-fichas.firebaseapp.com",
  projectId: "ludus-fichas",
  storageBucket: "ludus-fichas.firebasestorage.app",
  messagingSenderId: "667252617644",
  appId: "1:667252617644:web:7c1ccb2646b72ddcb20a09"
});
// cache local: se a internet cair, o toque fica guardado e sobe quando ela voltar
export const db = initializeFirestore(app, { localCache: persistentLocalCache() });
export { doc, getDoc, setDoc, updateDoc, onSnapshot, serverTimestamp };

export const FLAMES={
  Blue:{hex:"#3d8bd9",focus:"Wit",spark:"Last Hand",sparkd:"Touch something somebody made and know the last thing that was done to it: opened, mended, cleaned, forced, dropped.",
        taper:"Pattern",taperd:"Name how something in front of you was made, trained, built or taught — and therefore where it fails."},
  Green:{hex:"#3fae5a",focus:"Instinct",spark:"Read",sparkd:"Look at one living thing and know one plain fact about its state — hurt, afraid, hungry, lying still.",
        taper:"Mend",taperd:"Put a hand on one hurt living thing and hold it together: BROKEN stops getting worse; anything less comes up one step."},
  Red:{hex:"#e2543c",focus:"Courage",spark:"Steady",sparkd:"Something you are touching holds still or grows warm: a knot, a ladder, your own hand, a pan of milk.",
        taper:"Reinforce",taperd:"Part of your own body, or a small area of something you touch, becomes far harder to break, cut, burn or bend."},
  Yellow:{hex:"#e3b53b",focus:"Empathy",spark:"Reach",sparkd:"One wordless feeling reaches one person you can see — wait, run, calm, not now.",
        taper:"Hold",taperd:"Reach one person you can see and take one thing off them: the fear, the rage, the decision to swing."}
};
export const FOCUS_COLOR={Courage:"#e2543c",Empathy:"#e3b53b",Instinct:"#3fae5a",Wit:"#3d8bd9"};
export const MOVES={Courage:"Bravery · Defiance",Empathy:"Assistance · Rapport",Instinct:"Reflex · Scan",Wit:"Craft · Logic"};
export const SIG={Vanguard:["Shield the Line","Bravery to protect someone: on 7–9, <b>you</b> choose the complication."],
           Diplomat:["Read the Room","Scan a <b>person</b>: roll with Empathy instead of Instinct."],
           Strategist:["Power of Observation","Logic: a total of 5 or 6 counts as a Mixed Result."],
           Scout:["Nothing Slips By","Scan: a total of 5 or 6 counts as a Mixed Result."]};
export const TRAITS={Human:["Kinship Everywhere","Name one distant relation or old acquaintance wherever you go. They are not obliged to help. Once per adventure."],
  Wickborn:["The Old Sense","You feel that burning has happened nearby, and roughly how much. Never who, never why, never what it did."],
  Greenkept:["Green Memory","You can tell how long a place has been as it is — older, younger, about the same. Never a date."],
  Duskborn:["Nightsight","You see in poor light as others see at dusk. Full daylight tires your eyes within the hour."],
  "Orc-blooded":["Orc-blooded","You recover fast: INJURED is gone after one night instead of two. BROKEN never clears on its own."],
  "Elf-touched":["Elf-touched","A trace of an elven sense — enough to notice something, never enough to be sure of it."]};
export const ARCH_FOCUS={Vanguard:{Courage:2,Instinct:1,Empathy:0,Wit:-1},Diplomat:{Empathy:2,Wit:1,Instinct:0,Courage:-1},
  Strategist:{Wit:2,Instinct:1,Empathy:0,Courage:-1},Scout:{Instinct:2,Courage:1,Wit:0,Empathy:-1}};
// Kit da ONE-SHOT de Coldharbour (Jack, 27/12/2026, pedido do Fábio): três itens úteis na noite do cerco,
// com a arma que aparece nos retratos. O kit da Tallow Coast (bengala, carta selada...) e o item pessoal
// são de campanha e não servem numa noite só. Item nunca mexe em dado (regra do core): só permite na ficção.
// ATENÇÃO: a ficha do Ace no repositório puxa o Kit do core; ele precisa abrir Kit por aventura, senão
// este kit volta ao da campanha quando a versão dele for publicada aqui.
export const ARCH_KIT={Vanguard:[["Shield","L"],["Torch","M"],["Heavy cloak","M"]],
  Diplomat:[["Wooden staff","L"],["Bandages and splints","M"],["Flint and steel","S"]],
  Strategist:[["Short sword","M"],["Map of the Goat Road","S"],["Chalk and notebook","S"]],
  Scout:[["Bow and arrows","L"],["Hunting knife","M"],["Rope","M"]]};
export const CHARS={
  liam:{name:"Liam Holloway",folk:"Human",lineage:"Emberkin",bloodline:"Orc-blooded",archetype:"Vanguard",flame:"Red",quote:"I'll go first."},
  edric:{name:"Edric Thorne",folk:"Wickborn",archetype:"Strategist",flame:"Blue",quote:"Wait. Something doesn't fit."},
  ottilie:{name:"Ottilie Finch",folk:"Hybrid",animal:"Lynx",gift:"Lynx ears: I hear quiet sounds — steps, breathing — through a closed door.",archetype:"Scout",flame:"Green",quote:"Don't move. Listen."},
  rowan:{name:"Rowan Ivel",folk:"Greenkept",archetype:"Diplomat",flame:"Yellow",quote:"Tell me what you need."},
  nyssa:{name:"Nyssa Mourne",folk:"Duskborn",archetype:"Vanguard",flame:"Red",quote:"Night is my watch.",kit:[["Long knife","M"],["Torch","M"],["Heavy cloak","M"]]}
};

export function build(c){
  const f=FLAMES[c.flame];
  let trait;
  if(c.folk==="Hybrid") trait=["The Animal's Gift ("+c.animal+")",c.gift];
  else if(c.folk==="Human"&&c.bloodline) trait=TRAITS[c.bloodline];
  else trait=TRAITS[c.folk];
  const folkLine=c.folk==="Human"?["Human",c.lineage,c.bloodline].filter(Boolean).join(" · "):c.folk==="Hybrid"?("Hybrid · "+c.animal):c.folk;
  return {...c,folkLine,trait,fl:f,focus:c.focus||ARCH_FOCUS[c.archetype],
    kit:(c.kit||ARCH_KIT[c.archetype]).map(([n,s])=>({n,s})),warrant:"Full Warrant · Apprentice Warden of the Concord"};
}

export const STATES=["UNHARMED","HURT","INJURED","BROKEN","DOWN"];
export function startState(){return {player:"",lp:4,strongHit:false,taper:"ready",cond:"UNHARMED",cnote:"",kp:0,kit:[true,true,true],
  extra:[{n:"",s:"S",ok:true},{n:"",s:"S",ok:true},{n:"",s:"S",ok:true}],notes:""}}
// código longo e aleatório (24 caracteres): é ele que protege cada ficha e cada mesa
export function newId(){const a="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";const r=crypto.getRandomValues(new Uint8Array(24));return Array.from(r,x=>a[x%a.length]).join("")}
export const esc=t=>String(t??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
export function sign(v){return v>0?"+"+v:v<0?"\u2212"+(-v):"0"}
