import { StatusCodes } from "http-status-codes";
import AreaOfInterest from "../../models/areaOfInterestModel.js";
import { Student } from "../../models/userModel.js";

export async function getStudentSearchCriteria(req, res) {
  try {
    // Get major and minor search criteria
    const majors = await Student.distinct("majors.majorName");
    const minors = await Student.distinct("minors.minorName");

    // Get AOI search criteria (filter out null values)
    let areaOfInterests = await AreaOfInterest.distinct("aoi");
    areaOfInterests = areaOfInterests.filter((aoi) => aoi !== null);

    // Get college search criteria (filter out null values)
    let collegeAcronyms = await Student.distinct("collegeAcronym");
    collegeAcronyms = collegeAcronyms.filter((collegeAcronym) => collegeAcronym !== null);

    // Get expected graduation term search criteria
    const expectedGraduationTerms = await Student.aggregate([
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
        majors, // [String]
        minors, // [String]
        areaOfInterests, // [String]
        collegeAcronyms, // [String]
        expectedGraduationTerms, // [{ semester: String, year: Number }]
      },
    });
  } catch (error) {
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json({ message: "Internal server error. Could not fetch search criteria." });
  }
}
