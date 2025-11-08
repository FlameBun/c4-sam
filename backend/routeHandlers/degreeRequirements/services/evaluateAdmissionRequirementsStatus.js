import { evaluateProgramRequirementsStatus } from "./evaluateProgramRequirementsStatus.js";

/**
 * Evaluate the status of the specified admission requirements based on the provided student's
 * classes and cumulative GPA.
 *
 * @param {*} admissionRequirements
 * @param {[*]} classes
 * @param {Number} cumGpa
 */
export async function evaluateAdmissionRequirementsStatus(admissionRequirements, classes, cumGpa) {
  // Evaluate the `requirements` field of the specified AdmissionRequirements
  evaluateProgramRequirementsStatus(admissionRequirements.requirements, classes);

  // Evaluate the minimum cumulative GPA requirement, if it exists
  admissionRequirements.minCumGpaRequirement =
    admissionRequirements.minCumGpa !== null
      ? {
          status: cumGpa >= admissionRequirements.minCumGpa ? "satisfied" : "unsatisfied",
          minCumGpaRequired: admissionRequirements.minCumGpa,
          currentCumGpa: cumGpa,
        }
      : null;
}
