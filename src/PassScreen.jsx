import React, { useState, useEffect } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { useApiPost, useApiGet } from "./hooks/apiHooks";

export default function GeneratePassCode() {
  const [passCode, setPassCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [request, setRequest] = useState(null);
  const [polling, setPolling] = useState(false);
  const [bandID, setBandID] = useState("");

  const post = useApiPost();
  const get = useApiGet();

  // Generate new pass code
  const generateCode = async () => {
    setLoading(true);
    setError(null);
    setRequest(null);
    setBandID("");

    try {
      const data = await post("/admin/pass/generate");
      setPassCode(data.passID);
      setPolling(true);
    } catch (err) {
      console.error(err);
      setError("Failed to generate pass code");
    } finally {
      setLoading(false);
    }
  };

  // Poll for request tied to this passCode
  useEffect(() => {
    let interval;
    if (polling && passCode) {
      interval = setInterval(async () => {
        try {
          const data = await get(`/admin/pass/passrequest/${passCode}`);
          if (data.exists) {
            setRequest(data.request);
            setPolling(false);
          }
        } catch (err) {
          if (err?.response?.status !== 404) console.error(err);
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [polling, passCode, get]);

  // Approve or reject handler
  const handleVerify = async (action) => {
    if (!request || !passCode) return;

    setLoading(true);
    setError(null);

    try {
      await post(`/admin/pass/passrequest/${passCode}/process`, {
        action,
        ...(bandID ? { bandID } : {}), // Only send bandID if provided
      });

      setPassCode(null);
      setRequest(null);
      setBandID("");
      setPolling(false);

    } catch (err) {
      console.error("Verify error:", err);
      setError("Failed to update request status");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-xl mx-auto bg-gray-50 rounded-xl shadow-lg">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
        Generate New Pass Code
      </h2>

      <div className="flex justify-center mb-6">
        <button
          onClick={generateCode}
          className={`px-6 py-3 rounded-lg font-semibold text-white transition-colors ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
          disabled={loading}
        >
          {loading ? "Generating..." : "Generate Pass Code"}
        </button>
      </div>

      {error && (
        <p className="text-center text-red-500 mb-4 font-medium">{error}</p>
      )}

      {passCode && (
        <div className="flex flex-col items-center gap-4 p-5 bg-white rounded-lg shadow-md border border-gray-200 animate-fade-in">
          <p className="text-lg font-medium text-gray-700">
            Pass Code: <span className="font-mono text-blue-600">{passCode}</span>
          </p>
          <QRCodeCanvas value={passCode} size={200} level="H" includeMargin={true} />
        </div>
      )}

      {request && (
        <div className="mt-6 p-5 bg-white rounded-lg shadow-md border border-gray-200">
          <h3 className="text-xl font-semibold mb-4 text-gray-800">Incoming Request</h3>
          <div className="space-y-1">
            <p>
              <span className="font-semibold text-gray-700">User:</span>{" "}
              {request.userRef?.fullName} ({request.userRef?.email})
            </p>
            <p>
              <span className="font-semibold text-gray-700">Destination:</span>{" "}
              {request.destinationRef?.name}, {request.destinationRef?.state}
            </p>
            <p>
              <span className="font-semibold text-gray-700">Status:</span>{" "}
              <span className={`capitalize ${request.status === "pending" ? "text-yellow-600" : request.status === "approved" ? "text-green-600" : "text-red-600"}`}>
                {request.status}
              </span>
            </p>
          </div>

          {request.status === "pending" && (
            <div className="mt-5 flex flex-col gap-3">
              <input
                type="text"
                placeholder="Enter Band ID (optional)"
                value={bandID}
                onChange={(e) => setBandID(e.target.value)}
                className="border px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <div className="flex gap-3">
                <button
                  onClick={() => handleVerify("approve")}
                  className={`flex-1 py-2 rounded-lg font-semibold text-white transition-colors ${
                    loading
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                  disabled={loading}
                >
                  Accept
                </button>
                <button
                  onClick={() => handleVerify("reject")}
                  className={`flex-1 py-2 rounded-lg font-semibold text-white transition-colors ${
                    loading ? "bg-gray-400 cursor-not-allowed" : "bg-red-600 hover:bg-red-700"
                  }`}
                  disabled={loading}
                >
                  Reject
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
