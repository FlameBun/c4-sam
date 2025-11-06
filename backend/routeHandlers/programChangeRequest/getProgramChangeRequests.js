export function getProgramChangeRequests(req, res) {
  try {
    // ObjectId of User/AcademicAdvisor document
    const advisorId = req.authUser._id;

    // Array of subjects/departments the academic advisor is in (e.g., ["CSE", "AMS", "ECO"])
    const advisorSubjects = req.authUser.advisorSubjects;
  } catch (error) {}
}
