import { useNavigate } from "react-router-dom";
import { FaUserGraduate, FaUserTie, FaUsers } from "react-icons/fa";
import "./SignupOptionsPage.css";

export default function SignupOptionsPage() {
  const navigate = useNavigate();

  return (
    <div className="signup-options-page">
      <div className="signup-options-card">
        <div className="top-icon">
          <FaUsers />
        </div>

        <h1>Sign-up Options</h1>

        <p className="subtitle">
          Please specify if you are a Student or Staff
        </p>

        <div className="option-wrapper">
          <button
            className="option-card active"
            onClick={() => navigate("/signup")}
          >
            <div className="option-icon filled">
              <FaUserGraduate />
            </div>

            <span>STUDENT</span>
          </button>

          <div className="or-text">OR</div>

          <button
            className="option-card"
            onClick={() => navigate("/staff-signup")}
          >
            <div className="option-icon outlined">
              <FaUserTie />
            </div>

            <span>STAFF</span>
          </button>
        </div>

      </div>
    </div>
  );
}