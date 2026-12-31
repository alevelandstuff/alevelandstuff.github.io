/*
 * SQL Lab — lessons: everything AQA A-level Computer Science (7517, section 4.10.4) asks for in SQL, and nothing more.
 * Left out on purpose: GROUP BY, HAVING, COUNT/SUM/AVG, LIKE, nested queries, outer joins, ALTER and DROP.
 *
 * Each lesson: notes (learn), task, hints and a model solution, which Submit marks against (see engine.js).
 *  db: which practice database it uses · ordered: row order matters · requires: [{pattern, message}] extra rules
 * Learn blocks: {p}, {list}, {steps}, {tip}, {warn}, {code}, {compare:[[code, meaning]]}, {types}, {reference:[keys]},
 *  {example:{title, question, code, notes:[one per line], show}}. Example results are worked out live from the database.
 * Check content with: node tools/sqllab-check/check.js
 */
(function(){
'use strict';

const UNITS=[
 {id:1,level:'Beginner',title:'Getting data out',summary:'SELECT, FROM, WHERE and ORDER BY on one table.'},
 {id:2,level:'Intermediate',title:'Using several tables',summary:'Primary and foreign keys, and the two ways to join tables.'},
 {id:3,level:'Beginner',title:'Changing data',summary:'INSERT INTO, UPDATE and DELETE.'},
 {id:4,level:'Intermediate',title:'Making tables',summary:'CREATE TABLE with data types, primary keys and foreign keys.'}
];

const LESSONS=[
/* ---------- Unit 1 ---------- */
{id:'select',unit:1,title:'Your first query',introduces:['SELECT','FROM'],db:'cinema',
 learn:[
  {p:'A <b>relational database</b> stores data in <b>tables</b>. Each row is a <b>record</b> (one film) and each column is a <b>field</b> (one fact about it, such as its title). <b>SQL</b> is the language you use to work with the tables.'},
  {p:'Exam questions describe a table in one line, with the <b>primary key</b> underlined. The primary key is the field that identifies each record, so no two records share a value.'},
  {relation:'Film'},
  {p:'To get data out, write a <b>query</b>. <code>SELECT</code> lists the fields you want, separated by commas. <code>FROM</code> says which table they’re in.'},
  {example:{title:'Worked example',question:'List the title and running time of every film.',code:'SELECT Title, Minutes\nFROM Film',notes:['The fields to show, in order.','The table they come from.']}},
  {tip:'<code>SELECT *</code> gets every field. Only use it if the question asks for all the details. Otherwise, list exactly the fields you’re asked for.'}
 ],
 task:'List the <b>title</b> and <b>genre</b> of every film.',
 hints:['The two fields are <code>Title</code> and <code>Genre</code>. Put a comma between them.','Start with <code>SELECT Title, Genre</code>, then add the FROM line.'],
 solution:'SELECT Title, Genre\nFROM Film'},

{id:'where',unit:1,title:'Choosing records with WHERE',introduces:['WHERE','=','<>','>='],db:'cinema',
 learn:[
  {p:'<code>WHERE</code> goes after FROM and gives a condition. Only records that meet it are returned.'},
  {compare:[['=','equal to'],['<>','not equal to'],['>   <','greater than, less than'],['>=   <=','greater than or equal to, less than or equal to']]},
  {example:{title:'Worked example',question:'List the title and age rating of films with an age rating above 12.',code:'SELECT Title, AgeRating\nFROM Film\nWHERE AgeRating > 12',notes:['The fields to show.','The table.','Keep records where this is true. A film rated exactly 12 is left out.']}},
  {tip:'Look for words like “at least” and “or more” (<code>&gt;=</code>) and “more than” (<code>&gt;</code>). They decide whether the boundary value is included.'}
 ],
 task:'List the <b>title</b> and <b>running time in minutes</b> of every film that is <b>2 hours or longer</b>.',
 hints:['<code>Minutes</code> is in minutes, so 2 hours is 120.','“2 hours or longer” includes exactly 120, so use <code>&gt;=</code>.'],
 solution:'SELECT Title, Minutes\nFROM Film\nWHERE Minutes >= 120'},

{id:'text-dates',unit:1,title:'Text and dates',introduces:["'text'","'YYYY-MM-DD'"],db:'cinema',
 learn:[
  {p:'Numbers are written as they are. <b>Text and dates go in quotes.</b> Field names never do.'},
  {compare:[["WHERE AgeRating = 12",'a number: no quotes'],["WHERE Genre = 'Drama'",'text: quotes'],["WHERE ReleaseDate = '2026-01-30'",'a date: quotes']]},
  {example:{title:'Worked example',question:'List the title and genre of every thriller.',code:"SELECT Title, Genre\nFROM Film\nWHERE Genre = 'Thriller'",notes:['','','Text has to match exactly, including capital letters.']}},
  {p:'You can compare dates with <code>&lt;</code> and <code>&gt;</code>. Earlier dates count as smaller, so “before” is <code>&lt;</code> and “after” is <code>&gt;</code>.'},
  {tip:'This database writes dates as year-month-day. In the exam, AQA mark schemes have accepted other date formats too, with quotes or <code>#</code> around them.'}
 ],
 task:'List the <b>title</b> and <b>release date</b> of every film released <b>on or after 30 January 2026</b>.',
 hints:['Write the date as <code>\'2026-01-30\'</code>, with quotes.','“On or after” includes the day itself, so use <code>&gt;=</code>.'],
 solution:"SELECT Title, ReleaseDate\nFROM Film\nWHERE ReleaseDate >= '2026-01-30'"},

{id:'and-or',unit:1,title:'Combining conditions',introduces:['AND','OR','brackets'],db:'cinema',
 learn:[
  {p:'<code>AND</code> needs both conditions to be true. <code>OR</code> needs at least one.'},
  {warn:'Each side must be a full comparison. <code>Genre = \'Drama\' OR \'Comedy\'</code> is wrong. Write <code>Genre = \'Drama\' OR Genre = \'Comedy\'</code>.'},
  {p:'SQL works out AND before OR. When you mix them, <b>put brackets around the OR part</b>.'},
  {example:{title:'Worked example',question:'List the title, genre and running time of dramas and thrillers that are shorter than 2 hours.',code:"SELECT Title, Genre, Minutes\nFROM Film\nWHERE (Genre = 'Drama' OR Genre = 'Thriller')\n  AND Minutes < 120",notes:['','','Either genre will do…','…but every film must also be under 2 hours. Without the brackets, dramas of any length would be included.']}},
  {p:'For a range, use AND with two comparisons: <code>Minutes &gt;= 90 AND Minutes &lt;= 100</code>. You can also write <code>Minutes BETWEEN 90 AND 100</code>, which includes both ends.'}
 ],
 task:'A family wants a <b>comedy</b> or a <b>sci-fi</b> film with an age rating of <b>12 or lower</b>. List the <b>title</b>, <b>genre</b> and <b>age rating</b> of the films they could watch.',
 hints:['The genres are stored as <code>\'Comedy\'</code> and <code>\'Sci-fi\'</code>.','Put the two genre conditions in brackets with OR, then add <code>AND AgeRating &lt;= 12</code>.'],
 solution:"SELECT Title, Genre, AgeRating\nFROM Film\nWHERE (Genre = 'Comedy' OR Genre = 'Sci-fi')\n  AND AgeRating <= 12"},

{id:'order-by',unit:1,title:'Sorting with ORDER BY',introduces:['ORDER BY','ASC','DESC'],db:'cinema',ordered:true,
 learn:[
  {p:'<code>ORDER BY</code> sorts the results. It’s always the last line. Add <code>ASC</code> for ascending (smallest first, A to Z, earliest first) or <code>DESC</code> for descending. If you leave it out, you get ascending.'},
  {example:{title:'Worked example',question:'List the title and release date of every film released in 2026, newest first.',code:"SELECT Title, ReleaseDate\nFROM Film\nWHERE ReleaseDate >= '2026-01-01'\nORDER BY ReleaseDate DESC",notes:['','','','Newest first means the largest date first, so descending.']}},
  {p:'That’s the full shape of a query, always in this order:'},
  {code:'SELECT fields\nFROM table\nWHERE condition\nORDER BY field'}
 ],
 task:'List the <b>title</b> and <b>running time in minutes</b> of every film with an age rating of <b>less than 15</b>, with the <b>longest film first</b>.',
 hints:['You need all four lines: SELECT, FROM, WHERE, ORDER BY.','Longest first means <code>ORDER BY Minutes DESC</code>. You can use <code>AgeRating</code> in WHERE without selecting it.'],
 solution:'SELECT Title, Minutes\nFROM Film\nWHERE AgeRating < 15\nORDER BY Minutes DESC'},

/* ---------- Unit 2 ---------- */
{id:'two-tables',unit:2,title:'Linking two tables',introduces:['foreign key','Table.Field'],db:'vet',
 learn:[
  {p:'The vet stores each owner once, in <code>Owner</code>. Each pet stores only its owner’s <code>OwnerID</code>.'},
  {relation:'Owner'},{relation:'Pet'},
  {p:'In <code>Pet</code>, <code>OwnerID</code> is a <b>foreign key</b>: a field that is the primary key of another table. It’s what links the two tables.'},
  {p:'To use both tables in one query, list them both in FROM, then <b>link them in WHERE</b> by matching the foreign key to the primary key.'},
  {example:{title:'Worked example',question:'For each of Rex’s appointments, list the pet’s name, the date and the reason.',code:"SELECT PetName, AppDate, Reason\nFROM Pet, Appointment\nWHERE Pet.PetID = Appointment.PetID\n  AND PetName = 'Rex'",notes:['Fields can come from either table.','Both tables, with a comma between.','The link: match each appointment to its pet.','Any other conditions go after AND.']}},
  {p:'<code>PetID</code> is in both tables, so you write <code>Pet.PetID</code> to say which one you mean. If a field is only in one table, the table name is optional.'},
  {warn:'If you forget the link, SQL pairs every pet with every appointment: 10 × 12 = 120 records, nearly all wrong.'}
 ],
 task:'For every <b>dog</b>, list the <b>dog’s name</b> and its <b>owner’s name</b>.',
 hints:['The names are <code>PetName</code> (in Pet) and <code>OwnerName</code> (in Owner), so you need both tables.','The link is <code>Pet.OwnerID = Owner.OwnerID</code>. Then add <code>AND Species = \'Dog\'</code>.'],
 solution:"SELECT PetName, OwnerName\nFROM Pet, Owner\nWHERE Pet.OwnerID = Owner.OwnerID\n  AND Species = 'Dog'"},

{id:'inner-join',unit:2,title:'INNER JOIN',introduces:['INNER JOIN','ON'],db:'vet',
 learn:[
  {p:'<code>INNER JOIN</code> is another way to link tables. The link goes after <code>ON</code>, which leaves WHERE for the other conditions.'},
  {example:{title:'Worked example',question:'List the names of owners from York and their pets’ names.',code:"SELECT OwnerName, PetName\nFROM Owner\nINNER JOIN Pet ON Owner.OwnerID = Pet.OwnerID\nWHERE Town = 'York'",notes:['','The first table.','The second table, and how they link.','Other conditions, as usual.']}},
  {p:'Here’s the same query written both ways. They give the same results, and both are fine in the exam. Learn one well, and be able to read the other.'},
  {code:"SELECT OwnerName, PetName               SELECT OwnerName, PetName\nFROM Owner, Pet                         FROM Owner\nWHERE Owner.OwnerID = Pet.OwnerID       INNER JOIN Pet ON Owner.OwnerID = Pet.OwnerID\n  AND Town = 'York'                     WHERE Town = 'York'"},
  {tip:'INNER JOIN is two words. An AQA mark scheme has said that writing it as one word isn’t accepted.'}
 ],
 task:'Using <code>INNER JOIN</code>, list the <b>pet name</b>, <b>appointment date</b> and <b>cost</b> of every appointment that cost <b>more than £50</b>.',
 requires:[{pattern:/\bINNER\s+JOIN\b/i,message:'Use INNER JOIN … ON … for this one, to practise it.'}],
 hints:['PetName is in <code>Pet</code>. AppDate and Cost are in <code>Appointment</code>.','<code>FROM Pet</code>, then <code>INNER JOIN Appointment ON Pet.PetID = Appointment.PetID</code>, then your WHERE.'],
 solution:'SELECT PetName, AppDate, Cost\nFROM Pet\nINNER JOIN Appointment ON Pet.PetID = Appointment.PetID\nWHERE Cost > 50'},

{id:'three-tables',unit:2,title:'Joining three tables',introduces:['link table','composite key'],db:'school',
 learn:[
  {p:'A student can join many clubs, and a club has many students. That’s a <b>many-to-many</b> relationship, so it needs a <b>link table</b> in the middle: <code>Membership</code>.'},
  {relation:'Student'},{relation:'Membership'},{relation:'Club'},
  {p:'Neither field in Membership is unique alone, but each <i>pair</i> is. A primary key made of two or more fields is a <b>composite key</b>.'},
  {p:'Three tables need <b>two links</b>: one from the middle table to each side. In general, you need one fewer link than you have tables.'},
  {example:{title:'Worked example',question:'List the names of the clubs that Ella Novak belongs to.',code:"SELECT ClubName\nFROM Student, Membership, Club\nWHERE Student.StudentID = Membership.StudentID\n  AND Membership.ClubID = Club.ClubID\n  AND Forename = 'Ella'\n  AND Surname = 'Novak'",notes:['','All three tables, even though nothing from Membership is shown.','Link 1.','Link 2.','','']}},
  {p:'With INNER JOIN, add a second join underneath the first:'},
  {code:"SELECT ClubName\nFROM Student\nINNER JOIN Membership ON Student.StudentID = Membership.StudentID\nINNER JOIN Club ON Membership.ClubID = Club.ClubID\nWHERE Forename = 'Ella'\n  AND Surname = 'Novak'"}
 ],
 task:'List the <b>forename</b> and <b>surname</b> of every student in the <b>Robotics</b> club.',
 hints:['Student names and club names are never in the same table, so you need Membership to get from one to the other.','Write both links, then add <code>AND ClubName = \'Robotics\'</code>.'],
 solution:"SELECT Forename, Surname\nFROM Student, Membership, Club\nWHERE Student.StudentID = Membership.StudentID\n  AND Membership.ClubID = Club.ClubID\n  AND ClubName = 'Robotics'"},

{id:'exam-query',unit:2,title:'Planning an exam query',introduces:['exam method'],db:'cinema',ordered:true,
 learn:[
  {p:'Longer exam questions use everything so far. Take the question one line of SQL at a time:'},
  {steps:[['SELECT','Which fields does it ask me to <b>show</b>? List those and no others.'],['FROM','Which <b>tables</b> are those fields in? Which tables do my conditions need?'],['WHERE','<b>Link</b> every table, then add each <b>condition</b> in the question.'],['ORDER BY','Does it ask for an <b>order</b>? Which way round?']]},
  {example:{title:'Worked example',question:'List the title, date and ticket price of showings in the Studio screen, in date order.',code:"SELECT Title, ShowDate, TicketPrice\nFROM Film, Showing, Screen\nWHERE Film.FilmID = Showing.FilmID\n  AND Showing.ScreenID = Screen.ScreenID\n  AND ScreenName = 'Studio'\nORDER BY ShowDate ASC",notes:['Title is in Film. The other two are in Showing.','ScreenName is in Screen, so that’s needed as well.','Link 1.','Link 2.','The condition.','Date order means earliest first.']}},
  {tip:'AQA usually gives marks for each correct clause, so always write all the lines you can, even if you’re stuck on one.'}
 ],
 task:'List the <b>title</b>, <b>screen name</b> and <b>start time</b> of every showing on <b>11 April 2026</b>, with the <b>earliest first</b>.',
 hints:['Title is in Film, ScreenName is in Screen and StartTime is in Showing, so you need all three.','Two links, then <code>AND ShowDate = \'2026-04-11\'</code>, then sort by StartTime.'],
 solution:"SELECT Title, ScreenName, StartTime\nFROM Film, Showing, Screen\nWHERE Film.FilmID = Showing.FilmID\n  AND Showing.ScreenID = Screen.ScreenID\n  AND ShowDate = '2026-04-11'\nORDER BY StartTime ASC"},

/* ---------- Unit 3 ---------- */
{id:'insert',unit:3,title:'Adding records',introduces:['INSERT INTO','VALUES'],db:'school',
 learn:[
  {p:'<code>INSERT INTO</code> adds a new record. List the fields, then give their <code>VALUES</code> in the same order. Text and dates need quotes, as before.'},
  {example:{title:'Worked example',question:'Add a Photography club, with ID 7, that meets in room A2 on Mondays. The leader is Mr Finch.',code:"INSERT INTO Club (ClubID, ClubName, Room, MeetingDay, Leader)\nVALUES (7, 'Photography', 'A2', 'Monday', 'Mr Finch')",notes:['The table, then the fields in brackets.','One value for each field, in the same order.']}},
  {p:'If you give a value for <i>every</i> field, in the order the table lists them, you can leave the field names out:'},
  {code:"INSERT INTO Club\nVALUES (7, 'Photography', 'A2', 'Monday', 'Mr Finch')"},
  {tip:'The primary key must be new, and a foreign key must match a record that already exists in the other table. Otherwise the database refuses the insert.'}
 ],
 task:'A new student has joined. Add <b>Mia Costa</b>, in <b>year 12</b> and form <b>12A</b>, with student ID <b>11</b>.',
 hints:['The fields are StudentID, Forename, Surname, YearGroup and Form.','The year group is a number, so it has no quotes. The form is text, so <code>\'12A\'</code> does.'],
 solution:"INSERT INTO Student (StudentID, Forename, Surname, YearGroup, Form)\nVALUES (11, 'Mia', 'Costa', 12, '12A')"},

{id:'update',unit:3,title:'Changing records',introduces:['UPDATE','SET'],db:'cinema',
 learn:[
  {p:'<code>UPDATE</code> changes records that already exist. <code>SET</code> gives the new values and <code>WHERE</code> picks which records to change.'},
  {example:{title:'Worked example',question:'The film with ID 9 has been retitled “Custard: The Movie” and is now rated 12.',code:"UPDATE Film\nSET Title = 'Custard: The Movie', AgeRating = 12\nWHERE FilmID = 9",notes:['The table to change.','The new values. Use a comma between changes, not AND.','Which record. The primary key picks out exactly one.']}},
  {warn:'If you leave out WHERE, <b>every record in the table changes</b>.'},
  {p:'The new value can use the old one. <code>SET Seats = Seats + 10</code> adds 10 to whatever is there now.'}
 ],
 task:'Showings in the Main screen, which has screen ID <b>1</b>, are going up in price. Add <b>£0.50</b> to the ticket price of every showing in <b>screen 1</b>.',
 hints:['The table is Showing and the field is TicketPrice.','<code>SET TicketPrice = TicketPrice + 0.5</code>, then a WHERE for the screen.'],
 solution:'UPDATE Showing\nSET TicketPrice = TicketPrice + 0.5\nWHERE ScreenID = 1'},

{id:'delete',unit:3,title:'Deleting records',introduces:['DELETE FROM'],db:'vet',
 learn:[
  {p:'<code>DELETE FROM</code> removes whole records, so you don’t list any fields. <code>WHERE</code> picks which ones.'},
  {example:{title:'Worked example',question:'Pet 10’s surgery (appointment 10) has been cancelled. Remove it.',code:'DELETE FROM Appointment\nWHERE AppointmentID = 10',notes:['The table to delete from. There’s no * and no field list.','Which record.']}},
  {warn:'As with UPDATE, leaving out WHERE affects <b>every record in the table</b>.'},
  {p:'The database won’t let you delete an owner who still has pets, because each pet’s <code>OwnerID</code> would point at an owner that no longer exists. Delete the records that hold the foreign key first.'}
 ],
 task:'The surgery is clearing out old data. Delete every appointment <b>before 10 February 2026</b>.',
 hints:['“Before” doesn’t include the day itself.','<code>WHERE AppDate &lt; \'2026-02-10\'</code>'],
 solution:"DELETE FROM Appointment\nWHERE AppDate < '2026-02-10'"},

/* ---------- Unit 4 ---------- */
{id:'create',unit:4,title:'Creating a table',introduces:['CREATE TABLE','data types','PRIMARY KEY'],db:'vet',
 learn:[
  {p:'<code>CREATE TABLE</code> makes a new, empty table. Inside the brackets, give each field a name and a <b>data type</b>, with commas in between.'},
  {types:true},
  {example:{title:'Worked example',question:'Create the table Medicine(MedicineID, MedicineName, Price, ExpiryDate), where MedicineID is the primary key.',code:'CREATE TABLE Medicine (\n  MedicineID INT,\n  MedicineName VARCHAR(30),\n  Price REAL,\n  ExpiryDate DATE,\n  PRIMARY KEY (MedicineID)\n)',notes:['The new table’s name.','Whole number.','Text of up to 30 characters.','Has a decimal part.','','Which field is the primary key.','']}},
  {p:'For a single-field key you can write <code>MedicineID INT PRIMARY KEY</code> instead of the last line. You may also see <code>NOT NULL</code> after a type, which means the field can’t be left empty.'},
  {tip:'Phone numbers are text, not whole numbers. They start with 0, and a number type would lose it.'}
 ],
 task:'Create this table for the people who work at the surgery. <code>StaffID</code> is the primary key, and it’s a whole number. <code>HourlyPay</code> is in pounds, such as 14.75.<br><br><code>Staff(<u>StaffID</u>, StaffName, Phone, DateOfBirth, HourlyPay)</code>',
 hints:['You need two text fields, one date, one whole number and one decimal.','Follow the worked example: five field lines, then <code>PRIMARY KEY (StaffID)</code>. The last line has no comma after it.'],
 solution:'CREATE TABLE Staff (\n  StaffID INT,\n  StaffName VARCHAR(30),\n  Phone VARCHAR(11),\n  DateOfBirth DATE,\n  HourlyPay REAL,\n  PRIMARY KEY (StaffID)\n)'},

{id:'create-keys',unit:4,title:'Composite and foreign keys',introduces:['FOREIGN KEY','REFERENCES'],db:'hire',
 learn:[
  {p:'For a <b>composite key</b>, list all its fields inside one <code>PRIMARY KEY</code>. For a <b>foreign key</b>, name the field, then the table and field it <code>REFERENCES</code>.'},
  {example:{title:'Worked example',question:'Each customer can review each car once. Create Review(CustomerID, Registration, Stars, ReviewDate).',code:'CREATE TABLE Review (\n  CustomerID INT,\n  Registration VARCHAR(7),\n  Stars INT,\n  ReviewDate DATE,\n  PRIMARY KEY (CustomerID, Registration),\n  FOREIGN KEY (CustomerID) REFERENCES Customer(CustomerID),\n  FOREIGN KEY (Registration) REFERENCES Car(Registration)\n)',notes:['','Same type as in Customer.','Same type as in Car.','','','Both fields together, in one PRIMARY KEY.','Links to the Customer table.','Links to the Car table.','']}},
  {tip:'To choose a composite key, ask what can’t happen twice. “Each customer reviews each car once” means the pair (CustomerID, Registration) is unique.'}
 ],
 task:'A car can be serviced many times, but <b>never twice on the same day</b>. Create this table, with a suitable <b>composite primary key</b>, and make <code>Registration</code> a <b>foreign key</b> to <code>Car</code>. <code>Cost</code> is in pounds and pence.<br><br><code>Service(Registration, ServiceDate, Garage, Cost)</code>',
 hints:['Registration alone repeats, and so does ServiceDate. Together, they don’t.','<code>PRIMARY KEY (Registration, ServiceDate)</code>, then <code>FOREIGN KEY (Registration) REFERENCES Car(Registration)</code>.'],
 solution:'CREATE TABLE Service (\n  Registration VARCHAR(7),\n  ServiceDate DATE,\n  Garage VARCHAR(30),\n  Cost REAL,\n  PRIMARY KEY (Registration, ServiceDate),\n  FOREIGN KEY (Registration) REFERENCES Car(Registration)\n)'},

{id:'all-together',unit:4,title:'Putting it all together',introduces:['choosing the statement'],db:'school',
 learn:[
  {p:'In the exam, the first job is choosing the right kind of statement. Look at what the question asks you to do:'},
  {compare:[['SELECT … FROM …','“List”, “find”, “show”'],['INSERT INTO … VALUES …','“Add a new…”, “record that…”'],['UPDATE … SET …','“Change”, “increase”, “correct”'],['DELETE FROM …','“Remove”, “cancel”'],['CREATE TABLE …','“Create the table”, “complete the definition”']]},
  {p:'To run two statements one after the other, end the first with a <b>semicolon</b>.'},
  {example:{title:'Worked example',question:'The Chess club has moved to room B14. Then record that student 9 joined it on 2 March 2026 and has paid.',code:"UPDATE Club\nSET Room = 'B14'\nWHERE ClubName = 'Chess';\n\nINSERT INTO Membership (StudentID, ClubID, JoinDate, FeePaid)\nVALUES (9, 1, '2026-03-02', TRUE)",notes:['The club already exists, so change it.','','The semicolon ends this statement.','','This is new, so add it to the link table.','Chess is club 1. TRUE has no quotes.']}}
 ],
 task:'Clubs are starting to run trips. A club can run many trips, and each trip belongs to one club.<ul><li>Create the table <code>Trip(<u>TripID</u>, ClubID, Destination, TripDate)</code>, with its primary key and foreign key.</li><li>Then add trip <b>1</b>: the <b>Astronomy</b> club (club ID <b>6</b>) is going to <b>Jodrell Bank</b> on <b>12 June 2026</b>.</li></ul>',
 hints:['End the CREATE TABLE statement with a semicolon, then start INSERT INTO on a new line.','The foreign key line is <code>FOREIGN KEY (ClubID) REFERENCES Club(ClubID)</code>. The date is <code>\'2026-06-12\'</code>.'],
 solution:"CREATE TABLE Trip (\n  TripID INT,\n  ClubID INT,\n  Destination VARCHAR(30),\n  TripDate DATE,\n  PRIMARY KEY (TripID),\n  FOREIGN KEY (ClubID) REFERENCES Club(ClubID)\n);\n\nINSERT INTO Trip (TripID, ClubID, Destination, TripDate)\nVALUES (1, 6, 'Jodrell Bank', '2026-06-12')"}
];

/* The cheat sheet: [key, form, what it does]. */
const REFERENCE=[
 ['SELECT','SELECT field, field\nFROM table\nWHERE condition\nORDER BY field DESC','Get data. WHERE and ORDER BY are optional, but the order of the lines is fixed.'],
 ['COMPARE','=  <>  <  >  <=  >=\nAND  OR  NOT\nBETWEEN a AND b','Conditions. Put brackets around OR when you mix it with AND. BETWEEN includes both ends.'],
 ['LINK','FROM A, B\nWHERE A.Key = B.Key','Join two tables using WHERE.'],
 ['JOIN','FROM A\nINNER JOIN B ON A.Key = B.Key','Join two tables using INNER JOIN.'],
 ['INSERT',"INSERT INTO table (field, field)\nVALUES (12, 'text')",'Add a record.'],
 ['UPDATE','UPDATE table\nSET field = value, field = value\nWHERE condition','Change records. Without WHERE, it changes them all.'],
 ['DELETE','DELETE FROM table\nWHERE condition','Remove records. Without WHERE, it removes them all.'],
 ['CREATE','CREATE TABLE name (\n  field TYPE,\n  PRIMARY KEY (field),\n  FOREIGN KEY (field) REFERENCES table(field)\n)','Make a table. For a composite key, list several fields in PRIMARY KEY.']
];
const TYPES=[['INT','Whole number','42'],['REAL','Number with a decimal part','9.50'],['VARCHAR(n)','Text of up to n characters',"'Leeds'"],['DATE','Date',"'2026-04-11'"],['TIME','Time',"'19:30'"],['BOOLEAN','True or false','TRUE']];

const content={UNITS,LESSONS,REFERENCE,TYPES};
if(typeof module!=='undefined'&&module.exports)module.exports=content;else window.SQL_COURSE=content;
})();
