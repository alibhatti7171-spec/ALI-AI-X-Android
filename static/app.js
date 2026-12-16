const $=id=>document.getElementById(id);
const chat=$("chat"), input=$("command");
function say(text,who="bot"){const d=document.createElement("div");d.className="bubble "+who;d.textContent=text;chat.appendChild(d);chat.scrollTop=chat.scrollHeight;}
function normalize(s){return s.toLowerCase().trim().replace(/[.!?]/g,"");}
const apps={
 "youtube":"https://www.youtube.com/",
 "whatsapp":"https://wa.me/",
 "google maps":"https://maps.google.com/",
 "maps":"https://maps.google.com/",
 "chrome":"https://www.google.com/",
 "gmail":"https://mail.google.com/",
 "phone":"tel:",
 "camera":"intent:#Intent;action=android.media.action.IMAGE_CAPTURE;end",
 "calculator":"https://www.google.com/search?q=calculator"
};
function launch(name){
 const key=name.toLowerCase().trim();
 if(apps[key]){if(key==="phone"){location.href="tel:";return `Opening phone app if supported.`;}
   if(key==="camera"){location.href=apps[key];return "Sending a request to open the camera. Your Android device may ask for permission.";}
   location.href=apps[key];return `Opening ${name}. If the app is installed, Android may open it; otherwise the website will open.`;
 }
 return null;
}
function handle(raw){
 const q=normalize(raw);if(!q)return;
 say(raw,"user");input.value="";
 let response="";
 if(["help","madad","commands"].includes(q)){
 response="You can try:\n• open YouTube / WhatsApp / Maps / Chrome / Gmail\n• open phone / camera / calculator\n• search [your topic]\n• what time is it\n• calculate 25 * 4\n• save note (use the notes box below)\n\nAndroid only allows supported app links; this assistant cannot control every app or access private data.";
 }else if(q.includes("time")||q.includes("waqt")||q.includes("date")){
 response="Your device time is "+new Date().toLocaleString();
 }else if(q.startsWith("search ")||q.startsWith("google ")){
 const term=raw.replace(/^(search|google)\s+/i,"").trim();
 if(term){window.open("https://www.google.com/search?q="+encodeURIComponent(term),"_blank","noopener");response="Searching the web for: "+term;}
 else response="Tell me what you want to search.";
 }else if(q.startsWith("open ")){
 const name=raw.slice(5).trim();response=launch(name)||`I don't have a shortcut for "${name}". Try Help to see supported shortcuts.`;
 }else if(q.startsWith("calculate ")||q.startsWith("calc ")){
 const expr=raw.replace(/^(calculate|calc)\s+/i,"").trim();
 if(/^[0-9+\-*/().%\s]+$/.test(expr)){try{const result=Function('"use strict";return ('+expr+')')();response=String(result);}catch(e){response="I couldn't calculate that expression.";}}
 else response="For safety, use numbers and + - * / ( ) only.";
 }else if(q==="clear chat"){chat.innerHTML="";response="Chat cleared.";}
 else {const found=Object.keys(apps).find(k=>q===k+" kholo"||q==="open "+k);if(found)response=launch(found);else response="I didn't understand that command. Type Help to see what I can do.";}
 if(response)say(response);
}
$("commandForm").addEventListener("submit",e=>{e.preventDefault();handle(input.value);});
document.querySelectorAll("[data-command]").forEach(b=>b.addEventListener("click",()=>handle(b.dataset.command)));
$("saveNote").addEventListener("click",()=>{localStorage.setItem("ali_ai_x_note",$("note").value);$("noteStatus").textContent="Note saved on this device.";});
$("note").value=localStorage.getItem("ali_ai_x_note")||"";
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
$("voice").addEventListener("click",()=>{
 if(!SpeechRecognition){$("voiceHint").textContent="Voice recognition is not supported in this browser. Try Chrome; typing still works.";return;}
 const rec=new SpeechRecognition();rec.lang="en-US";rec.interimResults=false;rec.maxAlternatives=1;
 $("voiceHint").textContent="Listening…";rec.onresult=e=>{input.value=e.results[0][0].transcript;handle(input.value);$("voiceHint").textContent="Voice command received.";};
 rec.onerror=()=>{$("voiceHint").textContent="Voice input unavailable. Check microphone permission or type your command.";};
 rec.onend=()=>{};rec.start();
});
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));}
