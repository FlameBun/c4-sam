import api from "../../../api/axios";

export async function commitProgramChange(requestType, programName) {
  return {
    success: true,
    code: 200,
    message: "Successfully submitted request",
  }
}
