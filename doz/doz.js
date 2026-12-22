// Doz verileri ve hesap. Bir ilacı değiştirirken kaynağını da güncelle.
(function(g){
const f=x=>(Math.round(x*10)/10).toLocaleString('tr-TR'),f2=x=>(Math.round(x*100)/100).toLocaleString('tr-TR');
const num=s=>{s=String(s??'').trim().replace(',','.');return /^\d+(\.\d+)?$/.test(s)?+s:NaN};
const norm=s=>String(s).toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ş/g,'s').replace(/[^a-z0-9]+/g,' ').trim();
const T='https://titck.gov.tr/storage/';
const PU=['Parasetamol içeren başka ilaçla (grip şurupları dahil) birlikte verme.','Şiddetli karaciğer veya böbrek yetmezliğinde verilmez.','Doktora danışmadan 3 günden uzun kullanma.'];
const SET=['Şiddetli böbrek yetmezliğinde kullanılmaz, böbrek hastalığında dozu hekim ayarlar.','Uyku hali yapabilir.'];
const LEV=['En fazla 7 gün. Geçmezse doktora danış.','Ağır karaciğer yetmezliği, bronşektazi ve siliyer diskinezide kullanılmaz.'];
const LIST=[
{id:'par120',ad:'Calpol / Tylol 120',et:'Parasetamol',kons:'120 mg / 5 ml',mgml:24,tip:'par',min:0.25,ara:'calpol tylol 120 parasetamol',uyari:PU,src:'https://medikalakademi.com.tr/wp-content/uploads/2024/08/calpol-surup-120mg-5ml.pdf',srcn:'Calpol 120 mg/5 ml kullanma talimatı'},
{id:'par250',ad:'Calpol 6 Plus / Tylol 6 Plus / Piretikol 250',et:'Parasetamol',kons:'250 mg / 5 ml',mgml:50,tip:'par',min:6,ara:'calpol tylol 6 plus piretikol 250 parasetamol',uyari:PU,src:T+'Archive/2020/kubKtAttachments/kubtemiz_8f5b503a-f83f-49ff-96df-7a876c94cb31.pdf',srcn:'Piretikol 250 mg/5 ml KÜB (TİTCK)'},
{id:'ibu',ad:'Dolven / Pedifen 100',et:'İbuprofen',kons:'100 mg / 5 ml',mgml:20,tip:'ibu',ara:'dolven pedifen kidyfen 100 ibuprofen',uyari:['Aspirin veya benzeri ağrı kesiciyle astım ya da ürtiker öyküsü varsa verilmez.','Su kaybı (kusma, ishal) varsa böbrek riski artar, önce doktora danış.','Su çiçeğinde verme.','Ağır böbrek veya karaciğer yetmezliğinde ve kanama eğiliminde verilmez.'],src:T+'Archive/2020/kubKtAttachments/YAYINDOLVENURUPKUB_c9e0bdfa-8824-42e3-a84f-630b6eb1831b.pdf',srcn:'Dolven 100 mg/5 ml KÜB (TİTCK)'},
{id:'set',ad:'Zyrtec / Hitrizin şurup',et:'Setirizin',kons:'1 mg / ml',mgml:1,tip:'yas',bant:[[2,6,2.5,2],[6,12,5,2]],ara:'zyrtec hitrizin surup setirizin',uyari:SET,src:'https://www.ilacrehberi.com/v/zyrtec-1-mgml-urup-99c2/kub/',srcn:'Zyrtec 1 mg/ml KÜB'},
{id:'des',ad:'Aerius şurup',et:'Desloratadin',kons:'0,5 mg / ml',mgml:.5,tip:'yas',bant:[[1,6,2.5,1],[6,12,5,1]],ara:'aerius surup oral cozelti desloratadin',uyari:['Şiddetli böbrek yetmezliğinde dikkatle kullanılır.'],src:T+'kubKtAttachments/63e6abf521098.pdf',srcn:'Aerius 0,5 mg/ml kullanma talimatı (TİTCK)'},
{id:'lev',ad:'Levopront şurup',et:'Levodropropizin',kons:'30 mg / 5 ml',mgml:6,tip:'lev',ml:[3,5,10],ara:'levopront surup levodropropizin',uyari:LEV,src:T+'kubKtAttachments/AEMmdIDdddche.pdf',srcn:'Levopront 30 mg/5 ml KÜB (TİTCK)'}];
const RX='augmentin amoklavin klamoks klavunat croxilex amoksisilin largopen alfoxil zinnat aksef sefuroksim cefaks suprax sefiksim iespor klacid macrol klaritromisin azitromisin azitro zitromax tremac bactrim prednol prednizolon deksametazon dekort ventolin salbutamol singulair montelukast tamiflu oseltamivir'.split(' ');
const ST='aspirin coraspin asetilsalisilik ecopirin'.split(' ');
function find(q){const t=norm(q).split(' ').filter(Boolean);return LIST.filter(d=>{const a=d.ara.split(' ');return t.every(x=>a.some(y=>y.startsWith(x)))})}
function note(q){const t=norm(q).split(' ').filter(x=>x.length>2),h=l=>t.some(x=>l.some(y=>y.startsWith(x)));
 if(find(q).length)return null;
 if(h(ST))return{stop:1,t:'Aspirini çocuğa verme: Reye sendromu riski. Yalnızca hekim özel bir nedenle yazdıysa kullanılır.'};
 if(h(RX))return{t:'Reçeteli ilaç: hekimin yazdığı doz geçerli. Reçetedeki mg/kg değerini aşağıya gir, ml karşılığını hesaplayayım.'};return null}
function age(b,now=new Date()){let y=now.getFullYear()-b[0],m=now.getMonth()+1-b[1];if(now.getDate()<b[2])m--;if(m<0){y--;m+=12}return{y,m,txt:y+' yaş '+m+' ay'}}
const lo5=x=>Math.ceil(x*2-1e-9)/2,hi5=x=>Math.floor(x*2+1e-9)/2;
const rng=(a,b)=>{let l=lo5(a),h=hi5(b);if(l>=h)l=h;return l===h?f(h)+' ml':f(l)+'–'+f(h)+' ml'};
const top=(ml,k,mgml,on='')=>`${on}${f(ml*k)} ml (${f2(ml*k*mgml)} mg)`;
function calc(d,w,y){
 if(d.tip==='par'){if(y<d.min)return{stop:'Bu form 6 yaş üzeri için. 120 mg/5 ml olanı seç.'};
  const h=Math.min(15*w,w>30?500:1e9),l=Math.min(10*w,h),day=Math.min(60*w,w>30?2000:1e9);
  return{lo:l,hi:h,big:rng(l/d.mgml,h/d.mgml),freq:'6 saatte bir, günde en fazla 4 kez',kez:'Günde en fazla 4 kez, 6 saatte bir',top:top(hi5(h/d.mgml),4,d.mgml,'en fazla '),how:`Doz başına 10–15 mg/kg: ${f(l)}–${f(h)} mg.`+(w>30&&15*w>500?' Tek dozda 500 mg sınırı uygulandı.':''),lines:[`24 saatte en fazla ${f(day)} mg.`,'İki doz arasında en az 4 saat olmalı.','İşe yarayan en düşük dozu, en kısa süre kullan.']}}
 if(d.tip==='ibu'){const m=y>=3&&y<8?5:y>=8&&y<13?10:0;if(!m||w<=7)return{stop:'Bu yaş için burada doz yok. Prospektüse bak.'};
  return{ml:m,big:f(m)+' ml',freq:'günde 3–4 kez, 6 saatte bir',kez:'Günde 3–4 kez, 6 saatte bir',top:`${f(m*3)}–${f(m*4)} ml (${f(m*60)}–${f(m*80)} mg)`,how:`Ürün bilgisindeki yaş tablosu: ${y<8?'3–7':'8–12'} yaş, ${m*20} mg.`,lines:[`Aynı belgedeki kilo hesabı daha yüksek çıkabilir: günde toplam 20–30 mg/kg, yani ${f(20*w)}–${f(30*w)} mg. Bu, 4 doza bölününce doz başına ${rng(20*w/80,30*w/80)} eder.`,'Tablo dozu yetmezse kilo hesabına çıkma kararını çocuğun doktoruyla ver.',`24 saatte ${f(30*w)} mg toplamını aşma.`]}}
 if(d.tip==='yas'){const b=d.bant.find(b=>y>=b[0]&&y<b[1]);if(!b)return{stop:'Bu yaş için burada doz yok. Prospektüse bak.'};
  return{ml:b[2],big:f(b[2])+' ml',kez:'Günde '+b[3]+' kez',top:top(b[2],b[3],d.mgml),freq:b[3]===1?'günde 1 kez':'günde '+b[3]+' kez',how:`Bu ilacın dozu kiloya değil yaşa göre: ${b[0]}–${b[1]-1} yaş, ${f2(b[2]*d.mgml)} mg.`,lines:[]}}
 if(d.tip==='lev'){if(y<6)return{stop:'Ürün bilgisi 6 yaş altında kullanılmasını önermiyor. Doktora danış.'};
  if(w<10)return{stop:'Bu kilo için doz yok.'};const i=w<=20?0:w<=30?1:2,m=d.ml[i];
  return{ml:m,big:f(m)+' ml',freq:'günde 3 kez, en az 6 saat arayla',kez:'Günde 3 kez, en az 6 saat arayla',top:top(m,3,d.mgml),how:`Kilo aralığı ${['10–20 kg','20–30 kg','30 kg üstü'][i]}: ${f(m*d.mgml)} mg.`,lines:[]}}}
function manual(w,d,u,n,cap,mg,ml){if(![w,d,n,mg,ml].every(x=>x>0)||!u||!Number.isInteger(n)||n>8||(cap!==null&&!(cap>0)))return null;
 let x=w*d/(u==='gun'?n:1),c=false;if(cap&&x>cap){x=cap;c=true}return{mg:x,ml:x*ml/mg,n,cap:c}}
function last(v){let b=null;for(const r of v.slice(1)){const kg=num(r[2]);let s=String(r[0]||''),m=s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/),p=s.match(/^(\d{4})-(\d\d)-(\d\d)$/);
 const t=m?+new Date(m[3],m[2]-1,m[1]):p?+new Date(p[1],p[2]-1,p[3]):Date.parse(s);if(kg>=5&&kg<=90&&t&&(!b||t>=b.t))b={kg,t}}return b}
g.DOZ={LIST,find,note,age,calc,manual,last,num,norm,f,f2};
})(typeof self!=='undefined'?self:globalThis);
