// AdminDashboard.jsx
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center p-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-10">
        Admin Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* Manage KYCs */}
        <div
          onClick={() => navigate("/kycs")}
          className="cursor-pointer bg-white shadow-lg rounded-2xl p-8 hover:shadow-2xl transition duration-300"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Manage KYCs
          </h2>
          <p className="text-gray-600">
            Review, approve, and manage pending KYC requests from users.
          </p>
        </div>

        {/* Check-In Pass Generation */}
        <div
          onClick={() => navigate("/checkins")}
          className="cursor-pointer bg-white shadow-lg rounded-2xl p-8 hover:shadow-2xl transition duration-300"
        >
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Check-In Pass Generation
          </h2>
          <p className="text-gray-600">
            Create and issue check-in passes linked to destinations.
          </p>
        </div>
      </div>
    </div>
  );
}
