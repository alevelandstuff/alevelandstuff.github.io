/* CS Lab · Data representation (AQA 4.5). */
(function(){
'use strict';
const {T,mcType,defsType,bankType,table,bin,nib,hex,twos,fromTwos}=CSX,{code,int,txt,mc,ans,sci}=LK;
const exact=(v,show)=>({type:'num',value:v,tol:1e-9,show:show??String(v)});
const bits8=s=>txt(s,{ph:'e.g. 0110 1010'});

/* ======================= 16. Number bases and units ======================= */
labChapter({id:'cs-number',unit:'rep',year:1,num:16,title:'Number systems and bases',blurb:'Number sets, binary, denary and hexadecimal, and units of information',spec:'4.5.1–4.5.3',
defs:[['Bit','A binary digit: 0 or 1. The fundamental unit of information.'],['Byte','A group of 8 bits.'],['Natural number','A positive whole number or zero: the set ℕ = {0, 1, 2, 3, …}.'],['Rational number','A number that can be written as a fraction of two integers.'],['Irrational number','A number that cannot be written as a fraction of two integers, such as √2 or π.'],['Ordinal number','A number that describes a position in an ordered list, such as 1st, 2nd, 3rd.'],['Kibibyte (KiB)','2¹⁰ = 1024 bytes.']],
learn:[
 {t:'note',h:'Number sets',b:T`<p>$\mathbb{N}$ natural numbers $\{0, 1, 2, \ldots\}$ (used for counting) ⊂ $\mathbb{Z}$ integers ⊂ $\mathbb{Q}$ rationals ⊂ $\mathbb{R}$ reals (used for measurement). Irrational numbers such as $\sqrt{2}$ and $\pi$ are real but not rational. <b>Ordinal</b> numbers give positions (1st, 2nd…).</p>`},
 {t:'note',h:'Bases',b:'<p>Denary is base 10, binary base 2, hexadecimal base 16 (0–9 then A–F for 10–15). One hex digit is exactly 4 bits (a nibble), so hex is a compact, less error-prone way for people to read binary. The computer still stores binary.</p>'+table(['Place values (8 bits)','128','64','32','16','8','4','2','1'],[['Example: 1011 0110','1','0','1','1','0','1','1','0']],{num:true})},
 {t:'worked',h:'Worked example: 0xB6 to binary and denary',q:'Convert the hex number B6.',steps:[['Split into digits','B = 11 = 1011, 6 = 0110'],['Binary','1011 0110'],['Denary','11 × 16 + 6 = 182']]},
 {t:'note',h:'Units',b:'<p>n bits can represent <b>2ⁿ</b> different values, so unsigned integers from 0 to 2ⁿ − 1. Binary prefixes go up in powers of 2¹⁰; decimal (SI) prefixes in powers of 10³.</p>'},
 {t:'formula',name:'Kibi vs kilo',ref:'kibi'},{t:'formula',name:'Bigger units',ref:'bigger'},{t:'formula',name:'Unsigned range',ref:'range'},
 {t:'trap',b:'1 KiB = 1024 bytes but 1 kB = 1000 bytes. Read the prefix carefully.'}
],
types:[
 bankType('binary'),
 {id:'bin2den',name:'Binary to denary',marks:1,quick:true,gen(r){
  const n=r.int(1,255),b=bin(n,8),parts=[...b].map((c,i)=>c==='1'?2**(7-i):0).filter(Boolean);
  return {q:'Convert the unsigned binary number <b>'+nib(b)+'</b> to denary.',a:int(n),hint:'Place values: 128, 64, 32, 16, 8, 4, 2, 1.',steps:[['Add the place values with a 1',parts.join(' + ')],['Denary',String(n)]]};
 }},
 {id:'den2bin',name:'Denary to binary',marks:1,quick:true,gen(r){
  const n=r.int(1,255),b=bin(n,8);let left=n;const log=[];for(const p of [128,64,32,16,8,4,2,1]){if(left>=p){log.push(p+' ✓ (left '+(left-p)+')');left-=p;}}
  return {q:'Convert <b>'+n+'</b> to an 8-bit unsigned binary number.',a:txt(b,{ph:'e.g. 0110 1010',strip0:true}),hint:'Take away the biggest place value that fits, and repeat.',steps:[['Place values used',log.join(', ')],['Binary',nib(b)]]};
 }},
 {id:'hex',name:'Hexadecimal',marks:1,quick:true,gen(r){
  const n=r.int(16,255),h=hex(n),b=bin(n,8),k=r.int(0,3);
  if(k===0)return {q:'Convert the hexadecimal number <b>'+h+'</b> to denary.',a:int(n),hint:'The left digit is worth 16s.',steps:[['Digits',h[0]+' = '+parseInt(h[0],16)+', '+h[1]+' = '+parseInt(h[1],16)],['Denary',parseInt(h[0],16)+' × 16 + '+parseInt(h[1],16)+' = '+n]]};
  if(k===1)return {q:'Convert <b>'+n+'</b> to hexadecimal.',a:txt(h,{ph:'e.g. 3F',strip0:true}),hint:'Divide by 16: the quotient is the first digit, the remainder the second.',steps:[['Divide',n+' = 16 × '+Math.floor(n/16)+' + '+n%16],['Hex',h]]};
  if(k===2)return {q:'Convert the binary number <b>'+nib(b)+'</b> to hexadecimal.',a:txt(h,{ph:'e.g. 3F',strip0:true}),hint:'Split into groups of 4 bits.',steps:[['Nibbles',b.slice(0,4)+' = '+h[0]+', '+b.slice(4)+' = '+h[1]],['Hex',h]]};
  return {q:'Convert the hexadecimal number <b>'+h+'</b> to 8-bit binary.',a:txt(b,{ph:'e.g. 0110 1010',strip0:true}),hint:'Each hex digit becomes 4 bits.',steps:[['Digits',h[0]+' = '+b.slice(0,4)+', '+h[1]+' = '+b.slice(4)],['Binary',nib(b)]]};
 }},
 {id:'units',name:'Units of information',marks:1,quick:true,gen(r){
  const k=r.int(0,3),x=r.int(2,12);
  if(k===0)return {q:'How many bytes are in '+x+' KiB?',a:int(x*1024),hint:'1 KiB = 1024 bytes.',steps:[['Multiply',x+' × 1024 = '+x*1024]]};
  if(k===1)return {q:'How many bytes are in '+x+' kB?',a:int(x*1000),hint:'1 kB = 1000 bytes.',steps:[['Multiply',x+' × 1000 = '+x*1000]]};
  if(k===2)return {q:'How many bits are in '+x+' bytes?',a:int(x*8),hint:'1 byte = 8 bits.',steps:[['Multiply',x+' × 8 = '+x*8]]};
  return {q:'How many KiB are in '+x+' MiB?',a:int(x*1024),hint:'1 MiB = 1024 KiB.',steps:[['Multiply',x+' × 1024 = '+x*1024]]};
 }},
 {id:'range',name:'How many values?',marks:1,quick:true,booklet:['range','values'],gen(r){
  const n=r.int(3,16),k=r.int(0,2);
  if(k===0)return {q:'What is the largest unsigned integer that can be stored in '+n+' bits?',a:int(2**n-1),hint:'n bits store 0 to 2ⁿ − 1.',steps:[['Largest',T`$2^{${n}} - 1 = ${2**n-1}$`]]};
  if(k===1)return {q:'How many different values can be represented with '+n+' bits?',a:int(2**n),hint:'Each extra bit doubles the number of values.',steps:[['Values',T`$2^{${n}} = ${2**n}$`]]};
  const v=r.int(5,5000),b=Math.ceil(Math.log2(v));return {q:'What is the minimum number of bits needed to give a different code to each of '+v+' items?',a:int(b),hint:'Find the smallest n with 2ⁿ ≥ '+v+'.',steps:[['Check',T`$2^{${b-1}} = ${2**(b-1)} < ${v} \leq 2^{${b}} = ${2**b}$`],['Bits',String(b)]]};
 }},
 mcType('sets','Number sets',[
  [T`Which set does $-7$ belong to, but not $\mathbb{N}$?`,T`$\mathbb{Z}$ (integers)`,[T`$\mathbb{N}$ (natural numbers)`,'The irrational numbers','None: it is not a real number'],''],
  [T`Which kind of number is $\sqrt{2}$?`,'Irrational',['Rational','Natural','Ordinal'],'It cannot be written as a fraction of two integers.'],
  [T`Which kind of number is $\tfrac{3}{8}$?`,'Rational',['Irrational','Natural','Ordinal'],''],
  ['“She finished 3rd in the race.” What kind of number is 3rd?','Ordinal',['Cardinal measurement','Irrational','Real only'],'It describes a position.'],
  ['Which numbers are used for counting?','Natural numbers',['Real numbers','Irrational numbers','Negative integers'],''],
  ['Which numbers are used for measurement?','Real numbers',['Natural numbers only','Ordinal numbers','Hexadecimal numbers'],''],
  ['Why is hexadecimal used by programmers?','It is a shorter, less error-prone way to write binary',['Computers store data in hex','It uses less memory','It is faster to process'],'']
 ]),
 defsType()
]});

/* ======================= 17. Binary arithmetic and two's complement ======================= */
labChapter({id:'cs-binary',unit:'rep',year:1,num:17,title:'Binary arithmetic and two’s complement',blurb:'Binary addition and multiplication, two’s complement, subtraction, overflow and shifts',spec:'4.5.4',
defs:[['Two’s complement','A way of representing signed integers in binary in which the most significant bit has a negative place value.'],['Overflow','When the result of a calculation is too large to be stored in the available number of bits.'],['Logical shift','Moving all the bits left or right, filling the empty positions with 0s.'],['Most significant bit (MSB)','The bit with the largest place value, at the left-hand end.']],
learn:[
 {t:'note',h:'Binary addition',b:'<p>0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10 (write 0, carry 1), 1 + 1 + 1 = 11 (write 1, carry 1). A carry out of the leftmost bit means the result needs more bits: <b>overflow</b>.</p>'},
 {t:'worked',h:'Worked example: addition',q:code('  0101 1011   (91)\n+ 0011 0110   (54)\n-----------\n  1001 0001   (145)'),steps:[['Right to left','add each column and carry 1 whenever a column adds to 2 or 3'],['Check','91 + 54 = 145 ✓']]},
 {t:'note',h:'Two’s complement',b:'<p>The MSB has place value −128 (for 8 bits), so 8 bits store −128 to +127. To make a negative number: write the positive version, <b>flip every bit, then add 1</b>. Shortcut: copy bits from the right up to and including the first 1, then flip the rest.</p>'+table(['−128','64','32','16','8','4','2','1',''],[['1','1','1','0','1','0','1','0','= −128 + 64 + 32 + 8 + 2 = −22']])},
 {t:'formula',name:'Two’s complement range',ref:'twosRange'},
 {t:'note',h:'Subtraction, multiplication and shifts',b:'<p>To calculate A − B, add A to the two’s complement of B, ignoring any carry out. Binary multiplication works like long multiplication: shift and add. A <b>logical left shift</b> by n places multiplies an unsigned number by 2ⁿ (bits falling off the left are lost); a logical right shift divides by 2ⁿ, losing remainders.</p>'},
 {t:'trap',b:'In two’s complement, adding two positives that gives a negative (MSB 1) means overflow has happened.'}
],
types:[
 {id:'add',name:'Binary addition',marks:2,quick:true,gen(r){
  const a=r.int(20,180),b=r.int(10,255-a);
  return {q:'Add these unsigned 8-bit binary numbers. Give the 8-bit result.'+code('  '+nib(bin(a))+'\n+ '+nib(bin(b))),a:bits8(bin(a+b)),hint:'Work right to left, carrying 1 when a column adds to 2 or 3.',steps:[['Denary check',a+' + '+b+' = '+(a+b)],['Result',nib(bin(a+b))]]};
 }},
 {id:'twos2den',name:'Two’s complement to denary',marks:1,quick:true,gen(r){
  const v=r.int(-128,127)||-1,b=twos(v);
  return {q:'The 8-bit binary number <b>'+nib(b)+'</b> is in two’s complement. What is it in denary?',a:int(v),hint:'The leftmost bit is worth −128.',steps:[['Place values',[...b].map((c,i)=>c==='1'?(i===0?'−128':String(2**(7-i))):null).filter(Boolean).join(' + ')],['Denary',String(v)]]};
 }},
 {id:'den2twos',name:'Denary to two’s complement',marks:2,quick:true,gen(r){
  const v=-r.int(1,128),pos=bin(-v===128?0:-v),flip=[...pos].map(c=>c==='1'?'0':'1').join(''),b=twos(v);
  return {q:'Write <b>'+v+'</b> as an 8-bit two’s complement binary number.',a:bits8(b),hint:'Write +'+(-v)+' in binary, flip every bit, then add 1.',steps:-v===128?[['Special case','−128 is 1000 0000: just the MSB']]:[['+'+(-v),nib(pos)],['Flip',nib(flip)],['Add 1',nib(b)]]};
 }},
 {id:'twosrange',name:'Two’s complement range',marks:1,quick:true,booklet:['twosRange'],gen(r){
  const n=r.int(4,16),lo=r.chance(.5);
  return {q:'What is the '+(lo?'smallest (most negative)':'largest')+' number that can be stored in '+n+'-bit two’s complement?',a:int(lo?-(2**(n-1)):2**(n-1)-1),hint:T`Range: $-2^{n-1}$ to $2^{n-1} - 1$.`,steps:[['Range',T`$-2^{${n-1}} = ${-(2**(n-1))}$ to $2^{${n-1}} - 1 = ${2**(n-1)-1}$`]]};
 }},
 {id:'subtract',name:'Subtraction with two’s complement',marks:3,gen(r){
  const a=r.int(10,120),b=r.int(5,127),res=a-b;
  return {q:'Calculate '+a+' − '+b+' using 8-bit two’s complement: add '+a+' to the two’s complement of '+b+'. Give the 8-bit result.',a:bits8(twos(res)),hint:'Make −'+b+' in two’s complement, add it to '+nib(bin(a))+', and ignore any carry out of the 8th bit.',
   steps:[['+'+a,nib(bin(a))],['−'+b,nib(twos(-b))],['Add (ignore carry out)',nib(twos(res))],['Check',nib(twos(res))+' = '+res]]};
 }},
 {id:'multiply',name:'Binary multiplication',marks:2,gen(r){
  const a=r.int(3,15),b=r.int(2,7);
  return {q:'Multiply these unsigned binary numbers. Give the result in binary.'+code('  '+a.toString(2)+'\n× '+b.toString(2)),a:txt((a*b).toString(2),{ph:'e.g. 101101',strip0:true}),hint:'For each 1 in the bottom number, write the top number shifted left, then add.',
   steps:[['Partial products',[...b.toString(2)].reverse().map((c,i)=>c==='1'?a.toString(2)+'0'.repeat(i):null).filter(Boolean).join(' + ')],['Result',(a*b).toString(2)+' = '+a*b]]};
 }},
 {id:'shift',name:'Logical shifts',marks:1,quick:true,gen(r){
  const left=r.chance(.5),k=r.int(1,3),n=left?r.int(1,255>>k):r.int(16,255),res=left?(n<<k)&255:n>>k;
  return {q:'Apply a logical '+(left?'left':'right')+' shift of '+k+' place'+(k>1?'s':'')+' to the 8-bit number <b>'+nib(bin(n))+'</b>. Give the 8-bit result.',a:bits8(bin(res)),hint:'Move every bit '+k+' place'+(k>1?'s':'')+' '+(left?'left':'right')+' and fill with 0s.',steps:[['Shift',nib(bin(res))],['Effect',left?n+' × '+2**k+' = '+res:n+' DIV '+2**k+' = '+res]]};
 }},
 mcType('overflow','Overflow and shifts',[
  ['Two positive two’s complement numbers are added and the result has MSB 1. What has happened?','Overflow: the true result is too big for the number of bits',['The result is correct and negative','Underflow','A carry has been ignored safely'],''],
  ['What is the effect of a logical left shift by 2 places on an unsigned binary number (if no bits are lost)?','It multiplies the number by 4',['It multiplies the number by 2','It divides the number by 4','It adds 2'],''],
  ['What is the effect of a logical right shift by 1 place on an unsigned binary number?','It halves the number, discarding any remainder',['It doubles the number','It makes it negative','It adds 1'],''],
  ['Which is the correct way to make a negative two’s complement number?','Write the positive version, flip all the bits, then add 1',['Flip the leftmost bit only','Add 128','Write the bits in reverse order'],''],
  ['What range of integers can 8-bit two’s complement represent?','−128 to +127',['−127 to +127','0 to 255','−255 to +255'],''],
  ['Why is two’s complement used rather than sign and magnitude?','Addition and subtraction work with the same circuit, and there is only one zero',['It can store bigger numbers','It is easier to read','It uses fewer bits for positive numbers'],'']
 ]),
 defsType()
]});

/* ======================= 18. Fixed and floating point ======================= */
function randFloat(r,mBits=8,eBits=4){
 const neg=r.chance(.3);let m;
 // normalised: positive mantissas 0.1xxxxxx (64–127), negative 1.0xxxxxx (−128 to −65)
 do{m=neg?r.int(65,128):r.int(64,127);}while(m%2===0&&r.chance(.6));
 const mv=neg?-m:m,mb=twos(mv,mBits),e=r.int(-3,5),eb=twos(e,eBits);
 return {mb,eb,m:fromTwos(mb)/2**(mBits-1),e,value:fromTwos(mb)/2**(mBits-1)*2**e};
}
const fmtNum=v=>String(+v.toFixed(8));
labChapter({id:'cs-floating',unit:'rep',year:2,num:18,title:'Fixed and floating point',blurb:'Fixed point binary, floating point with two’s complement mantissa and exponent, normalisation and errors',spec:'4.5.4',
defs:[['Fixed point','A binary representation of real numbers in which the binary point is always in the same position.'],['Floating point','A representation of real numbers using a mantissa and an exponent, so the binary point can move.'],['Mantissa','The part of a floating point number that holds its significant digits.'],['Exponent','The part of a floating point number that says how far, and which way, the binary point moves.'],['Normalisation','Adjusting a floating point number so that the mantissa starts 01 (positive) or 10 (negative), giving maximum precision.'],['Absolute error','The difference between the true value and the stored value.'],['Relative error','The absolute error divided by the true value.'],['Underflow','When a number is too small (too close to zero) to be represented.']],
learn:[
 {t:'note',h:'Fixed point',b:'<p>The binary point sits in a fixed place. After the point the place values are ½, ¼, ⅛, 1/16 … For example, with 4 bits before and 4 after the point, <b>0101.1010</b> = 4 + 1 + 0.5 + 0.125 = 5.625. Many fractions, such as 0.1, cannot be stored exactly.</p>'},
 {t:'note',h:'Floating point',b:'<p>value = mantissa × 2<sup>exponent</sup>. In AQA questions both are in <b>two’s complement</b>, and the mantissa has its binary point straight after the first (sign) bit.</p>'},
 {t:'worked',h:'Worked example: mantissa 0.1101000, exponent 0011',q:'8-bit mantissa, 4-bit exponent.',steps:[['Exponent','0011 = +3'],['Move the point 3 places right','0.1101000 → 0110.1000'],['Value','4 + 2 + 0.5 = 6.5']]},
 {t:'worked',h:'Worked example: a negative mantissa',q:'Mantissa 1.0110000, exponent 0010.',steps:[['Exponent','+2'],['Move the point','1.0110000 → 101.10000'],['Value (MSB worth −4)','−4 + 1 + 0.5 = −2.5']]},
 {t:'note',h:'Normalisation',b:'<p>A normalised mantissa starts <b>01</b> (positive) or <b>10</b> (negative), so no bits are wasted on leading 0s or 1s and precision is greatest. To normalise: shift the mantissa left until the first two bits differ, and subtract the number of places from the exponent.</p><p>More mantissa bits give more <b>precision</b>; more exponent bits give more <b>range</b>. Floating point has a bigger range than fixed point with the same bits, but is slower to process. <b>Overflow</b>: too big; <b>underflow</b>: too close to zero.</p>'},
 {t:'formula',name:'Relative error',ref:'relerr'}
],
types:[
 {id:'fixed',name:'Fixed point to denary',marks:1,quick:true,gen(r){
  const n=r.int(1,255),signed=r.chance(.35),b=bin(n),v=(signed?fromTwos(b):n)/16;
  const parts=[...b].map((c,i)=>c==='1'?(i===0&&signed?'−8':['8','4','2','1','0.5','0.25','0.125','0.0625'][i]):null).filter(Boolean);
  return {q:'This 8-bit '+(signed?'two’s complement ':'unsigned ')+'fixed point number has 4 bits before and 4 bits after the binary point. What is it in denary?'+code(b.slice(0,4)+'.'+b.slice(4)),a:exact(v,fmtNum(v)),hint:'Place values: '+(signed?'−8':'8')+', 4, 2, 1 . ½, ¼, ⅛, 1/16.',steps:[['Add the place values',parts.join(' + ')],['Denary',fmtNum(v)]]};
 }},
 {id:'tofixed',name:'Denary to fixed point',marks:2,gen(r){
  const n=r.int(1,255),v=n/16,b=bin(n);
  return {q:'Write '+fmtNum(v)+' as an unsigned fixed point binary number with 4 bits before and 4 bits after the binary point. Type the 8 bits (the point is not needed).',a:bits8(b),hint:'Whole part first, then the fraction from ½, ¼, ⅛, 1/16.',steps:[['Whole part',Math.floor(v)+' = '+b.slice(0,4)],['Fraction',fmtNum(v-Math.floor(v))+' = .'+b.slice(4)],['Answer',b.slice(0,4)+'.'+b.slice(4)]]};
 }},
 {id:'float',name:'Floating point to denary',marks:3,gen(r){
  const f=randFloat(r),sh=f.mb[0]+'.'+f.mb.slice(1);
  return {q:'A floating point number has an 8-bit mantissa and a 4-bit exponent, both in two’s complement. What is its value in denary?'+code('Mantissa: '+sh+'\nExponent: '+f.eb),a:exact(f.value,fmtNum(f.value)),hint:'Find the exponent, move the binary point that many places (right if positive), then add the place values. The leftmost bit is negative.',
   steps:[['Exponent',f.eb+' = '+f.e],['Mantissa',sh+' = '+fmtNum(f.m)],['Value',T`$${fmtNum(f.m)} \times 2^{${f.e}} = ${fmtNum(f.value)}$`]]};
 }},
 {id:'normalised',name:'Is it normalised?',marks:1,quick:true,gen(r){
  const neg=r.chance(.5),ok=r.chance(.5);let m;
  if(ok)m=neg?'10'+bin(r.int(0,63),6):'01'+bin(r.int(0,63),6);else m=neg?'11'+bin(r.int(0,63),6):'00'+bin(r.int(0,63),6);
  return {q:'Is the 8-bit two’s complement mantissa <b>'+m[0]+'.'+m.slice(1)+'</b> normalised?',a:mc(ok?'Yes':'No',[ok?'No':'Yes']),hint:'Normalised mantissas start 01 or 10.',steps:[['First two bits',m.slice(0,2)],['Answer',ok?'Yes: the first two bits differ':'No: the first two bits are the same, so a bit is being wasted']]};
 }},
 {id:'normalise',name:'Normalising',marks:3,gen(r){
  const f=randFloat(r),k=r.int(1,Math.min(3,7-f.e)),neg=f.mb[0]==='1';
  // denormalise by shifting right k places (sign-extending) and raising the exponent
  const mUn=(neg?'1'.repeat(k):'0'.repeat(k))+f.mb.slice(0,8-k),lost=f.mb.slice(8-k);
  const un=fromTwos(mUn),norm=(()=>{let m=mUn,e=f.e+k,s=0;while(m[0]===m[1]&&s<7){m=m.slice(1)+'0';e--;s++;}return {m,e,s};})();
  if(norm.e<-8||norm.e>7)return {q:'Is the 8-bit two’s complement mantissa <b>01.000000</b> normalised?',a:mc('No',['Yes']),hint:'',steps:[['Answer','No']]};
  return {q:'Normalise this floating point number (8-bit mantissa, 4-bit exponent, both two’s complement). Give the new mantissa and exponent.'+code('Mantissa: '+mUn[0]+'.'+mUn.slice(1)+'\nExponent: '+twos(f.e+k,4)),
   parts:[{label:'Mantissa',a:bits8(norm.m)},{label:'Exponent',a:txt(twos(norm.e,4),{ph:'e.g. 0011'})}],hint:'Shift the mantissa left until the first two bits differ. Subtract the number of places from the exponent.',
   steps:[['Shift left',norm.s+' place'+(norm.s>1?'s':'')+': '+norm.m[0]+'.'+norm.m.slice(1)],['Exponent',(f.e+k)+' − '+norm.s+' = '+norm.e+' = '+twos(norm.e,4)]]};
 }},
 {id:'error',name:'Absolute and relative error',marks:2,booklet:['relerr'],gen(r){
  const whole=r.int(1,9),frac=r.pick([0.1,0.2,0.3,0.6,0.7,0.9,0.35,0.45]),v=whole+frac,stored=Math.floor(v*16)/16,absE=v-stored,rel=absE/v,askRel=r.chance(.5);
  return {q:fmtNum(v)+' is stored in unsigned fixed point binary with 4 bits after the binary point, by truncating (rounding down). The stored value is '+fmtNum(stored)+'. Calculate the '+(askRel?'relative error, as a percentage':'absolute error')+'.',a:askRel?ans(rel*100,'%',{sf:2}):exact(+absE.toFixed(6),fmtNum(+absE.toFixed(6))),hint:askRel?'Relative error = absolute error ÷ true value.':'Absolute error = true value − stored value.',
   steps:[['Absolute error',fmtNum(v)+' − '+fmtNum(stored)+' = '+fmtNum(+absE.toFixed(6))],...(askRel?[['Relative error',fmtNum(+absE.toFixed(6))+' ÷ '+fmtNum(v)+' = '+sci(rel*100,3)+'%']]:[])]};
 }},
 mcType('range','Range and precision',[
  ['A floating point format keeps 16 bits in total. What happens if more bits are given to the mantissa?','Precision increases but range decreases',['Range increases but precision decreases','Both increase','Neither changes'],''],
  ['What happens if more bits are given to the exponent?','Range increases but precision decreases',['Precision increases but range decreases','Both increase','The number becomes negative'],''],
  ['Why are floating point numbers normalised?','To give the maximum precision for the number of bits, and one unique representation',['To make them positive','To increase the range of the exponent','To make them easier to read'],''],
  ['Which is an advantage of fixed point over floating point?','It is faster to process and its absolute precision is the same everywhere',['It has a much bigger range','It can store any real number exactly','It needs no binary point'],''],
  ['What is underflow?','A number is too close to zero to be represented',['A number is too large to be represented','A carry out of the MSB','A negative exponent'],''],
  ['Why can 0.1 not be stored exactly in binary?','It cannot be made from a finite sum of ½, ¼, ⅛ …',['It is irrational','Binary cannot store fractions','It needs a negative exponent'],'']
 ]),
 defsType()
]});

/* ======================= 19. Character sets and error checking ======================= */
labChapter({id:'cs-coding',unit:'rep',year:1,num:19,title:'Character sets and error checking',blurb:'ASCII and Unicode, parity bits, majority voting, checksums and check digits',spec:'4.5.5–4.5.6',
defs:[['Character code','A unique number that represents a character in a character set.'],['ASCII','A character set that originally used 7 bits to represent 128 characters, mainly English letters, digits and symbols.'],['Unicode','A character set that uses up to 32 bits per character so it can represent characters from every writing system, plus symbols and emoji.'],['Parity bit','An extra bit added so that the number of 1s is even (even parity) or odd (odd parity), to detect errors.'],['Majority voting','Sending each bit an odd number of times and taking the most common value, to detect and correct errors.'],['Checksum','A value calculated from a block of data and sent with it, so the receiver can recalculate it to detect errors.'],['Check digit','An extra digit calculated from the other digits of a number, used to detect errors when it is entered or transmitted.']],
learn:[
 {t:'note',h:'Character sets',b:"<p>ASCII used 7 bits (128 characters); extended ASCII uses 8. Codes are in order: 'A' = 65, 'B' = 66 …, 'a' = 97, '0' = 48. Note that the character '7' (code 55) is not the number 7. <b>Unicode</b> uses up to 32 bits, so it covers every language; its first 128 codes match ASCII.</p>"},
 {t:'note',h:'Error checking',b:'<p><b>Parity</b>: add a bit so the count of 1s is even (or odd). It detects any single-bit error, but not two errors, and cannot say which bit is wrong. <b>Majority voting</b>: send each bit 3 times and take the majority; it can correct errors but triples the data. <b>Checksums</b> are calculated from a block of data. <b>Check digits</b> catch typing errors, for example in ISBNs and barcodes.</p>'},
 {t:'worked',h:'Worked example: ISBN-13 check digit',q:'Find the check digit for 978-0-306-40615-?',steps:[['Weights 1, 3, 1, 3 …','9 + 21 + 8 + 0 + 3 + 0 + 6 + 12 + 0 + 18 + 1 + 15 = 93'],['Remainder','93 MOD 10 = 3'],['Check digit','10 − 3 = 7']]}
],
types:[
 bankType('media',{id:'concepts'}),
 {id:'ascii',name:'Character codes',marks:1,quick:true,gen(r){
  const up=r.chance(.5),k=r.int(0,25),c=String.fromCharCode((up?65:97)+k),base=up?65:97,toCode=r.chance(.6);
  if(toCode)return {q:"Given that the ASCII code for '"+(up?'A':'a')+"' is "+base+", what is the code for '"+c+"'?",a:int(base+k),hint:'Codes for letters are consecutive.',steps:[['Count on',c+' is '+k+' after '+(up?'A':'a')],['Code',String(base+k)]]};
  return {q:"Given that the ASCII code for '"+(up?'A':'a')+"' is "+base+', which character has code '+(base+k)+'?',a:txt(c,{fuzzy:false,ph:'One character'}),hint:'Count on from '+(up?'A':'a')+'.',steps:[['Count on',(base+k)+' − '+base+' = '+k],['Character',c]]};
 }},
 {id:'storage',name:'Storing text',marks:1,quick:true,gen(r){
  const w=r.pick(['Hello','Computer','Data','Binary','AQA exam','Big O']),b=r.pick([7,8,16,32]);
  return {q:"How many bits are needed to store the string '"+w+"' using a "+b+'-bit character set? (Count every character, including spaces.)',a:int(w.length*b),hint:'Characters × bits per character.',steps:[['Characters',String(w.length)],['Bits',w.length+' × '+b+' = '+w.length*b]]};
 }},
 {id:'parity',name:'Parity bits',marks:1,quick:true,gen(r){
  const d=bin(r.int(0,127),7),ones=[...d].filter(c=>c==='1').length,even=r.chance(.5),p=even?ones%2:1-ones%2;
  return {q:'Seven data bits <b>'+d+'</b> are sent with '+(even?'even':'odd')+' parity. What should the parity bit be?',a:int(p),hint:'Count the 1s. Choose the parity bit to make the total '+(even?'even':'odd')+'.',steps:[['Count the 1s',String(ones)],['Parity bit',p+' (total of 1s = '+(ones+p)+', which is '+(even?'even':'odd')+')']]};
 }},
 {id:'detect',name:'Detecting errors with parity',marks:1,quick:true,gen(r){
  const even=r.chance(.5),make=bad=>{const d=bin(r.int(0,127),7),ones=[...d].filter(c=>c==='1').length,p=even?ones%2:1-ones%2;let s=d+p;if(bad){const i=r.int(0,7);s=s.slice(0,i)+(s[i]==='1'?'0':'1')+s.slice(i+1);}return s;};
  const badOne=make(true),goods=[];let tries=0;while(goods.length<3&&tries++<50){const g=make(false);if(!goods.includes(g))goods.push(g);}
  return {q:'Bytes are sent using '+(even?'even':'odd')+' parity (the last bit is the parity bit). Which byte has definitely been received with an error?',a:mc(nib(badOne),goods.map(nib).filter(g=>g!==nib(badOne))),hint:'Count the 1s in each byte: which count is '+(even?'odd':'even')+'?',steps:[['Count the 1s',nib(badOne)+' has '+[...badOne].filter(c=>c==='1').length+' 1s'],['Answer','That is '+(even?'odd':'even')+', so this byte has an error']]};
 }},
 {id:'majority',name:'Majority voting',marks:2,gen(r){
  const d=bin(r.int(0,15),4),groups=[...d].map(c=>{let g=c.repeat(3);if(r.chance(.45)){const i=r.int(0,2);g=g.slice(0,i)+(c==='1'?'0':'1')+g.slice(i+1);}return g;});
  return {q:'Each bit is sent three times and majority voting is used. What 4-bit data was intended?'+code(groups.join(' ')),a:txt(d,{ph:'e.g. 1010'}),hint:'For each group of three, take whichever bit appears at least twice.',steps:[['Majorities',groups.map((g,i)=>g+' → '+d[i]).join(', ')],['Data',d]]};
 }},
 {id:'checkdigit',name:'Check digits',marks:2,gen(r){
  const digits=[9,7,8,...Array.from({length:9},()=>r.int(0,9))],sum=digits.reduce((a,d,i)=>a+d*(i%2?3:1),0),c=(10-sum%10)%10;
  return {q:'ISBN-13 check digit: multiply the first 12 digits alternately by 1 and 3, add the results, find the remainder when divided by 10, and subtract it from 10 (a result of 10 gives 0). Find the check digit for <b>'+digits.join('')+'</b>.',a:int(c),hint:'The first digit is multiplied by 1, the second by 3, and so on.',steps:[['Weighted sum',digits.map((d,i)=>d*(i%2?3:1)).join(' + ')+' = '+sum],['Remainder',sum+' MOD 10 = '+sum%10],['Check digit','(10 − '+sum%10+') MOD 10 = '+c]]};
 }},
 mcType('unicode','ASCII or Unicode?',[
  ['Why was Unicode introduced?','ASCII could not represent characters from all the world’s languages',['ASCII was too slow','Unicode uses fewer bits','ASCII could not store digits'],''],
  ['Which is a disadvantage of Unicode compared with ASCII?','Characters can take more bits, so text files can be larger',['It cannot store English letters','It is not compatible with ASCII at all','It can only store 128 characters'],''],
  ['Which statement about parity checking is true?','It can detect a single-bit error but not say which bit is wrong',['It can correct any error','It detects every possible error','It needs each bit to be sent three times'],''],
  ['Which error-checking method can also correct errors?','Majority voting',['A single parity bit','A check digit','A checksum on its own'],''],
  ['Why is 2 bits flipped in one byte a problem for parity checking?','The number of 1s stays even (or odd), so the error is not detected',['The parity bit is lost','It always looks like a single error','It doubles the byte'],'']
 ]),
 defsType()
]});

/* ======================= 20. Images and sound ======================= */
labChapter({id:'cs-media',unit:'rep',year:1,num:20,title:'Images and sound',blurb:'Bitmaps, colour depth and file sizes, vector graphics, sampling sound and MIDI',spec:'4.5.6',
defs:[['Pixel','The smallest addressable element of a bitmap image.'],['Resolution','The number of pixels in an image, given as width × height, or the number of pixels per inch.'],['Colour depth','The number of bits used to represent the colour of each pixel.'],['Metadata','Data about data, such as the width, height and colour depth stored with an image.'],['Vector graphic','An image stored as a list of objects with properties, such as shape, position, size and colour.'],['Sampling rate','The number of samples of a sound wave taken per second.'],['Sample resolution','The number of bits used to store each sample.'],['Nyquist’s theorem','The sampling rate must be at least twice the highest frequency in the sound to reproduce it accurately.'],['MIDI','A way of storing music as event messages (such as note on, note off, pitch and volume) rather than as samples.']],
learn:[
 {t:'note',h:'Bitmap images',b:'<p>A bitmap is a grid of pixels. Each pixel’s colour is stored in <b>colour depth</b> bits, giving 2<sup>depth</sup> colours. File size grows with resolution and colour depth; <b>metadata</b> (width, height, colour depth) is stored too, so the file can be displayed.</p>'},
 {t:'formula',name:'Image size',ref:'image'},{t:'formula',name:'Colours',ref:'colours'},
 {t:'worked',h:'Worked example: image size',q:'An image is 800 × 600 pixels with a colour depth of 24 bits. Find the size in bytes.',steps:[['Bits','800 × 600 × 24 = 11 520 000 bits'],['Bytes','÷ 8 = 1 440 000 bytes (1.44 MB)']]},
 {t:'note',h:'Vector graphics',b:'<p>Vector graphics store objects (a circle with centre, radius, fill colour…) so they scale without losing quality and are often smaller for simple drawings. Photographs suit bitmaps.</p>'},
 {t:'note',h:'Sound',b:'<p>An analogue sound wave is converted by an <b>ADC</b>: its amplitude is measured (sampled) at regular intervals and each sample is stored in <b>sample resolution</b> bits. A higher sampling rate and resolution give better quality but bigger files. A <b>DAC</b> converts back for playback.</p>'},
 {t:'formula',name:'Sound file size',ref:'sound'},{t:'formula',name:'Nyquist',ref:'nyquist'},
 {t:'note',h:'MIDI',b:'<p>MIDI stores instructions (note, duration, volume, instrument) rather than samples: files are tiny and easy to edit, but it cannot store real recorded sounds such as speech.</p>'}
],
types:[
 {id:'imgsize',name:'Bitmap file size',marks:2,quick:true,booklet:['image'],gen(r){
  const w=r.pick([64,100,128,200,256,320,400,640,800,1024]),h=r.pick([48,64,100,128,200,240,480,600,768]),d=r.pick([1,2,4,8,16,24]),bits=w*h*d,unit=r.pick(['bytes','KiB']);
  const v=unit==='bytes'?bits/8:bits/8/1024;
  return {q:'An image is '+w+' × '+h+' pixels with a colour depth of '+d+' bit'+(d>1?'s':'')+'. Ignoring metadata, what is its file size in '+unit+'?',a:Number.isInteger(v)?int(v):ans(v,unit,{sf:3}),hint:'width × height × colour depth gives bits. Then ÷ 8 for bytes'+(unit==='KiB'?', ÷ 1024 for KiB.':'.'),
   steps:[['Bits',w+' × '+h+' × '+d+' = '+bits],['Bytes','÷ 8 = '+bits/8],...(unit==='KiB'?[['KiB','÷ 1024 = '+sci(v,4)]]:[])]};
 }},
 {id:'depth',name:'Colour depth',marks:1,quick:true,booklet:['colours'],gen(r){
  if(r.chance(.5)){const d=r.int(1,24);return {q:'How many different colours can be shown with a colour depth of '+d+' bits?',a:int(2**d),hint:'2 to the power of the colour depth.',steps:[['Colours',T`$2^{${d}} = ${2**d}$`]]};}
  const c=r.int(3,300),d=Math.ceil(Math.log2(c));return {q:'An image uses '+c+' different colours. What is the minimum colour depth needed?',a:int(d),hint:'Find the smallest n with 2ⁿ ≥ '+c+'.',steps:[['Check',T`$2^{${d-1}} = ${2**(d-1)} < ${c} \leq 2^{${d}} = ${2**d}$`],['Colour depth',d+' bits']]};
 }},
 {id:'sndsize',name:'Sound file size',marks:2,booklet:['sound'],gen(r){
  const rate=r.pick([8000,11025,22050,44100,48000]),res=r.pick([8,16,24]),sec=r.pick([5,10,30,60,90,120,180]),ch=r.pick([1,1,2]),bits=rate*res*sec*ch,MB=bits/8/1e6;
  return {q:'A '+(ch===2?'stereo (2-channel) ':'')+'sound is sampled at '+rate+' Hz with a sample resolution of '+res+' bits for '+sec+' seconds. What is the file size in MB (1 MB = 10⁶ bytes), ignoring metadata?',a:ans(MB,'MB',{sf:3}),hint:'sample rate × resolution × seconds'+(ch===2?' × 2 channels':'')+' gives bits.',
   steps:[['Bits',rate+' × '+res+' × '+sec+(ch===2?' × 2':'')+' = '+bits],['Bytes','÷ 8 = '+bits/8],['MB','÷ 10⁶ = '+sci(MB,4)]]};
 }},
 {id:'nyquist',name:'Nyquist’s theorem',marks:1,quick:true,booklet:['nyquist'],gen(r){
  const f=r.pick([4,8,10,12,15,18,20,22]);
  return {q:'The highest frequency in a sound is '+f+' kHz. According to Nyquist’s theorem, what is the minimum sampling rate in kHz?',a:int(2*f,{unit:'kHz'}),hint:'At least twice the highest frequency.',steps:[['Rate','2 × '+f+' = '+2*f+' kHz']]};
 }},
 mcType('choose','Bitmap, vector or MIDI?',[
  ['Which is an advantage of vector graphics over bitmaps?','They can be scaled without losing quality',['They suit photographs best','They are always larger files','They store every pixel'],''],
  ['Which type of image is best for a photograph?','Bitmap',['Vector','MIDI','Text'],'Photographs have complex colour changes that objects cannot describe efficiently.'],
  ['Which is an advantage of MIDI over sampled sound?','Files are much smaller and easy to edit',['It can store speech','It sounds identical on every device','It needs a high sampling rate'],''],
  ['What happens to sound quality and file size if the sampling rate is increased?','Quality improves and the file gets bigger',['Quality improves and the file gets smaller','Quality drops and the file gets bigger','Nothing changes'],''],
  ['What is stored in an image’s metadata?','Information such as width, height and colour depth',['The pixel colours only','The name of the program used to open it, only','Nothing: metadata is for sound files'],''],
  ['Which device converts an analogue sound wave into digital samples?','An analogue-to-digital converter (ADC)',['A digital-to-analogue converter (DAC)','A speaker','A MIDI keyboard'],'']
 ]),
 defsType()
]});

/* ======================= 21. Compression and encryption ======================= */
const shiftWord=(w,k)=>w.replace(/[A-Z]/g,c=>String.fromCharCode((c.charCodeAt(0)-65+k+26)%26+65));
const WORDS=['HELLO','BINARY','STACK','QUEUE','PIXEL','CIPHER','LOGIC','PACKET','ROUTER','SECRET','ATTACK','MATRIX','PYTHON','SYNTAX'];
function rle(s){let out='';for(let i=0;i<s.length;){let j=i;while(j<s.length&&s[j]===s[i])j++;out+=s[i]+(j-i);i=j;}return out;}
labChapter({id:'cs-compression',unit:'rep',year:1,num:21,title:'Compression and encryption',blurb:'Lossy and lossless compression, run-length and dictionary encoding, Caesar and Vernam ciphers',spec:'4.5.6–4.5.7',
defs:[['Lossy compression','Compression that permanently removes some data, so the original cannot be rebuilt exactly.'],['Lossless compression','Compression that reduces file size without losing any data, so the original can be rebuilt exactly.'],['Run-length encoding (RLE)','Lossless compression that replaces a run of identical values with one copy and a count.'],['Dictionary-based compression','Lossless compression that replaces repeated patterns with references to entries in a dictionary.'],['Encryption','Turning plaintext into ciphertext using a key, so it cannot be understood without the key.'],['Caesar cipher','A substitution cipher that shifts each letter a fixed number of places along the alphabet.'],['Vernam cipher','A cipher that combines the plaintext with a truly random one-time key of the same length (using XOR); it is perfectly secure.'],['Computational security','Security that relies on the cipher taking an impractically long time to break, rather than being impossible to break.']],
learn:[
 {t:'note',h:'Compression',b:'<p><b>Lossy</b> compression throws data away (JPEG, MP3): much smaller files, but they cannot be restored exactly. <b>Lossless</b> keeps everything (ZIP, PNG): essential for text and program files.</p><p><b>Run-length encoding</b> stores each run as value + count: <code class="ic">WWWWBBW</code> → <code class="ic">W4B2W1</code>. It works well when there are long runs (simple images) and badly otherwise. <b>Dictionary</b> methods replace repeated words or patterns with short references.</p>'},
 {t:'note',h:'Caesar cipher',b:'<p>Each letter moves k places along the alphabet, wrapping round from Z to A. There are only 25 useful keys, so it is easy to break by <b>brute force</b> or <b>frequency analysis</b>.</p>'},
 {t:'worked',h:'Worked example: Caesar shift 3',q:'Encrypt CAB with a shift of 3.',steps:[['C → F','C + 3'],['A → D','A + 3'],['B → E','B + 3'],['Ciphertext','FDE']]},
 {t:'note',h:'Vernam cipher',b:'<p>Each bit of the plaintext is XORed with the matching bit of a key that is truly random, at least as long as the message, and used only once (a one-time pad). XORing the ciphertext with the same key gives back the plaintext. It is the only cipher proven to be <b>perfectly secure</b>: the ciphertext gives no information about the message. Other ciphers are only <b>computationally secure</b>.</p>'},
 {t:'html',b:table(['A','B','A XOR B'],[['0','0','0'],['0','1','1'],['1','0','1'],['1','1','0']],{num:true})}
],
types:[
 bankType('crypto'),
 {id:'caesar',name:'Caesar cipher',marks:2,quick:true,gen(r){
  const w=r.pick(WORDS),k=r.int(1,25),enc=r.chance(.5),c=shiftWord(w,k);
  return enc?{q:'Encrypt <b>'+w+'</b> using a Caesar cipher with a shift of '+k+' (to the right).',a:txt(c,{fuzzy:false,ph:'Ciphertext'}),hint:'Move each letter '+k+' places on, wrapping from Z to A.',steps:[['Shift each letter',[...w].map((ch,i)=>ch+'→'+c[i]).join(', ')],['Ciphertext',c]]}
   :{q:'The ciphertext <b>'+c+'</b> was made with a Caesar cipher using a shift of '+k+' to the right. Decrypt it.',a:txt(w,{fuzzy:false,ph:'Plaintext'}),hint:'Move each letter '+k+' places back.',steps:[['Shift back',[...c].map((ch,i)=>ch+'→'+w[i]).join(', ')],['Plaintext',w]]};
 }},
 {id:'vernam',name:'Vernam cipher (XOR)',marks:2,quick:true,gen(r){
  const p=bin(r.int(0,255)),k=bin(r.int(0,255)),c=bin(parseInt(p,2)^parseInt(k,2)),dec=r.chance(.4);
  return dec?{q:'A Vernam cipher produced the ciphertext <b>'+nib(c)+'</b> using the key <b>'+nib(k)+'</b>. What was the plaintext?',a:bits8(p),hint:'XOR the ciphertext with the same key.',steps:[['XOR',nib(c)+' XOR '+nib(k)],['Plaintext',nib(p)]]}
   :{q:'Encrypt the plaintext <b>'+nib(p)+'</b> with the key <b>'+nib(k)+'</b> using a Vernam cipher (XOR).',a:bits8(c),hint:'XOR gives 1 when the bits are different.',steps:[['XOR each pair',nib(p)+' XOR '+nib(k)],['Ciphertext',nib(c)]]};
 }},
 {id:'rle',name:'Run-length encoding',marks:2,quick:true,gen(r){
  const letters=r.shuffle(['W','B','R','G']).slice(0,2);let s='',last='';
  while(s.length<10){let ch;do{ch=r.pick(letters);}while(ch===last);s+=ch.repeat(r.int(1,6));last=ch;}
  const e=rle(s);
  return r.chance(.5)?{q:'Encode <b>'+s+'</b> using run-length encoding, writing each run as the letter then its count (for example WWWB → W3B1).',a:txt(e,{fuzzy:false,ph:'e.g. W3B1'}),hint:'Count each run of the same letter.',steps:[['Runs',e.match(/[A-Z]\d+/g).join(', ')],['Encoded',e]]}
   :{q:'Decode the run-length encoded data <b>'+e+'</b> (each letter is followed by its count).',a:txt(s,{fuzzy:false,ph:'e.g. WWWB'}),hint:'Write each letter the number of times shown.',steps:[['Runs',e.match(/[A-Z]\d+/g).map(x=>x[0].repeat(+x.slice(1))).join(' ')],['Decoded',s]]};
 }},
 {id:'rlesave',name:'Is RLE worth it?',marks:2,gen(r){
  const runs=r.int(3,8),lens=Array.from({length:runs},()=>r.int(1,12)),total=lens.reduce((a,b)=>a+b,0);
  return {q:'One row of a black-and-white image has '+total+' pixels in '+runs+' runs. Uncompressed, each pixel takes 1 byte. In run-length encoding each run takes 2 bytes (one for the colour, one for the count). How many bytes are <b>saved</b> by using RLE? (A negative answer means RLE makes it bigger.)',a:int(total-2*runs),hint:'Uncompressed: '+total+' bytes. RLE: 2 bytes per run.',steps:[['Uncompressed',total+' bytes'],['RLE',runs+' × 2 = '+2*runs+' bytes'],['Saved',total+' − '+2*runs+' = '+(total-2*runs)]]};
 }},
 mcType('lossy','Lossy or lossless? Secure or not?',[
  ['Which kind of compression must be used for a program file?','Lossless',['Lossy','Either','Neither'],'Losing any bits would break the program.'],
  ['Why is lossy compression acceptable for music streaming?','Removed data is mostly sound humans can barely hear, and files become much smaller',['It keeps every bit','It makes files larger','It is required by law'],''],
  ['Why is the Caesar cipher easy to break?','There are only 25 possible keys, and letter frequencies are kept',['The key is too long','It uses XOR','It is perfectly secure'],''],
  ['Which condition is NOT needed for the Vernam cipher to be perfectly secure?','The key must be shorter than the message',['The key must be truly random','The key must be used only once','The key must be kept secret'],'The key must be at least as long as the message.'],
  ['Why is RLE poor for photographs?','Photographs rarely have long runs of identical pixels',['Photographs are always black and white','RLE is lossy','RLE only works on text'],''],
  ['What does “computationally secure” mean?','It could be broken in theory, but not in a practical amount of time',['It can never be broken','It uses a computer to encrypt','It has no key'],'']
 ]),
 defsType()
]});
})();
