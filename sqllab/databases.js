/*
 * SQL Lab — the practice databases.
 * Each table: name, fields [[name, type], …], key (primary key fields), links {field: [table, field]} (foreign keys), rows.
 * Tables are listed parents first, so foreign keys always have something to point at.
 * Submit also tests on shuffled copies of this data (see engine.js), so a query must work for any data.
 */
(function(){
'use strict';

const cinema={id:'cinema',title:'Cinema',about:'Films, the screens at one cinema, and every showing.',tables:[
 {name:'Film',fields:[['FilmID','INT'],['Title','VARCHAR(40)'],['Genre','VARCHAR(20)'],['AgeRating','INT'],['Minutes','INT'],['ReleaseDate','DATE']],key:['FilmID'],rows:[
  [1,'Paper Moons','Drama',12,118,'2026-01-09'],
  [2,'Night Signal','Thriller',15,104,'2026-02-13'],
  [3,'Robot Picnic','Comedy',0,89,'2026-03-27'],
  [4,'The Last Lighthouse','Drama',15,131,'2025-11-21'],
  [5,'Falling Upwards','Sci-fi',12,142,'2025-12-19'],
  [6,'Two Left Feet','Comedy',12,97,'2026-02-06'],
  [7,'Cold Harbour','Thriller',18,120,'2025-10-31'],
  [8,'Starling','Sci-fi',0,110,'2026-04-03'],
  [9,'Custard','Comedy',15,92,'2025-12-05'],
  [10,'Black Ice','Thriller',12,126,'2026-01-30']]},
 {name:'Screen',fields:[['ScreenID','INT'],['ScreenName','VARCHAR(20)'],['Seats','INT']],key:['ScreenID'],rows:[
  [1,'Main',240],[2,'Studio',80],[3,'Balcony',120],[4,'Snug',36]]},
 {name:'Showing',fields:[['ShowingID','INT'],['FilmID','INT'],['ScreenID','INT'],['ShowDate','DATE'],['StartTime','TIME'],['TicketPrice','REAL']],key:['ShowingID'],links:{FilmID:['Film','FilmID'],ScreenID:['Screen','ScreenID']},rows:[
  [101,1,1,'2026-04-10','18:00',9.5],
  [102,2,2,'2026-04-10','20:15',8],
  [103,3,1,'2026-04-11','10:30',6.5],
  [104,3,3,'2026-04-11','13:00',6.5],
  [105,5,1,'2026-04-11','19:30',11],
  [106,8,2,'2026-04-12','15:45',8],
  [107,2,4,'2026-04-12','21:00',12.5],
  [108,6,3,'2026-04-13','17:20',7],
  [109,1,2,'2026-04-13','20:00',8],
  [110,10,1,'2026-04-14','19:00',9.5],
  [111,5,4,'2026-04-14','18:45',12.5],
  [112,9,3,'2026-04-15','20:30',7]]}
]};

const school={id:'school',title:'School clubs',about:'Students, lunchtime clubs, and who belongs to which club.',tables:[
 {name:'Student',fields:[['StudentID','INT'],['Forename','VARCHAR(20)'],['Surname','VARCHAR(20)'],['YearGroup','INT'],['Form','VARCHAR(4)']],key:['StudentID'],rows:[
  [1,'Asha','Patel',12,'12A'],
  [2,'Ben','Okoro',13,'13B'],
  [3,'Chloe','Walsh',12,'12B'],
  [4,'Dev','Sharma',11,'11C'],
  [5,'Ella','Novak',13,'13A'],
  [6,'Finn','Murphy',11,'11A'],
  [7,'Grace','Adeyemi',12,'12A'],
  [8,'Hari','Thapa',13,'13B'],
  [9,'Isla','Fraser',11,'11C'],
  [10,'Jack','Bennett',12,'12B']]},
 {name:'Club',fields:[['ClubID','INT'],['ClubName','VARCHAR(20)'],['Room','VARCHAR(5)'],['MeetingDay','VARCHAR(10)'],['Leader','VARCHAR(30)']],key:['ClubID'],rows:[
  [1,'Chess','B12','Monday','Mr Hale'],
  [2,'Robotics','T3','Wednesday','Ms Iqbal'],
  [3,'Drama','Hall','Thursday','Mrs Doyle'],
  [4,'Coding','T3','Tuesday','Ms Iqbal'],
  [5,'Debating','B12','Friday','Mr Hale'],
  [6,'Astronomy','S5','Wednesday','Dr Reyes']]},
 {name:'Membership',fields:[['StudentID','INT'],['ClubID','INT'],['JoinDate','DATE'],['FeePaid','BOOLEAN']],key:['StudentID','ClubID'],links:{StudentID:['Student','StudentID'],ClubID:['Club','ClubID']},rows:[
  [1,1,'2025-09-08',true],
  [1,4,'2025-09-16',true],
  [2,2,'2025-09-10',false],
  [3,1,'2025-10-06',false],
  [3,3,'2025-09-11',true],
  [4,2,'2025-11-05',true],
  [5,6,'2025-09-17',true],
  [5,2,'2026-01-14',false],
  [7,4,'2025-09-09',true],
  [7,5,'2025-10-03',false],
  [8,1,'2026-01-12',true],
  [9,6,'2025-11-12',false],
  [10,4,'2025-12-02',true],
  [10,3,'2026-01-22',true]]}
]};

const vet={id:'vet',title:'Vet surgery',about:'Pet owners, their pets, and appointments.',tables:[
 {name:'Owner',fields:[['OwnerID','INT'],['OwnerName','VARCHAR(30)'],['Town','VARCHAR(20)'],['Phone','VARCHAR(11)']],key:['OwnerID'],rows:[
  [1,'Priya Nair','Leeds','07700900112'],
  [2,'Tom Reilly','York','07700900245'],
  [3,'Sana Malik','Leeds','07700900378'],
  [4,'Owen Price','Selby','07700900401'],
  [5,'Lucy Grant','York','07700900533'],
  [6,'Femi Ojo','Leeds','07700900666'],
  [7,'Kate Lowe','Selby','07700900720']]},
 {name:'Pet',fields:[['PetID','INT'],['PetName','VARCHAR(20)'],['Species','VARCHAR(20)'],['DateOfBirth','DATE'],['OwnerID','INT']],key:['PetID'],links:{OwnerID:['Owner','OwnerID']},rows:[
  [1,'Biscuit','Dog','2019-05-14',1],
  [2,'Mittens','Cat','2021-08-02',2],
  [3,'Rex','Dog','2016-11-23',3],
  [4,'Nibbles','Rabbit','2023-03-09',1],
  [5,'Shadow','Cat','2018-01-30',4],
  [6,'Pepper','Dog','2022-06-17',5],
  [7,'Clover','Rabbit','2024-02-25',6],
  [8,'Ginger','Cat','2020-10-11',3],
  [9,'Duke','Dog','2023-09-05',4],
  [10,'Socks','Cat','2022-12-19',6]]},
 {name:'Appointment',fields:[['AppointmentID','INT'],['PetID','INT'],['AppDate','DATE'],['Reason','VARCHAR(20)'],['Cost','REAL']],key:['AppointmentID'],links:{PetID:['Pet','PetID']},rows:[
  [1,1,'2026-01-12','Check-up',35],
  [2,3,'2026-01-19','Surgery',420],
  [3,2,'2026-02-03','Vaccination',52.5],
  [4,8,'2026-02-10','Check-up',35.5],
  [5,1,'2026-02-24','Vaccination',50],
  [6,5,'2026-03-02','Dental',180],
  [7,7,'2026-03-05','Vaccination',45],
  [8,6,'2026-03-16','Check-up',38],
  [9,3,'2026-03-23','Check-up',36],
  [10,10,'2026-04-07','Surgery',310],
  [11,4,'2026-04-13','Dental',95],
  [12,8,'2026-04-20','Vaccination',55]]}
]};

const hire={id:'hire',title:'Car hire',about:'Customers, cars, and which customer hired which car.',tables:[
 {name:'Customer',fields:[['CustomerID','INT'],['CustomerName','VARCHAR(30)'],['Town','VARCHAR(20)'],['LicenceYear','INT']],key:['CustomerID'],rows:[
  [1,'Amir Khan','Derby',2012],
  [2,'Beth Lyons','Stoke',2020],
  [3,'Carlos Vega','Derby',2023],
  [4,'Dina Farouk','Buxton',2017],
  [5,'Evan Shaw','Stoke',2024],
  [6,'Freya Holm','Derby',2019]]},
 {name:'Car',fields:[['Registration','VARCHAR(7)'],['Make','VARCHAR(20)'],['Model','VARCHAR(20)'],['Seats','INT'],['DailyRate','REAL']],key:['Registration'],rows:[
  ['KT21ABC','Ford','Fiesta',5,32],
  ['LM23XYZ','Kia','Sorento',7,68],
  ['NP70DEF','Ford','Galaxy',7,60],
  ['OV22GHJ','Fiat','500',4,30],
  ['PR24KLM','Kia','Picanto',5,28.5],
  ['SW19NOP','Ford','Focus',5,40]]},
 {name:'Hire',fields:[['Registration','VARCHAR(7)'],['StartDate','DATE'],['CustomerID','INT'],['Days','INT']],key:['Registration','StartDate'],links:{Registration:['Car','Registration'],CustomerID:['Customer','CustomerID']},rows:[
  ['KT21ABC','2026-05-01',1,3],
  ['KT21ABC','2026-05-08',4,2],
  ['LM23XYZ','2026-05-02',2,7],
  ['LM23XYZ','2026-05-15',1,4],
  ['NP70DEF','2026-05-04',6,5],
  ['OV22GHJ','2026-05-05',3,1],
  ['OV22GHJ','2026-05-11',5,6],
  ['SW19NOP','2026-05-06',2,2],
  ['SW19NOP','2026-05-20',6,10],
  ['KT21ABC','2026-05-22',3,7]]}
]};

const empty={id:'empty',title:'Empty database',about:'No tables yet. Make your own with CREATE TABLE.',tables:[]};

const DATABASES={cinema,school,vet,hire,empty};
if(typeof module!=='undefined'&&module.exports)module.exports=DATABASES;else window.SQL_DATABASES=DATABASES;
})();
