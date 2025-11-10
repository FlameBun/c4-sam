import { useState, useMemo } from "react";
import { commitProgramChange } from "../api/commitProgramChange";
import { usePrograms } from "../hooks/usePrograms";
import { MODES } from "../utils/mode";

export default function ProgramForm({ selectType }) {
  const mode = MODES[selectType];
  const { programs, selectedProgram, setSelectedProgram } = usePrograms(mode);

  const [isCommitting, setIsCommitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [fieldError, setFieldError] = useState("");

  const [resultOpen, setResultOpen] = useState(false);
  const [resultOk, setResultOk] = useState(false);
  const [resultMessage, setResultMessage] = useState("");

  const isAdd = useMemo(() => mode.startsWith("add"), [mode]);
  const isMajor = useMemo(() => mode.endsWith("major"), [mode]);

  const headerText = isAdd
    ? `Add a ${isMajor ? "major" : "minor"}`
    : `Drop a ${isMajor ? "major" : "minor"}`;

  const confirmTitle = isAdd
    ? (isMajor ? "Confirm Add Major" : "Confirm Add Minor")
    : (isMajor ? "Confirm Drop Major" : "Confirm Drop Minor");

  const confirmMsg = isAdd
    ? (isMajor
        ? "By submitting, you confirm you meet all major eligibility requirements."
        : "By submitting, you confirm you meet all minor eligibility requirements.")
    : (isMajor
        ? "By submitting, you confirm you are dropping your major. Dropping may affect degree progress/eligibility. You can only submit this form once per semester (one for a major and one for a minor)."
        : "By submitting, you confirm you are dropping your minor. Dropping may affect degree progress/eligibility.");

  const handleSubmit = () => {
    if (!selectedProgram) {
      setFieldError("Please choose a program first.");
      return;
    }
    setFieldError("");
    setConfirmOpen(true);
  };

  const onPrimary = async () => {
    setIsCommitting(true);
    setConfirmOpen(false);

    const requestType = mode;
    const sourceId = isAdd ? 1 : 2;

    try {
      const response = await commitProgramChange(sourceId, requestType, selectedProgram);

      const statusStr = String(response?.status || "").toLowerCase();
      const ok =
        response?.ok === true ||
        response?.success === true ||
        statusStr === "ok" ||
        response?.statusCode === 200;

      setResultOk(ok);
      setResultMessage(response?.message || (ok ? "Submitted successfully." : "Submission failed."));
      setResultOpen(true);
    } finally {
      setIsCommitting(false);
    }
  };

  const closeResult = () => {
    if (resultOk) {
      window.location.reload();
    } else {
      setResultOpen(false);
    }
  };

  return (
    <>
      <div className="mt-3">
        <div className="rounded-full bg-[#6B000d] text-[14px] p-1 pl-2 mb-2 text-white">
          <p className="ml-2">{headerText}</p>
        </div>

        <div className="ml-4">
          <select
            className="mt-1 p-1 block w-[20%] rounded-xl bg-gray-200 text-[14px]"
            value={selectedProgram || ""}
            onChange={(e) => setSelectedProgram(e.target.value)}
          >
            <option value="">Choose a program</option>
            {programs.map((program) => (
              <option key={program.name} value={program.name}>
                {program.name}
              </option>
            ))}
          </select>
          {fieldError && <p className="text-red-600 text-[12px] mt-1">{fieldError}</p>}
        </div>
      </div>

      <div className="mt-6">
        <button
          className="bg-[#6B000d] text-white p-2 rounded-xl hover:cursor-pointer disabled:opacity-50"
          onClick={handleSubmit}
          disabled={isCommitting}
        >
          {isCommitting ? "Submitting..." : "Submit"}
        </button>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setConfirmOpen(false)} aria-hidden="true" />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="relative bg-white rounded-xl shadow-xl w-[90%] max-w-md"
          >
            <div className="px-5 py-3 border-b">
              <h3 id="confirm-title" className="text-base font-semibold text-gray-900">{confirmTitle}</h3>
            </div>
            <div className="p-5">
              <p className="text-sm text-gray-900">{confirmMsg}</p>
              <div className="mt-4 flex gap-3 justify-end">
                <button className="px-3 py-2 rounded-xl bg-gray-200 hover:cursor-pointer" onClick={() => setConfirmOpen(false)}>
                  Cancel
                </button>
                <button className="px-3 py-2 rounded-xl bg-[#6B000d] text-white hover:cursor-pointer" onClick={onPrimary}>
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {resultOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="result-title"
            className="relative bg-white rounded-xl shadow-xl w-[90%] max-w-md"
          >
            <div className="px-5 py-3 border-b">
              <h3 id="result-title" className="text-base font-semibold text-gray-900">
                {resultOk ? "Submission Successful" : "Submission Error"}
              </h3>
            </div>
            <div className="p-5">
              <p className="text-sm text-gray-900">{resultMessage}</p>
              <div className="mt-4 flex justify-end">
                <button
                  className="px-3 py-2 rounded-xl bg-[#6B000d] text-white hover:cursor-pointer"
                  onClick={closeResult}
                >
                  {resultOk ? "OK" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
