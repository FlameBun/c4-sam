import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProgramChangeRequests } from "../api/getProgramChangeRequests";
import { evaluateProgramChangeRequest } from "../api/evaluateProgramChangeRequest";
import toast from "react-hot-toast";

export default function ProgramChangeRequestsPage() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [requestTypeFilter, setRequestTypeFilter] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [evaluateAction, setEvaluateAction] = useState(null); // 'accept' or 'reject'
  const [evaluateModalOpen, setEvaluateModalOpen] = useState(false);
  const [evaluationNote, setEvaluationNote] = useState("");

  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["program-change-requests", statusFilter, requestTypeFilter],
    queryFn: () =>
      getProgramChangeRequests({
        status: statusFilter,
        requestType: requestTypeFilter || undefined,
      }),
  });

  const evaluateMutation = useMutation({
    mutationFn: ({ requestId, accepted, requestInfo }) =>
      evaluateProgramChangeRequest(requestId, accepted, evaluationNote),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries(["program-change-requests"]);
      const requestInfo = variables.requestInfo;
      setEvaluateModalOpen(false);
      setSelectedRequest(null);
      setEvaluateAction(null);
      setEvaluationNote("");
      
      // Show appropriate success message
      if (variables.accepted) {
        const programType = requestInfo?.requestedProgram?.type === "major" ? "major" : "minor";
        const programName = requestInfo?.requestedProgram?.programName || "";
        const actionText = requestInfo?.requestType === "add" ? "added to" : "removed from";
        toast.success(
          `✓ Request accepted successfully! ${programType === "major" ? "Major" : "Minor"} "${programName}" has been ${actionText} the student's profile.`,
          {
            style: {
              background: "#10b981",
              color: "#fff",
              fontSize: "14px",
            },
            iconTheme: {
              primary: "#fff",
              secondary: "#10b981",
            },
            duration: 6000,
          }
        );
      } else {
        toast.success(
          "Request rejected successfully.",
          {
            style: {
              background: "#f59e0b",
              color: "#fff",
              fontSize: "14px",
            },
            iconTheme: {
              primary: "#fff",
              secondary: "#f59e0b",
            },
            duration: 4000,
          }
        );
      }
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to evaluate request";
      toast.error(errorMessage, {
        style: {
          background: "#ef4444",
          color: "#fff",
          fontSize: "14px",
        },
        iconTheme: {
          primary: "#fff",
          secondary: "#ef4444",
        },
        duration: 5000,
      });
    },
  });

  const handleEvaluate = (request, action) => {
    setSelectedRequest(request);
    setEvaluateAction(action);
    setEvaluateModalOpen(true);
  };

  const confirmEvaluate = () => {
    if (selectedRequest && evaluateAction) {
      evaluateMutation.mutate({
        requestId: selectedRequest._id,
        accepted: evaluateAction === "accept",
        requestInfo: {
          requestedProgram: selectedRequest.requestedProgram,
          requestType: selectedRequest.requestType,
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="mr-8 ml-15 w-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
        <div className="flex justify-center items-center h-64">
          <p className="text-gray-500">Loading requests...</p>
        </div>
      </div>
    );
  }

  if (error) {
    toast.error("Failed to load requests");
    return (
      <div className="mr-8 ml-15 w-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
        <div className="flex justify-center items-center h-64">
          <p className="text-red-600">Error loading requests</p>
        </div>
      </div>
    );
  }

  const requests = data?.requests || [];

  const getStatusBadge = (accepted) => {
    if (accepted === null) {
      return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">Pending</span>;
    } else if (accepted === true) {
      return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">Accepted</span>;
    } else {
      return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs">Rejected</span>;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="mr-8 ml-15 w-full overflow-y-auto [&::-webkit-scrollbar]:hidden">
      <div className="flex justify-between mt-10 mb-3 border-b">
        <h2 className="text-[15px]">PROGRAM CHANGE REQUESTS</h2>
      </div>

      {/* Filters */}
      <div className="mt-6 mb-4 flex gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status:</label>
          <select
            className="p-2 rounded-xl bg-gray-200 text-sm"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="evaluated">Evaluated</option>
            <option value="">All</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type:</label>
          <select
            className="p-2 rounded-xl bg-gray-200 text-sm"
            value={requestTypeFilter}
            onChange={(e) => setRequestTypeFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="add">Add</option>
            <option value="drop">Drop</option>
          </select>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="mt-8 text-center text-gray-500">
          <p>No requests found.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {requests.map((request) => (
            <div
              key={request._id}
              className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">
                    {request.requestType === "add" ? "Add" : "Drop"}{" "}
                    {request.requestedProgram?.type === "major" ? "Major" : "Minor"}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Program: <span className="font-medium">{request.requestedProgram?.programName}</span>
                    {request.requestedProgram?.degree && (
                      <span className="ml-2">({request.requestedProgram.degree})</span>
                    )}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Student: {request.requestingStudent?.name?.first} {request.requestingStudent?.name?.last} (SBU ID: {request.requestingStudent?.sbuId})
                  </p>
                </div>
                {getStatusBadge(request.accepted)}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mt-4">
                <div>
                  <span className="font-medium">Submitted:</span> {formatDate(request.createdAt)}
                </div>
                {request.evaluatedBy && (
                  <div>
                    <span className="font-medium">Evaluated by:</span>{" "}
                    {request.evaluatedBy?.name?.first} {request.evaluatedBy?.name?.last}
                  </div>
                )}
                {request.updatedAt && request.accepted !== null && (
                  <div>
                    <span className="font-medium">Evaluated on:</span> {formatDate(request.updatedAt)}
                  </div>
                )}
              </div>

              {request.requestToTransferIntoCeas && (
                <div className="mt-3 p-2 bg-blue-50 rounded text-sm text-blue-800">
                  <span className="font-medium">Note:</span> This is a CEAS transfer request.
                </div>
              )}

              {request.accepted === null && (
                <div className="mt-4 flex gap-2">
                  <button
                    className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 text-sm"
                    onClick={() => handleEvaluate(request, "accept")}
                    disabled={evaluateMutation.isPending}
                  >
                    Accept
                  </button>
                  <button
                    className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 text-sm"
                    onClick={() => handleEvaluate(request, "reject")}
                    disabled={evaluateMutation.isPending}
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Evaluation Modal */}
      {evaluateModalOpen && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => {
              setEvaluateModalOpen(false);
              setSelectedRequest(null);
              setEvaluationNote("");
            }}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            className="relative bg-white rounded-xl shadow-xl w-[90%] max-w-md"
          >
            <div className="px-5 py-3 border-b">
              <h3 className="text-base font-semibold text-gray-900">
                Confirm {evaluateAction === "accept" ? "Acceptance" : "Rejection"}
              </h3>
            </div>
            <div className="p-5">
              <p className="text-sm text-gray-900 mb-4">
                Are you sure you want to {evaluateAction === "accept" ? "accept" : "reject"} this request?
              </p>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Note (optional):
                </label>
                <textarea
                  className="w-full p-2 border rounded-lg text-sm"
                  rows="3"
                  value={evaluationNote}
                  onChange={(e) => setEvaluationNote(e.target.value)}
                  placeholder="Add a note about this evaluation..."
                />
              </div>
              <div className="mt-4 flex gap-3 justify-end">
                <button
                  className="px-3 py-2 rounded-xl bg-gray-200 hover:cursor-pointer"
                  onClick={() => {
                    setEvaluateModalOpen(false);
                    setSelectedRequest(null);
                    setEvaluateAction(null);
                    setEvaluationNote("");
                  }}
                >
                  Cancel
                </button>
                <button
                  className={`px-3 py-2 rounded-xl text-white hover:cursor-pointer disabled:opacity-50 ${
                    evaluateAction === "accept" ? "bg-green-600" : "bg-red-600"
                  }`}
                  onClick={confirmEvaluate}
                  disabled={evaluateMutation.isPending}
                >
                  {evaluateMutation.isPending ? "Processing..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
