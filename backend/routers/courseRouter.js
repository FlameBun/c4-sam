import express from "express";
import Course from "../models/courseModel.js";

const router = express.Router();

// Route 1: Get all unique prefixes (subjects)
router.get("/prefixes", async (req, res) => {
  try {
    const prefixes = await Course.distinct("subject");
    const sortedPrefixes = prefixes.sort();
    
    res.status(200).json({
      success: true,
      data: sortedPrefixes,
    });
  } catch (error) {
    console.error("Error fetching prefixes:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch prefixes",
      error: error.message,
    });
  }
});

// Route 2: Get all unique course types (subjects with full names)
router.get("/types", async (req, res) => {
  try {
    const subjects = await Course.distinct("subject");
    
    // Comprehensive subject name mapping
    const subjectNameMap = {
      ACC: "Accounting",
      AFS: "Africana Studies",
      AMS: "American Studies",
      ANP: "Anthropology",
      AAS: "Asian & Asian American Studies",
      AIM: "Advancement on Individual Merit",
      ANS: "Anatomical Sciences",
      AMS: "Applied Mathematics and Statistics",
      ARB: "Arabic",
      ARH: "Art History",
      ARK: "Art, Studio",
      AST: "Astronomy",
      ATM: "Atmospheric and Oceanic Studies",
      BIO: "Biology",
      BME: "Biomedical Engineering",
      BUS: "Business Management",
      CHE: "Chemistry",
      CME: "Chemical and Molecular Engineering",
      CCS: "Cinema and Cultural Studies",
      CHI: "Chinese Language",
      CIV: "Civil Engineering",
      CLS: "Classics",
      CLT: "Comparative Literature",
      COM: "Communication",
      CSE: "Computer Science",
      CWL: "Creative Writing and Literature",
      DAN: "Dance",
      DAR: "Digital Arts",
      ECO: "Economics",
      EEE: "Electrical Engineering",
      ENG: "English",
      ENV: "Environmental Science",
      EST: "Environmental Studies",
      EUR: "European Studies",
      FRN: "French",
      GEO: "Geosciences",
      GER: "Germanic Languages and Literature",
      GLI: "Globalization Studies",
      GRK: "Greek",
      HBR: "Hebrew",
      HIN: "Hindi",
      HIS: "History",
      HON: "Honors College",
      HUE: "Human Evolutionary Biology",
      ISE: "Information Systems",
      ITA: "Italian",
      JPN: "Japanese Language",
      JRN: "Journalism",
      JDS: "Judaic Studies",
      KOR: "Korean",
      LAT: "Latin",
      LDS: "Leadership Development",
      LIN: "Linguistics",
      MAR: "Marine Sciences",
      MAT: "Mathematics",
      MEC: "Mechanical Engineering",
      MED: "Medieval Studies",
      MUS: "Music",
      PHI: "Philosophy",
      PHY: "Physics",
      POL: "Political Science",
      POR: "Portuguese",
      PSY: "Psychology",
      RLS: "Religious Studies",
      RUS: "Russian Language and Literature",
      SOC: "Sociology",
      SPN: "Spanish",
      SUS: "Sustainability Studies",
      SWA: "Swahili",
      THE: "Theatre Arts",
      TRK: "Turkish",
      WRT: "Writing",
      WSE: "Women in Science & Engineering",
      WST: "Women's Studies",
    };
    
    // Create array of subject types with full names - only include subjects with mappings
    const subjectTypes = subjects
      .filter((subject) => subjectNameMap[subject]) // Only include subjects that have a name mapping
      .map((subject) => ({
        code: subject,
        name: subjectNameMap[subject],
      }));
    
    // Remove duplicates based on name and sort by name
    const uniqueSubjectTypes = Array.from(
      new Map(subjectTypes.map((item) => [item.name, item])).values()
    );
    
    uniqueSubjectTypes.sort((a, b) => a.name.localeCompare(b.name));
    
    res.status(200).json({
      success: true,
      data: uniqueSubjectTypes,
    });
  } catch (error) {
    console.error("Error fetching course types:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch course types",
      error: error.message,
    });
  }
});

// Route 3: Get course details by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    
    const course = await Course.findById(id).lean();
    
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }
    
    // Format the course data for frontend
    const formattedCourse = {
      id: course._id,
      subject: course.subject,
      courseNum: course.courseNum,
      title: course.title,
      fullTitle: `${course.subject} ${course.courseNum} - ${course.title}`,
      description: course.description,
      credits: course.credits,
      version: course.version,
      departmentPermissionRequired: course.departmentPermissionRequired,
      prerequisiteClassStandings: course.prerequisiteClassStandings,
      prerequisiteMajors: course.prerequisiteMajors,
      prerequisiteCourses: course.prerequisiteCourses,
      corequisiteCourses: course.corequisiteCourses,
      antirequisiteCourses: course.antirequisiteCourses,
      advisoryPrerequisites: course.advisoryPrerequisites,
      sbcsSatisfied: course.sbcsSatisfied,
    };
    
    res.status(200).json({
      success: true,
      data: formattedCourse,
    });
  } catch (error) {
    console.error("Error fetching course details:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch course details",
      error: error.message,
    });
  }
});

// Route 4: Get filtered courses with pagination
router.get("/", async (req, res) => {
  try {
    const {
      prefix = "",
      code = "",
      type = "",
      keyword = "",
      wholeWord = false,
      page = 1,
      limit = 100,
    } = req.query;

    // Build filter query
    const filter = {};

    // Filter by prefix (subject)
    if (prefix) {
      filter.subject = prefix;
    }

    // Filter by type (also subject, but allowing different parameter name)
    if (type && !prefix) {
      filter.subject = type;
    }

    // Filter by course number/code
    if (code) {
      // Check if code is a number or contains numbers
      const codeNum = parseInt(code);
      if (!isNaN(codeNum)) {
        filter.courseNum = codeNum;
      }
    }

    // Filter by keyword in title or description
    if (keyword) {
      if (wholeWord === "true" || wholeWord === true) {
        // Exact word match
        const regex = new RegExp(`\\b${keyword}\\b`, "i");
        filter.$or = [
          { title: regex },
          { description: regex },
        ];
      } else {
        // Partial match
        const regex = new RegExp(keyword, "i");
        filter.$or = [
          { title: regex },
          { description: regex },
        ];
      }
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Get total count for pagination
    const totalCourses = await Course.countDocuments(filter);

    // Fetch courses with filter and pagination
    const courses = await Course.find(filter)
      .sort({ subject: 1, courseNum: 1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    // Format courses for frontend
    const formattedCourses = courses.map((course) => ({
      id: course._id,
      subject: course.subject,
      courseNum: course.courseNum,
      title: course.title,
      description: course.description,
      credits: course.credits,
      fullTitle: `${course.subject} ${course.courseNum} - ${course.title}`,
    }));

    res.status(200).json({
      success: true,
      data: formattedCourses,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCourses / limitNum),
        totalCourses,
        coursesPerPage: limitNum,
        hasNextPage: pageNum < Math.ceil(totalCourses / limitNum),
        hasPrevPage: pageNum > 1,
      },
    });
  } catch (error) {
    console.error("Error fetching courses:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch courses",
      error: error.message,
    });
  }
});

export default router;

