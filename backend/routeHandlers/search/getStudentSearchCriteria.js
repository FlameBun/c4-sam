import { StatusCodes } from "http-status-codes";
import { Student } from "../../models/userModel.js";
import Result from "../../models/result.js";

export async function getStudentSearchCriteria(req, res) {
  try {
    // Create queries for search criteria
    const majorsQuery = Student.distinct("majors.majorName");
    const minorsQuery = Student.distinct("minors.minorName");
    const areaOfInterestsQuery = Student.distinct("aoi");
    let collegeAcronymsQuery = Student.distinct("collegeAcronym");
    const expectedGraduationTermsQuery = Student.aggregate([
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

    // Execute queries for search criteria
    let [majors, minors, areaOfInterests, collegeAcronyms, expectedGraduationTerms] =
      await Promise.all([
        majorsQuery,
        minorsQuery,
        areaOfInterestsQuery,
        collegeAcronymsQuery,
        expectedGraduationTermsQuery,
      ]);

    // Filter out null values
    areaOfInterests = areaOfInterests.filter((aoi) => aoi !== null);
    collegeAcronyms = collegeAcronyms.filter((collegeAcronym) => collegeAcronym !== null);

    Result.success(res, StatusCodes.OK, "Success", {
      searchCriteria: {
        majors, // [String]
        minors, // [String]
        areaOfInterests, // [String]
        collegeAcronyms, // [String]
        expectedGraduationTerms, // [{ semester: String, year: Number }]
      },
    });
  } catch (error) {
    Result.failure(
      res,
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Internal server error. Could not fetch search criteria."
    );
  }
}
