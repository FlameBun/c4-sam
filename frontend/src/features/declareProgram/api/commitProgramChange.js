import api from "../../../api/axios";

// action: 1 = add, 2 = drop
export async function commitProgramChange(action, requestType, programName) {
  return {
    success: true,
    code: 200,
    message: "Successfully submitted request.",
  }
}
