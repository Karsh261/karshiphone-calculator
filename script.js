const exprEl = document.getElementById("expression");
const resEl = document.getElementById("result");
const fracEl = document.getElementById("fraction");
const repEl = document.getElementById("repeat");

let tokens=[],current="",lastOp=null,lastVal=null;

document.querySelectorAll("button").forEach(b=>{
 b.onclick=()=>{
   if(navigator.vibrate) navigator.vibrate(8);
   input(b.textContent);
 };
});

function input(v){
 if(!isNaN(v)||v==="."){current+=v;update();return;}

 if(v==="AC"){tokens=[];current="";clear();return;}
 if(v==="⌫"){current=current.slice(0,-1);update();return;}

 if(v==="%"){ // Google-style %
   if(current && tokens.length){
     let base = Number(tokens[tokens.length-2]||0);
     current = (base * Number(current)/100).toString();
     update();
   }
   return;
 }

 if(["+","−","×","÷"].includes(v)){
   push();
   tokens.push(v);
   lastOp=v;
   exprEl.textContent=tokens.join(" ");
   return;
 }

 if(v==="="){
   push();
   let r = evalTokens(tokens);
   resEl.textContent=r;
   showExtras(r);
   lastVal=r;
   tokens=[];
   current=r;
 }
}

function push(){ if(current){tokens.push(current);current="";} }

function update(){
 exprEl.textContent=[...tokens,current].join(" ");
 try{
   let r=evalTokens([...tokens,current]);
   resEl.textContent=r;
   showExtras(r);
 }catch{}
}

function clear(){
 resEl.textContent="0";exprEl.textContent="";fracEl.textContent="";repEl.textContent="";
}

function evalTokens(t){
 let arr=t.slice();
 for(let i=0;i<arr.length;i++){
  if(arr[i]==="×"||arr[i]==="÷"){
    let a=Number(arr[i-1]),b=Number(arr[i+1]);
    let r=arr[i]==="×"?a*b:a/b;
    arr.splice(i-1,3,r.toString());i--;
  }
 }
 let res=Number(arr[0]);
 for(let i=1;i<arr.length;i+=2){
   let n=Number(arr[i+1]);
   res=arr[i]==="+"?res+n:res-n;
 }
 return format(res);
}

function format(n){
 if(!Number.isFinite(n)) return "Error";
 let s=n.toString();
 if(s.includes(".")){
   s=parseFloat(n.toFixed(10)).toString();
 }
 return s;
}

function showExtras(val){
 fracEl.textContent="";repEl.textContent="";
 if(!val.includes(".")) return;
 let num=Number(val);

 // fraction
 let f=fraction(num);
 if(f) fracEl.textContent=f;

 // repeating decimal detect
 let m=val.match(/(\d+\.)(\d{3,})\2/);
 if(m) repEl.textContent="Repeating";
}

function fraction(x){
 let tol=1e-6;
 let h1=1,h2=0,k1=0,k2=1,b=x;
 do{
  let a=Math.floor(b);
  [h1,h2]=[a*h1+h2,h1];
  [k1,k2]=[a*k1+k2,k1];
  b=1/(b-a);
 }while(Math.abs(x-h1/k1)>x*tol);
 if(k1>1000) return null;
 let w=Math.floor(h1/k1),r=h1%k1;
 return r? (w?`${w} ${r}/${k1}`:`${r}/${k1}`):null;
}
