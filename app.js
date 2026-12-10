const MENU=[
{id:1,name:"Chicken Dum Biryani",cat:"Biryani",price:220,veg:0,e:"🍗"},
{id:2,name:"Mutton Biryani",cat:"Biryani",price:320,veg:0,e:"🍖"},
{id:3,name:"Veg Biryani",cat:"Biryani",price:160,veg:1,e:"🍛"},
{id:4,name:"Ghee Podi Idli (3)",cat:"Tiffin",price:90,veg:1,e:"🍚"},
{id:5,name:"Masala Dosa",cat:"Tiffin",price:100,veg:1,e:"🥞"},
{id:6,name:"Kal Dosa with Chicken Gravy",cat:"Tiffin",price:140,veg:0,e:"🍲"},
{id:7,name:"Parotta (2) with Veg Kurma",cat:"Tiffin",price:110,veg:1,e:"🫓"},
{id:8,name:"South Indian Meals",cat:"Meals",price:150,veg:1,e:"🍽️"},
{id:9,name:"Chicken Chettinad",cat:"Meals",price:240,veg:0,e:"🥘"},
{id:10,name:"Paneer Butter Masala",cat:"Meals",price:210,veg:1,e:"🧀"},
{id:11,name:"Chicken 65",cat:"Starters",price:180,veg:0,e:"🍗"},
{id:12,name:"Gobi Manchurian",cat:"Starters",price:140,veg:1,e:"🥦"},
{id:13,name:"Fish Fry",cat:"Starters",price:260,veg:0,e:"🐟"},
{id:14,name:"Gulab Jamun (2)",cat:"Desserts",price:70,veg:1,e:"🍮"},
{id:15,name:"Payasam",cat:"Desserts",price:80,veg:1,e:"🥣"},
{id:16,name:"Filter Coffee",cat:"Drinks",price:40,veg:1,e:"☕"},
{id:17,name:"Fresh Lime Soda",cat:"Drinks",price:50,veg:1,e:"🍋"},
{id:18,name:"Rose Milk",cat:"Drinks",price:60,veg:1,e:"🥛"},
{id:19,name:"Badam Milk",cat:"Drinks",price:100,veg:1,e:"🥛"},
{id:20,name:"Pista Kulfi",cat:"Desserts",price:50,veg:1,e:"🥣"}];

const CATS=["All",...new Set(MENU.map(m=>m.cat))];
const STEPS=["Order placed","Preparing your food","Out for delivery","Delivered"],AT=[0,10,25,45];
const FREE_ABOVE=399,FEE=30,GST=0.05,CODE="WELCOME50",CODE_OFF=50,CODE_MIN=200;
const $=s=>document.querySelector(s);
const inr=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let cart=load("cart",{}),order=load("order",null),cat="All",coupon=false,couponMsg="",view="cart",isOpen=false,timer=null;
const panel=$("#panel"),scrim=$("#scrim");

function bill(){
 const sub=Object.entries(cart).reduce((s,[id,q])=>s+MENU.find(m=>m.id==id).price*q,0);
 const fee=sub===0||sub>=FREE_ABOVE?0:FEE,gst=Math.round(sub*GST),disc=coupon&&sub>=CODE_MIN?CODE_OFF:0;
 return{sub,fee,gst,disc,total:sub+fee+gst-disc};
}
const stepper=(id,n,p="")=>`<div class="step"><button type="button" data-k="${p}dec${id}" data-dec="${id}" aria-label="Remove one">−</button><span>${n}</span><button type="button" data-k="${p}inc${id}" data-inc="${id}" aria-label="Add one">+</button></div>`;

function renderChips(){
 $("#chips").innerHTML=CATS.map(c=>`<button type="button" data-cat="${c}" aria-pressed="${c===cat}">${c}</button>`).join("");
}
function renderMenu(){
 const q=$("#q").value.trim().toLowerCase(),veg=$("#vegOnly").checked;
 const list=MENU.filter(m=>(cat==="All"||m.cat===cat)&&(!veg||m.veg)&&m.name.toLowerCase().includes(q));
 $("#menu").innerHTML=list.length?list.map(m=>{const n=cart[m.id]||0;
  return `<article class="card"><div class="pic" style="--h:${m.id*47%360}" aria-hidden="true">${m.e}</div><div class="body"><h3><span class="dot ${m.veg?"veg":"non"}" role="img" aria-label="${m.veg?"Vegetarian":"Non-vegetarian"}"></span>${m.name}</h3><p class="price">${inr(m.price)}</p>${n?stepper(m.id,n,""):`<button type="button" class="add" data-k="add${m.id}" data-add="${m.id}">Add</button>`}</div></article>`;
 }).join(""):`<p class="empty">No dishes match. Try a different search.</p>`;
}
function renderBadge(){
 const n=Object.values(cart).reduce((a,b)=>a+b,0);
 $("#cartBtn").textContent=`Cart (${n})`;
 $("#trackBtn").hidden=!order;
}
const billHtml=b=>`<div class="bill"><div><span>Subtotal</span><span>${inr(b.sub)}</span></div><div><span>Delivery${b.fee?"":" (free above "+inr(FREE_ABOVE)+")"}</span><span>${b.fee?inr(b.fee):"Free"}</span></div><div><span>GST (5%)</span><span>${inr(b.gst)}</span></div>${b.disc?`<div><span>Coupon ${CODE}</span><span>−${inr(b.disc)}</span></div>`:""}<div class="total"><span>Total</span><span>${inr(b.total)}</span></div></div>`;

