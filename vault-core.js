'use strict';
(function(root){
const ITERATIONS=600000,encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
function b64(a){let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);}
function un64(s,max){if(typeof s!=='string'||s.length>max||!/^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s))throw Error('Invalid encoding');return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
function parse(raw){const r=typeof raw==='string'?JSON.parse(raw):raw;if(!r||r.version!==1||r.iterations!==ITERATIONS||r.algorithm!=='AES-GCM')throw Error('Invalid vault');const salt=un64(r.salt,24),iv=un64(r.iv,16),cipher=un64(r.cipher,100000);if(salt.length!==16||iv.length!==12||cipher.length<16||cipher.length>72016)throw Error('Invalid vault');return{salt,iv,cipher};}
async function derive(pass,salt,crypto=root.crypto){if(typeof pass!=='string'||pass.length<12||pass.length>128||salt.length!==16||!crypto?.subtle)throw Error('Passphrase or crypto unavailable');const material=await crypto.subtle.importKey('raw',encoder.encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITERATIONS,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function encrypt(text,key,salt,crypto=root.crypto){if(typeof text!=='string'||text.length>12000)throw Error('Note exceeds limit');const iv=crypto.getRandomValues(new Uint8Array(12)),data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(text));return JSON.stringify({version:1,algorithm:'AES-GCM',iterations:ITERATIONS,salt:b64(salt),iv:b64(iv),cipher:b64(new Uint8Array(data))});}
async function decrypt(raw,pass,crypto=root.crypto){const {salt,iv,cipher}=parse(raw),key=await derive(pass,salt,crypto),text=decoder.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},key,cipher));if(text.length>12000)throw Error('Note exceeds limit');return{text,key,salt};}
const api={parse,derive,encrypt,decrypt,ITERATIONS};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WARGRID_VAULT=api;
})(globalThis);
