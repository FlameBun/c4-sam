import { StatusCodes } from "http-status-codes";
import AreaOfInterest from "../../models/areaOfInterestModel.js";
import { Student, User } from "../../models/userModel.js";
import Program from "../../models/programModel.js";

export async function getStudentSearchCriteria(req, res) {
  try {
    // Query for Programs and group by majors and minors
    const programGroups = await Program.aggregate([
      { $project: { _id: 1, name: 1, type: 1 } },
      {
        $group: {
          _id: "$type",
          programs: { $push: "$$ROOT" },
        },
      },
    ]);

    // Get majors and minors search criteria
    let majors = [];
    let minors = [];
    for (const programGroup of programGroups) {
      const { _id, programs } = programGroup;
      if (_id === "major") {
        majors = programs;
      }
      if (_id === "minor") {
        minors = programs;
      }
    }

    // Get AOI search criteria (filter out null values)
    let areaOfInterests = await AreaOfInterest.find().select("_id name");
    areaOfInterests = areaOfInterests.filter((aoi) => aoi !== null);

    // Get college search criteria (filter out null values)
    let collegeAcronyms = await Student.distinct("collegeAcronym");
    collegeAcronyms = collegeAcronyms.filter((collegeAcronym) => collegeAcronym !== null);

    // Get expected graduation term search criteria
    const expectedGraduationTerms = await User.aggregate([
      {
        $group: {
          _id: {
            semester: "$expectedGraduationTerm.semester",
            semesterOrder: "$expectedGraduationTerm.semesterOrder",
            year: "$expectedGraduationTerm.year",
          },
        },
      },
      { $replaceRoot: { newRoot: "$_id" } }, // Make grouped fields top-level fields
      { $sort: { year: 1, semesterOrder: 1 } },
    ]);

    res.status(StatusCodes.OK).json({
      searchCriteria: {
        majors,
        minors,
        areaOfInterests,
        collegeAcronyms,
        expectedGraduationTerms,
      },
    });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Internal server error. Could not fetch search criteria." });
  }
}
