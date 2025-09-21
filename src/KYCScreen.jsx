import { useEffect, useRef, useState } from "react";
import { useApiGet, useApiPut } from "./hooks/apiHooks";
import { Image } from "@imagekit/react";

export default function KYCScreen() {
    const [pendingKycs, setPendingKycs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [selectedKyc, setSelectedKyc] = useState(null);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState("");
    const [previewImage, setPreviewImage] = useState(null); // full image preview (src/path)

    const apiGet = useApiGet();
    const apiPut = useApiPut();

    const fetchPendingKycs = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await apiGet("/admin/kyc/pending");
            const list = Array.isArray(data) ? data : data?.data ?? [];
            setPendingKycs(list);
        } catch (err) {
            console.error("Error fetching pending KYCs:", err);
            setError("Failed to load pending KYCs. Please try again.");
            setPendingKycs([]);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (id, status) => {
        try {
            setLoading(true);
            setError(null);

            const body = { status };
            if (status === "rejected") body.reason = rejectionReason;

            await apiPut(`/admin/kyc/${id}/verify`, body);

            alert(`KYC ${status} successfully!`);
            setSelectedKyc(null);
            setRejectionReason("");
            setShowRejectModal(false);
            fetchPendingKycs();
        } catch (err) {
            console.error("Verification error:", err);
            setError("Failed to update KYC status.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPendingKycs();
    }, []);

    // Close preview / dialog with Esc
    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                if (previewImage) setPreviewImage(null);
                else if (showRejectModal) setShowRejectModal(false);
                else if (selectedKyc) setSelectedKyc(null);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [previewImage, showRejectModal, selectedKyc]);

    return (
        <div className="p-8 min-h-screen bg-gray-50">
            <h1 className="text-3xl font-extrabold mb-6 text-gray-800">
                Pending KYC Requests
            </h1>

            {loading && <p className="text-gray-500">Loading...</p>}
            {error && <p className="text-red-600 mb-4">{error}</p>}
            {pendingKycs.length === 0 && !loading && !error && (
                <p className="text-gray-500">No pending KYCs at the moment.</p>
            )}

            {/* Card grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pendingKycs.map((kyc) => (
                    <div
                        key={kyc._id}
                        className="bg-white border rounded-2xl shadow-sm hover:shadow-md transition p-5 cursor-pointer"
                        onClick={() => setSelectedKyc(kyc)}
                    >
                        <h2 className="text-lg font-semibold text-gray-800">
                            {kyc.fullName}
                        </h2>
                        <p className="text-sm text-gray-500">DOB: {kyc.dob}</p>
                        <p className="text-sm text-gray-500">Gender: {kyc.gender}</p>
                        <p className="text-sm text-gray-500">Proof Type: {kyc.proofType}</p>
                    </div>
                ))}
            </div>

            {/* KYC Details Dialog */}
            {selectedKyc && (
                <div
                    className="fixed inset-0 flex items-center justify-center bg-black/50 z-50"
                    onClick={() => setSelectedKyc(null)}
                >
                    <div
                        className="bg-white rounded-xl p-6 w-full max-w-2xl shadow-lg relative"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                    >
                        <button
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                            onClick={() => setSelectedKyc(null)}
                            aria-label="Close dialog"
                        >
                            ✕
                        </button>

                        <h2 className="text-xl font-bold mb-2 text-gray-800">
                            {selectedKyc.fullName}
                        </h2>
                        <p className="text-sm text-gray-600">
                            DOB: {selectedKyc.dob} | Gender: {selectedKyc.gender}
                        </p>
                        <p className="text-sm text-gray-600 mb-4">
                            Proof Type: {selectedKyc.proofType}
                        </p>

                        {/* Profile image */}
                        <h3 className="text-md font-medium mb-2 text-gray-700">
                            Profile Photo
                        </h3>
                        <div className="flex justify-center mb-6">
                            <div
                                className="w-40 h-40 overflow-hidden rounded-full border shadow cursor-pointer"
                                onClick={() => setPreviewImage(`${selectedKyc.user._id}.jpg`)}
                            >
                                <Image
                                    src={`${selectedKyc.user._id}.jpg`}
                                    alt={`${selectedKyc.fullName} profile`}
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                />
                            </div>
                        </div>

                        {/* Proof images */}
                        <h3 className="text-md font-medium mb-2 text-gray-700">
                            Proof Documents
                        </h3>
                        <div className="flex gap-3">
                            {[
                                { label: "Front Proof", src: `${selectedKyc.user._id}_front.jpg` },
                                { label: "Back Proof", src: `${selectedKyc.user._id}_back.jpg` },
                            ].map((img, idx) => (
                                <div key={idx} className="flex-1">
                                    <p className="text-xs text-gray-400">{img.label}</p>
                                    <div
                                        className="overflow-hidden rounded-lg cursor-pointer"
                                        onClick={() => setPreviewImage(img.src)}
                                    >
                                        <Image
                                            src={img.src}
                                            alt={`${selectedKyc.fullName} ${img.label}`}
                                            className="w-full h-48 object-cover rounded-lg transform hover:scale-105 transition"
                                            loading="lazy"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex gap-3">
                            <button
                                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition"
                                onClick={() => handleVerify(selectedKyc._id, "approved")}
                            >
                                Approve
                            </button>
                            <button
                                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
                                onClick={() => setShowRejectModal(true)}
                            >
                                Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Full Image Preview with Zoom */}
            {previewImage && (
                <div
                    className="fixed inset-0 flex items-center justify-center bg-black/80 z-50 p-4"
                    onClick={() => setPreviewImage(null)}
                >
                    <div
                        className="relative max-w-5xl max-h-[90vh] w-full overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="absolute top-2 right-2 text-white text-2xl z-10 p-1"
                            onClick={() => setPreviewImage(null)}
                            aria-label="Close preview"
                        >
                            ✕
                        </button>

                        <ZoomableImage src={previewImage} />
                    </div>
                </div>
            )}

            {/* Rejection Reason Modal */}
            {showRejectModal && (
                <div
                    className="fixed inset-0 flex items-center justify-center bg-black/50 z-50"
                    onClick={() => setShowRejectModal(false)}
                >
                    <div
                        className="bg-white rounded-xl p-6 w-96 shadow-lg"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="text-lg font-semibold mb-3 text-gray-800">
                            Enter Rejection Reason
                        </h2>
                        <textarea
                            className="w-full border rounded-lg p-3 text-sm text-gray-700 focus:ring-2 focus:ring-red-500 outline-none"
                            rows={4}
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Provide reason for rejection..."
                        />
                        <div className="flex justify-end gap-3 mt-4">
                            <button
                                className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-lg transition"
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setRejectionReason("");
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
                                onClick={() => handleVerify(selectedKyc._id, "rejected")}
                                disabled={!rejectionReason.trim()}
                            >
                                Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}


function ZoomableImage({ src }) {
    const containerRef = useRef(null);
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [dragging, setDragging] = useState(false);
    const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

    // Zoom in/out with wheel
    const handleWheel = (e) => {
        e.preventDefault();
        const newScale = Math.min(Math.max(1, scale + e.deltaY * -0.001), 5);
        setScale(newScale);
    };

    // Start drag
    const handleMouseDown = (e) => {
        if (scale > 1) {
            setDragging(true);
            setLastPos({ x: e.clientX, y: e.clientY });
        }
    };

    // Drag move
    const handleMouseMove = (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastPos.x;
        const dy = e.clientY - lastPos.y;
        setLastPos({ x: e.clientX, y: e.clientY });
        setPosition((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    };

    // Stop drag
    const handleMouseUp = () => setDragging(false);

    // Double click to reset
    const handleDoubleClick = () => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    return (
        <div
            ref={containerRef}
            className="flex items-center justify-center w-full h-[90vh] overflow-hidden cursor-grab active:cursor-grabbing"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onDoubleClick={handleDoubleClick}
        >
            <Image
                src={src}
                alt="Full preview"
                className="max-w-none max-h-none select-none pointer-events-none"
                style={{
                    transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                    transition: dragging ? "none" : "transform 0.2s ease-out",
                }}
                loading="eager"
            />
        </div>
    );
}