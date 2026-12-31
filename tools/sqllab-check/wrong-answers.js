/* Extra answers for check.js, by task id: wrong ones must fail, right ones (written another way) must pass.
   messages: SQL run on the vet database, and what the error or warning must say. quiet: SQL that must give neither. */
module.exports={
 wrong:{
  select:['SELECT * FROM Film','SELECT Title FROM Film',"SELECT 'Paper Moons' AS Title, 'Drama' AS Genre"],
  'and-or':["SELECT Title, Genre, AgeRating FROM Film WHERE Genre = 'Comedy' OR 'Sci-fi' AND AgeRating <= 12"],
  'inner-join':['SELECT PetName, AppDate, Cost FROM Pet, Appointment WHERE Pet.PetID = Appointment.PetID AND Cost > 50'],
  insert:["INSERT INTO Student VALUES (11, 'Costa', 'Mia', 12, '12A')","INSERT INTO Student VALUES (12, 'Mia', 'Costa', 12, '12A')"],
  update:['UPDATE Showing SET TicketPrice = 0.5 WHERE ScreenID = 1','UPDATE Showing SET TicketPrice = 10 WHERE ShowingID = 101'],
  'room-change':["UPDATE Club SET Room = 'T3' AND MeetingDay = 'Monday' WHERE ClubID = 6"],
  create:[
   'CREATE TABLE Staff (StaffID INT PRIMARY KEY, StaffName VARCHAR(30), Phone INT, DateOfBirth DATE, HourlyPay REAL)',
   'CREATE TABLE Staff (StaffID INT PRIMARY KEY, StaffName VARCHAR(30), Phone VARCHAR(11), DateOfBirth DATE, HourlyPay INT)',
   'CREATE TABLE Staff (StaffID INT, StaffName VARCHAR(30), Phone VARCHAR(11), DateOfBirth DATE, HourlyPay REAL)',
   'CREATE TABLE Staff (StaffID INT PRIMARY KEY, StaffName VARCHAR(30) Phone VARCHAR(11), DateOfBirth DATE, HourlyPay REAL)',
   'CREATE TABLE Staff (StaffID INT PRIMARY KEY, StaffName, Phone VARCHAR(11), DateOfBirth DATE, HourlyPay REAL)'],
  'create-keys':[
   'CREATE TABLE Service (Registration VARCHAR(7) PRIMARY KEY, ServiceDate DATE, Garage VARCHAR(30), Cost REAL, FOREIGN KEY (Registration) REFERENCES Car(Registration))',
   'CREATE TABLE Service (Registration VARCHAR(7), ServiceDate DATE, Garage VARCHAR(30), Cost REAL, PRIMARY KEY (Registration, ServiceDate))',
   'CREATE TABLE Service (Registration VARCHAR(7), ServiceDate DATE, Garage VARCHAR(30), Cost REAL, PRIMARY KEY (Registration, ServiceDate), FOREIGN KEY (Registration) REFERENCES Hire(Registration))'],
  attendance:['CREATE TABLE Attendance (StudentID INT, ClubID INT, MeetingDate DATE, Present BOOLEAN, PRIMARY KEY (StudentID, ClubID), FOREIGN KEY (StudentID) REFERENCES Student(StudentID), FOREIGN KEY (ClubID) REFERENCES Club(ClubID))'],
  leaver:['DELETE FROM Student WHERE StudentID = 5','DELETE FROM Membership WHERE StudentID = 5']
 },
 right:{
  select:['select genre, title from film;','SELECT Film.Title, Film.Genre FROM Film'],
  'text-dates':['SELECT Title, ReleaseDate FROM Film WHERE ReleaseDate >= "2026-01-30"'],
  'and-or':["SELECT Title, Genre, AgeRating FROM Film WHERE AgeRating <= 12 AND Genre IN ('Comedy','Sci-fi')","SELECT Title, Genre, AgeRating FROM Film WHERE (Genre = 'Comedy' AND AgeRating <= 12) OR (Genre = 'Sci-fi' AND AgeRating < 13)"],
  'two-tables':["SELECT PetName, OwnerName FROM Pet INNER JOIN Owner ON Owner.OwnerID = Pet.OwnerID WHERE Species = 'Dog'","SELECT p.PetName, o.OwnerName FROM Pet p, Owner o WHERE p.OwnerID = o.OwnerID AND p.Species = 'Dog'"],
  'three-tables':["SELECT Forename, Surname FROM Student INNER JOIN Membership ON Student.StudentID = Membership.StudentID INNER JOIN Club ON Club.ClubID = Membership.ClubID WHERE ClubName = 'Robotics'"],
  insert:["INSERT INTO Student VALUES (11, 'Mia', 'Costa', 12, '12A');"],
  create:['CREATE TABLE Staff (StaffID INTEGER PRIMARY KEY NOT NULL, HourlyPay DECIMAL(5,2), StaffName TEXT, Phone CHAR(11), DateOfBirth DATE)'],
  'winter-films':["SELECT Title, ReleaseDate FROM Film WHERE ReleaseDate BETWEEN '2025-12-05' AND '2026-01-30' ORDER BY ReleaseDate DESC"],
  unpaid:['SELECT Forename, Surname, Membership.ClubID FROM Student, Membership WHERE Student.StudentID = Membership.StudentID AND NOT FeePaid'],
  'ford-sale':["UPDATE Car SET DailyRate = DailyRate - DailyRate * 0.1 WHERE Make = 'Ford'"],
  midweek:["SELECT Forename, Surname, ClubName, Room FROM Student INNER JOIN Membership ON Student.StudentID = Membership.StudentID INNER JOIN Club ON Membership.ClubID = Club.ClubID WHERE YearGroup >= 12 AND (MeetingDay = 'Tuesday' OR MeetingDay = 'Wednesday') AND JoinDate >= '2025-09-10' ORDER BY Membership.JoinDate DESC"]
 },
 messages:[
  ["SELECT PetName FROM Pet WHERE Species = 'Dog' OR 'Cat'",/full comparison/],
  ["SELECT PetName FROM Pet WHERE Species = 'Dog' OR 'Cat' ORDER BY PetName",/full comparison/],
  ["UPDATE Owner SET Town = 'York' AND Phone = '1' WHERE OwnerID = 1",/commas, not AND/],
  ['SELECT PetName FROM Pet WHERE DateOfBirth > 2020-01-01',/no quotes/],
  ["SELECT PetName FROM Pet WHERE DateOfBirth > '01/01/2020'",/YYYY-MM-DD/],
  ['SELECT PetName FROM Pet WHERE DateOfBirth > #01/01/2020#',/YYYY-MM-DD/],
  ['SELECT PetName FROM Pet WHERE 1 <= PetID <= 5',/chain/],
  ['SELECT PetName FROM Pet WHERE Species = Dog',/put it in quotes: 'Dog'/],
  ['SELECT PetName WHERE PetID = 1',/no FROM/],
  ['SELECT PetName FROM Pets',/no table called Pets/],
  ['SELECT PetID FROM Pet, Appointment',/more than one of your tables/],
  ['SELECT PetName FROM Pet INNERJOIN Owner ON Pet.OwnerID = Owner.OwnerID',/two words/],
  ["SELECT PetName FROM Pet WHERE Species = 'Dog",/never closed/],
  ['SELECT PetName, FROM Pet',/extra comma/],
  ['SELECT PetName FROM Pet WHERE PetID => 3',/other way round/],
  ['SELECT PetName FROM Pet ORDER BY PetName WHERE PetID > 3',/ORDER BY must come after WHERE/],
  ['DELETE * FROM Pet',/doesn’t take/],
  ['DELETE FROM Owner WHERE OwnerID = 1',/refer to a record you’re deleting/],
  ["INSERT INTO Pet VALUES (11, 'Max', 'Dog', '2024-01-01', 99)",/doesn’t match any record/],
  ["INSERT INTO Pet VALUES (1, 'Max', 'Dog', '2024-01-01', 1)",/already exists/],
  ["INSERT INTO Pet (PetID, PetName) VALUES (11)",/2 fields but gave 1 value\./],
  ["UPDATE Pet SET PetName = 'A' WHERE PetID = 1 SELECT * FROM Pet",/semicolon/],
  ['CREATE TABLE A (X INT, PRIMARY KEY X)',/brackets: PRIMARY KEY \(X\)/],
  ['CREATE TABLE A (X VARCHAR 20)',/VARCHAR\(20\)/],
  ['   -- nothing here',/no SQL to run/]
 ],
 quiet:[
  "SELECT PetName FROM Pet WHERE PetID BETWEEN 2 AND 5 ORDER BY PetName",
  "SELECT PetName FROM Pet -- dogs OR 'cats'\nWHERE Species = 'Dog' AND DateOfBirth >= '2019-01-01'",
  "SELECT Phone FROM Owner WHERE Town = 'Leeds' OR Town = 'York AND 5'",
  "UPDATE Owner SET Town = 'York', Phone = '1' WHERE OwnerID = 1 AND Town = 'Leeds'",
  "SELECT PetName FROM Pet WHERE PetID > 2 AND PetID < 5;\nSELECT * FROM Owner"
 ]
};
