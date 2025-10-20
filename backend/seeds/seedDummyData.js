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

const registrar1 = {
  sbuId: 192740141,
  name: {
    first: "Rustin",
    last: "Boo",
  },
  email: "justin.wu.2@stonybrook.edu",
  role: "registrar",
};

const registrar2 = {
  sbuId: 192740131,
  name: {
    first: "Amanda",
    last: "Wang",
  },
  email: "amanda.wang.1@stonybrook.edu",
  role: "registrar",
};

const registrar3 = {
  sbuId: 192740181,
  name: {
    first: "Muhammad",
    last: "Salman",
  },
  email: "muhammad.salman@stonybrook.edu",
  role: "registrar",
};

const registrar4 = {
  sbuId: 192713141,
  name: {
    first: "Junjie",
    last: "Huang",
  },
  email: "junjie.huang@stonybrook.edu",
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

const student = {
  sbuId: 115045776,
  name: {
    first: "Justin",
    last: "Wu",
  },
  email: "justinboo@stonybrook.edu",
  role: "student",
  universityEntry: {
    semester: "Fall",
    year: 2025,
  },
  collegeAcronym: "CEAS",
  classStanding: "U1",
  cumGpa: 3.05,
  cumCredits: 12,
  expectedGraduationTerm: {
    semester: "Spring",
    year: 2029,
  },
  majors: [
    {
      majorName: "Computer Science",
      subject: "CSE",
    },
  ],
};

logger.info("Inserting dummy data to database...");
await User.collection.insertMany([
  registrar1,
  registrar2,
  registrar3,
  registrar4,
  academicAdvisor,
  instructor,
  student,
]);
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
