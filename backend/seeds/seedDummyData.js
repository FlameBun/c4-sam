/**
 * This file is ONLY for testing purposes. This is just to initialize our database with some data;
 * keep in mind, we don't have all the necessary data right now to completely fill out the
 * mandatory fields for these MongoDB documents, so for now, I'm only have partially filling them
 * out and ignoring schema constraints.
 */

import { connectDb } from "../config/connectDb.js";
import { logger } from "../config/logger.js";
import { User } from "../models/userModel.js";

// Connect to MongoDB
await connectDb();

const registrar = {
  sbuId: 100765432,
  name: {
    first: "Rob",
    last: "Rogers",
  },
  email: "rob.rogers@stonybrook.edu",
  role: "registrar",
};

const academicAdvisor = {
  sbuId: 100765430,
  name: {
    first: "Kevin",
    last: "Kamper",
  },
  email: "kevin.kamper@stonybrook.edu",
  role: "academic_advisor",
  level: "department",
  subject: "CSE",
};

const instructor = {
  sbuId: 100987654,
  name: {
    first: "Scott",
    last: "Stoller",
  },
  email: "scott.stoller@stonybrook.edu",
  role: "instructor",
};

const student1 = {
  sbuId: 115045776,
  name: {
    first: "Justin",
    last: "Wu",
  },
  email: "justinyuu111@gmail.com",
  role: "student",
  universityEntry: {
    semester: "fall",
    year: 2025,
  },
  collegeAcronym: "CEAS",
  classStanding: "U1",
  cumGpa: 3.05,
  cumCredits: 12,
  expectedGraduationTerm: {
    semester: "spring",
    year: 2029,
  },
  majors: [
    {
      majorName: "Computer Science",
      subject: "CSE",
    },
  ],
};

const student2 = {
  sbuId: 192740141,
  name: {
    first: "Rustin",
    last: "Boo",
  },
  email: "justin.wu.2@stonybrook.edu",
  role: "student",
  universityEntry: {
    semester: "fall",
    year: 2024,
  },
  collegeAcronym: "CAS",
  classStanding: "U2",
  cumGpa: 3.99,
  cumCredits: 30,
  expectedGraduationTerm: {
    semester: "fall",
    year: 2030,
  },
  majors: [
    {
      majorName: "Applied Mathematics and Statistics",
      subject: "AMS",
    },
  ],
};

logger.info("Inserting dummy data to database...");
await User.collection.insertMany([registrar, academicAdvisor, instructor, student1, student2]);
logger.info("Dummy data insertion successful!");

process.exit(0);

/**
 * JUSTIN: Some code down here that I wrote that I may or may not use later.
 */

// import Program from "../models/programModel.js";
// import AreaOfInterest from "../models/areaOfInterestModel.js";

// Create map of subjects (e.g., CSE, AMS, etc.) to Program ObjectIds for majors and minors
// const majorPrograms = await Program.find({ type: "major" }).lean();
// const minorPrograms = await Program.find({ type: "minor" }).lean();
// const subjectToMajorProgramIdMap = {};
// const subjectToMinorProgramIdMap = {};
// for (const program of majorPrograms) {
//   subjectToMajorProgramIdMap[program.subject] = program._id;
// }
// for (const program of minorPrograms) {
//   subjectToMinorProgramIdMap[program.subject] = program._id;
// }
// const getMajorProgramId = (subject) => subjectToMajorProgramIdMap[subject];
// const getMinorProgramId = (subject) => subjectToMajorProgramIdMap[subject];

// Create map of subjects (e.g., CSE, AMS, etc.) to AreaOfInterest ObjectIds
// const areaOfInterests = await AreaOfInterest.find().lean();
// const subjectToAoiIdMap = {};
// for (const aoi of areaOfInterests) {
//   subjectToAoiIdMap[aoi.subject] = aoi._id;
// }
// const getAoiId = (subject) => subjectToAoiIdMap[subject];
