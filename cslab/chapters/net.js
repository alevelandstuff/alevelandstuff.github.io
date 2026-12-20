/* CS Lab · Communication, networking and consequences (AQA 4.8, 4.9). */
(function(){
'use strict';
const {T,mcType,defsType,bankType,table,bin}=CSX,{code,int,txt,mc,ans,sci}=LK;

/* ======================= 26. Communication ======================= */
labChapter({id:'cs-communication',unit:'net',year:1,num:26,title:'Communication methods',blurb:'Serial and parallel, synchronous and asynchronous transmission, baud rate, bit rate, bandwidth, latency and protocols',spec:'4.9.1',
defs:[['Serial transmission','Sending data one bit at a time down a single wire or channel.'],['Parallel transmission','Sending several bits at the same time, each on its own wire.'],['Synchronous transmission','Data transfer where sender and receiver share a clock signal, so data arrives at regular intervals.'],['Asynchronous transmission','Data transfer without a shared clock: each character is sent with a start bit and a stop bit.'],['Baud rate','The number of signal changes per second.'],['Bit rate','The number of bits transmitted per second.'],['Bandwidth','The range of frequencies a channel can carry; the bit rate is directly proportional to it.'],['Latency','The time delay between an action and its effect, such as between sending and receiving data.'],['Protocol','A set of rules for how data is transmitted between devices.']],
learn:[
 {t:'note',h:'Serial and parallel',b:'<p><b>Serial</b> sends one bit at a time on one wire. <b>Parallel</b> uses several wires at once, so it is faster over short distances, but over longer distances bits can arrive at slightly different times (<b>skew</b>) and wires interfere with each other (<b>crosstalk</b>). So serial is used for long links and most modern connections (USB, SATA).</p>'},
 {t:'note',h:'Synchronous and asynchronous',b:'<p><b>Synchronous</b>: a shared clock keeps sender and receiver in step (e.g. inside a computer). <b>Asynchronous</b>: each character is wrapped in a <b>start bit</b> (to wake the receiver and sync its clock) and a <b>stop bit</b> (to give the receiver time before the next character).</p>'},
 {t:'note',h:'Rates',b:'<p>If each signal change can represent more than one bit, the bit rate is higher than the baud rate. A channel with 4 signal levels carries log₂ 4 = 2 bits per signal.</p>'},
 {t:'formula',name:'Bit rate',ref:'bitrate'},{t:'formula',name:'Bits per signal',ref:'levels'},{t:'formula',name:'Transmission time',ref:'time'},
 {t:'worked',h:'Worked example',q:'A link runs at 1200 baud with 8 voltage levels. How long does a 9000-byte file take?',steps:[['Bits per signal','log₂ 8 = 3'],['Bit rate','1200 × 3 = 3600 bit/s'],['File size','9000 × 8 = 72 000 bits'],['Time','72 000 ÷ 3600 = 20 s']]}
],
types:[
 bankType('communications'),
 {id:'bitrate',name:'Baud rate and bit rate',marks:2,quick:true,booklet:['bitrate','levels'],gen(r){
  const baud=r.pick([300,600,1200,2400,4800,9600]),lv=r.pick([2,4,8,16,32]),b=Math.log2(lv),k=r.int(0,2);
  if(k===0)return {q:'A connection runs at '+baud+' baud and each signal can be one of '+lv+' levels. What is the bit rate in bits per second?',a:int(baud*b),hint:'Bits per signal = log₂(levels).',steps:[['Bits per signal','log₂ '+lv+' = '+b],['Bit rate',baud+' × '+b+' = '+baud*b+' bit/s']]};
  if(k===1)return {q:'How many bits can each signal carry if there are '+lv+' different signal levels?',a:int(b),hint:'Find n with 2ⁿ = '+lv+'.',steps:[['Bits',T`$2^{${b}} = ${lv}$, so ${b} bits`]]};
  return {q:'A connection has a bit rate of '+baud*b+' bit/s and a baud rate of '+baud+'. How many signal levels does it use?',a:int(lv),hint:'Bits per signal = bit rate ÷ baud rate. Levels = 2^(bits per signal).',steps:[['Bits per signal',baud*b+' ÷ '+baud+' = '+b],['Levels',T`$2^{${b}} = ${lv}$`]]};
 }},
 {id:'time',name:'Transmission time',marks:2,booklet:['time'],gen(r){
  const kb=r.pick([50,100,250,500,800,1200]),rate=r.pick([1,2,4,8,10,20])*1e6,bits=kb*1000*8,t=bits/rate;
  return {q:'A '+kb+' kB file (1 kB = 1000 bytes) is sent over a link with a bit rate of '+rate/1e6+' Mbit/s. Ignoring overheads, how long does it take in seconds?',a:ans(t,'s',{sf:3}),hint:'Convert the file to bits, then divide by the bit rate.',steps:[['Bits',kb+' × 1000 × 8 = '+bits],['Time',bits+' ÷ '+rate+' = '+sci(t,3)+' s']]};
 }},
 {id:'async',name:'Asynchronous framing',marks:2,gen(r){
  const d=r.pick([7,8]),p=r.int(0,1),n=r.pick([10,20,50,100,200]),per=d+p+2,k=r.chance(.5);
  const desc=d+' data bits'+(p?', 1 parity bit':'')+', 1 start bit and 1 stop bit';
  if(k)return {q:'Characters are sent asynchronously with '+desc+'. How many bits are transmitted to send '+n+' characters?',a:int(n*per),hint:'Bits per character, including start and stop bits, × characters.',steps:[['Per character',per+' bits'],['Total',n+' × '+per+' = '+n*per]]};
  return {q:'Characters are sent asynchronously with '+desc+'. What percentage of the transmitted bits are data bits?',a:ans(100*d/per,'%',{sf:3}),hint:'Data bits ÷ total bits per character.',steps:[['Per character',per+' bits, of which '+d+' are data'],['Percentage',d+' ÷ '+per+' × 100 = '+sci(100*d/per,3)+'%']]};
 }},
 mcType('serial','Serial or parallel? Sync or async?',[
  ['Why is serial transmission used for long-distance links?','It avoids skew and crosstalk between wires',['It always sends more bits at once','It needs more wires','It is synchronous'],''],
  ['What is skew?','Bits sent at the same time on parallel wires arriving at slightly different times',['Interference between wires','A delay before transmission starts','A change in baud rate'],''],
  ['What is the purpose of the start bit in asynchronous transmission?','To tell the receiver a character is arriving and synchronise its clock',['To check for errors','To mark the end of the file','To give the receiver time to process'],''],
  ['What is the purpose of the stop bit in asynchronous transmission?','To give the receiver time to process the character before the next one',['To detect errors','To start the clock','To mark the most significant bit'],''],
  ['How does increasing bandwidth affect the bit rate?','The bit rate increases: they are directly proportional',['The bit rate decreases','No effect','It increases latency'],''],
  ['Why are protocols needed?','So devices agree on rules for transmission and can communicate',['To increase bandwidth','To encrypt all data','To replace hardware'],'']
 ]),
 defsType()
]});

/* ======================= 27. Networks and the internet ======================= */
const PORTS=[['HTTP',80],['HTTPS',443],['FTP',21],['SSH',22],['SMTP',25],['POP3',110],['IMAP',143]];
const ipStr=a=>a.join('.');
labChapter({id:'cs-internet',unit:'net',year:2,num:27,title:'Networks and the internet',blurb:'Topologies, client-server and peer-to-peer, packet switching, TCP/IP, IP addressing, subnetting, DNS and web services',spec:'4.9.2–4.9.4',
defs:[['Packet switching','Splitting data into packets that are sent independently across a network, possibly by different routes, and reassembled at the destination.'],['Router','A device that forwards packets between networks towards their destination.'],['Gateway','A device that connects networks that use different protocols.'],['Domain Name System (DNS)','A hierarchical system of servers that translates domain names into IP addresses.'],['IP address','A unique address that identifies a device on a network.'],['Subnet mask','A value used to split an IP address into its network identifier and host identifier.'],['Port','A number that identifies which application or service on a host a packet is for.'],['Socket','The combination of an IP address and a port number.'],['Client-server network','A network in which clients request services from central servers.'],['Peer-to-peer network','A network in which each computer has equal status and can act as both client and server.']],
learn:[
 {t:'note',h:'Network types',b:'<p>Physical <b>star</b> topology: each device has its own link to a central switch (a fault in one cable affects one device). Physical <b>bus</b>: one shared cable. <b>Client-server</b> centralises files, security and backups; <b>peer-to-peer</b> is cheap and has no single point of failure but is harder to manage.</p>'},
 {t:'note',h:'Packet switching',b:'<p>Data is split into packets with a header (source and destination IP addresses, sequence number, time to live) and a payload. Routers forward each packet independently; they are reassembled in order at the destination. Gateways join networks using different protocols.</p>'},
 {t:'note',h:'The TCP/IP stack',b:table(['Layer','Job','Examples'],[['Application','provides services to applications','HTTP, HTTPS, FTP, SMTP, POP3, IMAP, SSH, DNS'],['Transport','splits data into segments, adds port numbers, reliability (TCP)','TCP, UDP'],['Network (Internet)','adds IP addresses and routes packets','IP'],['Link','sends frames over the physical network using MAC addresses','Ethernet, Wi-Fi']])+table(['Protocol','Well-known port'],PORTS.map(p=>[p[0],p[1]]))},
 {t:'note',h:'IP addressing and subnets',b:'<p>IPv4 addresses are 32 bits, written as four denary octets (192.168.1.20). There are only about 4.3 billion, so <b>IPv6</b> (128 bits) was introduced. A <b>subnet mask</b> such as 255.255.255.0 (written /24) marks the network part: <b>IP AND mask</b> gives the network identifier. Two devices are on the same subnet if their network identifiers match. <b>Private</b> addresses (such as 192.168.x.x and 10.x.x.x) are not routable on the internet; <b>NAT</b> lets them share one public address. <b>DHCP</b> hands out addresses automatically.</p>'},
 {t:'formula',name:'Hosts on a subnet',ref:'hosts'},
 {t:'worked',h:'Worked example: network identifier',q:'Find the network identifier of 172.16.45.200 with mask 255.255.240.0.',steps:[['Octets with 255','copy them: 172.16'],['Third octet','45 AND 240 = 0010 1101 AND 1111 0000 = 0010 0000 = 32'],['Fourth octet','200 AND 0 = 0'],['Network identifier','172.16.32.0']]},
 {t:'note',h:'Web services',b:'<p>A URL such as <code class="ic">https://www.example.com/page</code> has a protocol, a fully qualified domain name, and a path. The browser asks DNS for the IP address, then sends HTTP requests. <b>REST</b> APIs let clients use CRUD operations through HTTP methods (POST, GET, PUT, DELETE); data is often returned as <b>JSON</b> (more compact and easier to read than XML). <b>WebSockets</b> give a full-duplex connection. <b>Thin clients</b> rely on the server for processing; <b>thick clients</b> do it themselves.</p>'}
],
types:[
 bankType('internet'),
 {id:'netid',name:'Network identifiers',marks:2,gen(r){
  const prefix=r.pick([24,16,20,26,28]),ip=[r.pick([10,172,192]),r.int(0,255),r.int(0,255),r.int(1,254)];
  const maskNum=prefix===0?0:(0xFFFFFFFF<<(32-prefix))>>>0,mask=[24,16,8,0].map(s=>(maskNum>>>s)&255),net=ip.map((o,i)=>o&mask[i]);
  const odd=mask.findIndex(m=>m!==255&&m!==0);
  return {q:'A device has IP address <b>'+ipStr(ip)+'</b> and subnet mask <b>'+ipStr(mask)+'</b> (/'+prefix+'). What is the network identifier? Type it with dots, e.g. 10.4.0.0.',a:txt(ipStr(net),{keepSpaces:true,fuzzy:false,ph:'e.g. 10.4.0.0'}),hint:'AND each octet of the address with the matching octet of the mask.',
   steps:[['Method','Octets of the mask that are 255 are copied; octets that are 0 become 0'],...(odd>=0?[['Octet '+(odd+1),ip[odd]+' AND '+mask[odd]+' = '+bin(ip[odd])+' AND '+bin(mask[odd])+' = '+bin(net[odd])+' = '+net[odd]]]:[]),['Network identifier',ipStr(net)]]};
 }},
 {id:'samenet',name:'Same subnet?',marks:2,gen(r){
  const prefix=r.pick([24,16,26]),a=[192,168,r.int(0,255),r.int(1,254)];
  const same=r.chance(.5),b=a.slice();
  if(prefix===24){if(same)b[3]=r.int(1,254);else b[2]=(a[2]+r.int(1,9))%256;}
  else if(prefix===16){if(same){b[2]=r.int(0,255);b[3]=r.int(1,254);}else{b[1]=(a[1]+1)%256;}}
  else{const blk=a[3]&192;if(same)b[3]=blk+r.int(1,62);else b[3]=((blk+64+r.int(1,62))%256)||1;}
  const mask=prefix===24?'255.255.255.0':prefix===16?'255.255.0.0':'255.255.255.192',m=mask.split('.').map(Number),na=a.map((o,i)=>o&m[i]),nb=b.map((o,i)=>o&m[i]),ok=ipStr(na)===ipStr(nb);
  return {q:'Two devices have IP addresses <b>'+ipStr(a)+'</b> and <b>'+ipStr(b)+'</b>, both with subnet mask '+mask+'. Are they on the same subnet?',a:mc(ok?'Yes':'No',[ok?'No':'Yes']),hint:'Work out each network identifier (IP AND mask) and compare.',steps:[['Network identifiers',ipStr(na)+' and '+ipStr(nb)],['Answer',ok?'Yes: they match':'No: they differ']]};
 }},
 {id:'hosts',name:'Hosts on a subnet',marks:1,quick:true,booklet:['hosts'],gen(r){
  const p=r.int(20,30);
  return {q:'How many usable host addresses are there on a /'+p+' subnet?',a:int(2**(32-p)-2),hint:'There are 32 − '+p+' host bits. Two addresses are reserved: the network address and the broadcast address.',steps:[['Host bits','32 − '+p+' = '+(32-p)],['Usable hosts',T`$2^{${32-p}} - 2 = ${2**(32-p)-2}$`]]};
 }},
 {id:'ports',name:'Protocols and ports',marks:1,quick:true,gen(r){
  const [p,n]=r.pick(PORTS);
  if(r.chance(.5))return {q:'What is the well-known port number for '+p+'?',a:int(n),hint:'Learn the table in the lesson.',steps:[['Port',p+' uses port '+n]]};
  const jobs={HTTP:'Requesting web pages',HTTPS:'Requesting web pages securely (encrypted)',FTP:'Transferring files between computers',SSH:'Logging in to a remote computer securely',SMTP:'Sending email to a mail server',POP3:'Downloading email from a server (usually deleting it from the server)',IMAP:'Accessing email that stays stored on the server'};
  return {q:'Which protocol is used for: <b>'+jobs[p]+'</b>?',a:mc(p,r.shuffle(PORTS.map(x=>x[0]).filter(x=>x!==p)).slice(0,3)),hint:'Think about what each acronym stands for.',steps:[['Answer',p+' (port '+n+')']]};
 }},
 mcType('layers','TCP/IP and addressing',[
  ['At which TCP/IP layer are port numbers added?','Transport',['Application','Network','Link'],''],
  ['At which TCP/IP layer are IP addresses added and packets routed?','Network (Internet)',['Transport','Application','Link'],''],
  ['At which TCP/IP layer are MAC addresses used?','Link',['Network','Transport','Application'],''],
  ['Why was IPv6 introduced?','IPv4 does not have enough addresses for every device',['IPv4 is too slow','IPv6 is easier to remember','IPv4 cannot be used with Wi-Fi'],''],
  ['What does DNS do?','Translates domain names into IP addresses',['Assigns IP addresses automatically','Encrypts web traffic','Routes packets between networks'],''],
  ['What does DHCP do?','Automatically assigns IP addresses to devices joining a network',['Translates domain names','Splits data into packets','Blocks unauthorised traffic'],''],
  ['What does NAT allow?','Many devices with private IP addresses to share one public IP address',['Devices to use domain names','Packets to be encrypted','Faster Wi-Fi'],''],
  ['Which is a private IP address that cannot be routed on the internet?','192.168.0.10',['8.8.8.8','151.101.1.69','93.184.216.34'],''],
  ['Which REST method is used to read a resource?','GET',['POST','PUT','DELETE'],'POST creates, PUT updates, DELETE deletes.'],
  ['Why is JSON often preferred to XML for web services?','It is more compact and easier for people to read and for code to parse',['It can store images','It is encrypted','It needs no structure'],'']
 ]),
 defsType()
]});

/* ======================= 28. Network security and wireless ======================= */
labChapter({id:'cs-security',unit:'net',year:2,num:28,title:'Network security and wireless networking',blurb:'Firewalls, proxies, encryption, digital signatures and certificates, malware, and wireless networks',spec:'4.9.2–4.9.3',
defs:[['Firewall','Hardware or software that monitors traffic between networks and blocks it according to a set of rules.'],['Packet filtering','A firewall method that allows or blocks packets based on their source and destination IP addresses, ports and protocol.'],['Stateful inspection','A firewall method that tracks active connections and checks that each packet belongs to an expected conversation.'],['Proxy server','A server that makes requests on behalf of clients, hiding their addresses and able to filter and cache content.'],['Digital signature','An encrypted hash of a message, made with the sender’s private key, which proves who sent it and that it was not changed.'],['Digital certificate','An electronic document from a certificate authority that links a public key to its owner.'],['Virus','Malware that attaches itself to another program and spreads when that program is run.'],['Worm','Malware that replicates itself and spreads across networks without needing a host program.'],['Trojan','Malware that pretends to be legitimate software to trick the user into installing it.'],['CSMA/CA','Carrier sense multiple access with collision avoidance: a device listens and waits until the channel is clear before transmitting.']],
learn:[
 {t:'note',h:'Protecting a network',b:'<p><b>Firewalls</b> use packet filtering (by IP address, port and protocol), stateful inspection (checking packets belong to established connections), and proxy servers (which stand between clients and the internet, hiding client addresses and filtering content).</p>'},
 {t:'note',h:'Encryption and signatures',b:'<p><b>Symmetric</b> encryption uses one shared key: fast, but the key must be shared securely. <b>Asymmetric</b> uses a key pair: anyone can encrypt with your <b>public key</b>, only your <b>private key</b> decrypts. To sign a message: hash it, then encrypt the hash with <b>your private key</b>; the receiver decrypts it with your public key and compares hashes. A <b>digital certificate</b>, issued by a certificate authority, proves that a public key really belongs to its owner.</p>'},
 {t:'note',h:'Malware',b:'<p><b>Viruses</b> attach to programs; <b>worms</b> spread on their own through networks; <b>Trojans</b> pretend to be useful. Defences: antivirus software, firewalls, patching vulnerabilities, careful coding (validating input), and educating users.</p>'},
 {t:'note',h:'Wireless networks',b:'<p>Devices connect through a <b>wireless access point</b>. The network name is the <b>SSID</b>. Wi-Fi uses <b>CSMA/CA</b>: listen, and transmit only when the channel is idle; optionally <b>RTS/CTS</b> (request to send / clear to send) avoids the hidden node problem. Security: <b>WPA2/WPA3</b> encryption, disabling SSID broadcast, and a <b>MAC address allow list</b>.</p>'}
],
types:[
 bankType('security'),
 mcType('keys','Which key?',[
  ['Alice wants to send Bob a message that only Bob can read. Which key does she encrypt it with?','Bob’s public key',['Bob’s private key','Alice’s private key','Alice’s public key'],'Only Bob’s private key can decrypt it.'],
  ['Alice signs a message. Which key does she use to encrypt the hash?','Alice’s private key',['Alice’s public key','Bob’s public key','Bob’s private key'],'Anyone can check it with Alice’s public key, but only Alice could have made it.'],
  ['Bob checks Alice’s digital signature. Which key does he use?','Alice’s public key',['Alice’s private key','Bob’s private key','Bob’s public key'],''],
  ['What does a digital certificate prove?','That a public key belongs to a particular person or organisation',['That a message is encrypted','That a website has no malware','That a password is strong'],''],
  ['Which is a problem with symmetric encryption?','The shared key must be sent to the receiver securely',['It is very slow','It needs two keys','It cannot encrypt text'],''],
  ['Why is a hash used in a digital signature?','So the receiver can check that the message has not been changed',['To make the message shorter for sending','To encrypt the message','To hide the sender'],'']
 ]),
 mcType('malware','Malware and defences',[
  ['Malware spreads across a network on its own, without attaching to a program. What is it?','A worm',['A virus','A Trojan','Spyware only'],''],
  ['A free game secretly installs software that steals passwords. What is this?','A Trojan',['A worm','A firewall','A virus only'],''],
  ['Malicious code is attached to a program and runs when that program runs. What is this?','A virus',['A worm','A proxy','A Trojan'],''],
  ['Which helps stop malware exploiting software vulnerabilities?','Installing updates and patches promptly',['Turning off the firewall','Using shorter passwords','Disabling antivirus'],''],
  ['Which firewall method checks that incoming packets belong to a connection the user started?','Stateful inspection',['Packet filtering on ports only','A proxy cache','CSMA/CA'],''],
  ['Why might a school use a proxy server?','To filter websites and hide pupils’ IP addresses from external sites',['To speed up the processor','To replace the firewall entirely','To assign IP addresses'],'']
 ]),
 mcType('wireless','Wireless networking',[
  ['What does CSMA/CA do?','Devices listen and wait until the channel is clear before transmitting',['Encrypts the data','Assigns IP addresses','Names the network'],''],
  ['What is an SSID?','The name of a wireless network',['A type of encryption','A MAC address','A router port'],''],
  ['What problem does RTS/CTS help with?','Two devices that cannot hear each other transmitting at the same time (hidden node)',['Weak passwords','Running out of IP addresses','Slow DNS lookups'],''],
  ['Which is a way to secure a wireless network?','Use WPA2 or WPA3 encryption',['Broadcast the SSID loudly','Use no password','Turn off the firewall'],''],
  ['What is a MAC address allow list?','A list of device MAC addresses permitted to join the network',['A list of blocked websites','A list of SSIDs','A list of IP addresses for DHCP'],''],
  ['What device lets wireless devices connect to a wired network?','A wireless access point',['A modem only','A hub','A proxy server'],'']
 ]),
 defsType()
]});

/* ======================= 29. Consequences of uses of computing ======================= */
labChapter({id:'cs-consequences',unit:'net',year:1,num:29,title:'Consequences of uses of computing',blurb:'Moral, ethical, legal and cultural issues, UK legislation, and the responsibilities of developers',spec:'4.8',
defs:[['Stakeholder','A person or group affected by, or with an interest in, a computer system.'],['Digital divide','The gap between people who have access to computers and the internet and the skills to use them, and those who do not.'],['Personal data','Information that relates to an identifiable living person.'],['Data Protection Act 2018','UK law (with the UK GDPR) that controls how personal data is collected, stored and processed.'],['Computer Misuse Act 1990','UK law that makes unauthorised access to computers, and unauthorised modification of data, criminal offences.'],['Copyright, Designs and Patents Act 1988','UK law that protects creative work, including software, from being copied without permission.'],['Regulation of Investigatory Powers Act 2000','UK law that sets out when public bodies may carry out surveillance and intercept communications.']],
learn:[
 {t:'note',h:'Why computing raises issues',b:'<p>Computers make it possible to collect, combine and analyse huge amounts of personal data cheaply, monitor behaviour, and distribute content instantly worldwide. Software developers have great power: their choices (what data to collect, how algorithms decide) affect millions of people, so they have a responsibility to act ethically.</p>'},
 {t:'note',h:'Kinds of issue',b:table(['Issue','Examples'],[['Moral and ethical','surveillance, algorithmic bias, automation replacing jobs, autonomous weapons'],['Legal','hacking, piracy, data breaches; laws struggle to keep up and differ between countries'],['Cultural','changes in how people communicate, work and shop; the digital divide'],['Privacy','tracking, data sharing, facial recognition']])},
 {t:'note',h:'UK legislation',b:table(['Act','Covers'],[['Data Protection Act 2018 / UK GDPR','personal data must be processed lawfully, fairly, for stated purposes, kept accurate, secure and no longer than needed; people have rights to see and correct their data'],['Computer Misuse Act 1990','unauthorised access; access with intent to commit further crime; unauthorised modification (e.g. spreading malware)'],['Copyright, Designs and Patents Act 1988','copying, distributing or adapting software, music, films and text without permission'],['Regulation of Investigatory Powers Act 2000','lawful interception of communications and surveillance by public bodies']])},
 {t:'exam',b:'Extended questions on this topic reward balance: give benefits and drawbacks, consider different stakeholders, and reach a justified conclusion.'}
],
types:[
 bankType('ethics'),
 mcType('law','Which law?',[
  ['A student guesses a teacher’s password and logs into the school system to look at exam papers. Which law has been broken?','Computer Misuse Act 1990',['Data Protection Act 2018','Copyright, Designs and Patents Act 1988','Regulation of Investigatory Powers Act 2000'],'Unauthorised access to computer material.'],
  ['A company sells its customers’ email addresses to advertisers without permission. Which law has been broken?','Data Protection Act 2018',['Computer Misuse Act 1990','Copyright, Designs and Patents Act 1988','Regulation of Investigatory Powers Act 2000'],''],
  ['Someone shares a copy of a paid-for game online for anyone to download. Which law has been broken?','Copyright, Designs and Patents Act 1988',['Computer Misuse Act 1990','Data Protection Act 2018','Regulation of Investigatory Powers Act 2000'],''],
  ['Which law sets out when the police may intercept someone’s communications?','Regulation of Investigatory Powers Act 2000',['Data Protection Act 2018','Computer Misuse Act 1990','Copyright, Designs and Patents Act 1988'],''],
  ['Someone writes and spreads ransomware that encrypts victims’ files. Which law covers this?','Computer Misuse Act 1990',['Copyright, Designs and Patents Act 1988','Data Protection Act 2018','Regulation of Investigatory Powers Act 2000'],'Unauthorised modification of computer material.'],
  ['A shop keeps customer records for years after they are needed and never checks they are accurate. Which law is it breaking?','Data Protection Act 2018',['Computer Misuse Act 1990','Copyright, Designs and Patents Act 1988','Regulation of Investigatory Powers Act 2000'],'']
 ]),
 mcType('issues','Ethical, legal and cultural issues',[
  ['An AI recruitment tool trained on past hiring data favours male applicants. What is this an example of?','Algorithmic bias',['The digital divide','Copyright infringement','Unauthorised access'],''],
  ['Older people in rural areas without broadband cannot use online banking. What issue is this?','The digital divide',['Algorithmic bias','Data minimisation','Computational security'],''],
  ['Why is it hard to enforce computer laws?','The internet crosses borders, and laws differ between countries and lag behind technology',['Computers cannot be used as evidence','There are no computer laws','All data is encrypted'],''],
  ['Which is a responsibility of software developers?','Considering how their software could affect people, including privacy and fairness',['Collecting as much personal data as possible','Ignoring legislation if users agree','Hiding how their software works from regulators'],''],
  ['What does “data minimisation” mean?','Only collecting the personal data that is actually needed',['Compressing data files','Deleting all data after a day','Encrypting data'],'']
 ]),
 defsType()
]});
})();