function cartView(){
 const ids=Object.keys(cart);
 if(!ids.length)return `<p class="empty">Your cart is empty. Add something tasty from the menu.</p>`;
 return `<ul class="lines">${ids.map(id=>{const m=MENU.find(x=>x.id==id);return `<li><span>${m.name}</span>${stepper(m.id,cart[id],"c-")}<b>${inr(m.price*cart[id])}</b></li>`}).join("")}</ul>
 <form id="couponForm" class="coupon"><label class="sr" for="cp">Coupon code</label><input id="cp" placeholder="Coupon code (try ${CODE})" value="${coupon?CODE:""}"><button type="submit">Apply</button></form>
 <p class="cmsg" role="status">${couponMsg}</p>${billHtml(bill())}<button type="button" class="cta" data-go="checkout">Proceed to checkout</button>`;
}
function checkoutView(){
 return `<button type="button" class="link" data-go="cart">← Back to cart</button>
 <form id="orderForm"><label>Name<input name="name" required autocomplete="name"></label>
 <label>Mobile number<input name="phone" required pattern="[6-9][0-9]{9}" inputmode="numeric" maxlength="10" title="Enter a 10-digit mobile number" autocomplete="tel"></label>
 <label>Delivery address<textarea name="address" rows="3" required></textarea></label>
 <fieldset><legend>Payment</legend><label><input type="radio" name="pay" value="UPI" checked> UPI</label><label><input type="radio" name="pay" value="Cash on delivery"> Cash on delivery</label><label><input type="radio" name="pay" value="Card on delivery"> Card on delivery</label></fieldset>
 ${billHtml(bill())}<button class="cta" type="submit">Place order</button><p class="note">This is a demo app. No real payment is taken.</p></form>`;
}
function stage(){const t=(Date.now()-order.start)/1000;return AT.reduce((s,a,i)=>t>=a?i:s,0);}
function trackInner(){
 const s=stage();
 return `<p><b>Order ${esc(order.id)}</b> · ${inr(order.total)} · ${esc(order.pay)}</p>
 <ol class="track">${STEPS.map((t,i)=>`<li class="${i<s||s===3?"done":i===s?"now":""}">${t}</li>`).join("")}</ol>
 <p>${s===3?"Your order has been delivered. Enjoy your meal!":"Estimated arrival: about 30 minutes."}</p>
 <p class="note">Delivering to: ${esc(order.address)}</p><p class="note">${order.items.map(esc).join(", ")}</p>`;
}
function trackView(){return `<div id="trk">${trackInner()}</div><button type="button" class="cta" data-close>Back to menu</button>`;}

function renderView(){
 $("#panelTitle").textContent={cart:"Your cart",checkout:"Checkout",track:"Track your order"}[view];
 $("#view").innerHTML=view==="cart"?cartView():view==="checkout"?checkoutView():trackView();
}
function openPanel(v){
 view=v;renderView();isOpen=true;panel.inert=false;panel.classList.add("open");scrim.hidden=false;
 $("#panelTitle").focus();
 clearInterval(timer);
 if(v==="track"&&order)timer=setInterval(()=>{const t=$("#trk");if(t)t.innerHTML=trackInner();if(stage()===3)clearInterval(timer);},1000);
}
function closePanel(){
 isOpen=false;panel.classList.remove("open");panel.inert=true;scrim.hidden=true;clearInterval(timer);
 $("#cartBtn").focus();
}
function update(){
 save("cart",cart);
 const f=document.activeElement?.dataset?.k;
 renderMenu();renderBadge();if(isOpen&&view==="cart")renderView();
 if(f){const k=f.startsWith("add")?"inc"+f.slice(3):f;document.querySelector(`[data-k="${k}"]`)?.focus();}
}
function change(id,d){cart[id]=(cart[id]||0)+d;if(cart[id]<=0)delete cart[id];if(!Object.keys(cart).length){coupon=false;couponMsg="";}update();}

document.addEventListener("click",e=>{
 const t=e.target.closest("button");if(!t)return;
 if(t.dataset.add)change(+t.dataset.add,1);
 else if(t.dataset.inc)change(+t.dataset.inc,1);
 else if(t.dataset.dec)change(+t.dataset.dec,-1);
 else if(t.dataset.cat){cat=t.dataset.cat;renderChips();renderMenu();}
 else if(t.dataset.go){view=t.dataset.go;renderView();$("#panelTitle").focus();}
 else if(t.hasAttribute("data-close")||t.id==="closeBtn")closePanel();
});
scrim.addEventListener("click",closePanel);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&isOpen)closePanel();});
$("#cartBtn").addEventListener("click",()=>openPanel("cart"));
$("#trackBtn").addEventListener("click",()=>openPanel("track"));
$("#q").addEventListener("input",renderMenu);
$("#vegOnly").addEventListener("change",renderMenu);
panel.addEventListener("submit",e=>{
 e.preventDefault();
 if(e.target.id==="couponForm"){
  const v=$("#cp").value.trim().toUpperCase(),b=bill();
  if(v!==CODE){coupon=false;couponMsg="That code isn’t valid.";}
  else if(b.sub<CODE_MIN){coupon=false;couponMsg=`${CODE} needs an order of at least ${inr(CODE_MIN)}.`;}
  else{coupon=true;couponMsg=`${CODE} applied. You save ${inr(CODE_OFF)}.`;}
  renderView();
 }else if(e.target.id==="orderForm"){
  const f=new FormData(e.target),b=bill();
  order={id:"SP"+Math.floor(1000+Math.random()*9000),start:Date.now(),address:f.get("address"),pay:f.get("pay"),total:b.total,
   items:Object.entries(cart).map(([id,q])=>`${q} × ${MENU.find(m=>m.id==id).name}`)};
  save("order",order);cart={};coupon=false;couponMsg="";save("cart",cart);
  renderMenu();renderBadge();openPanel("track");
 }
});
renderChips();renderMenu();renderBadge();
