import { useState } from "react";
import {
  FaFileExcel,
  FaUpload,
  FaCheckCircle,
  FaExclamationTriangle,
  FaDownload,
} from "react-icons/fa";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import { useToast } from "../../context/ToastContext";
import { uploadVerifiedStudentsExcel } from "../../services/verifiedStudentService";
import "./VerifiedStudentUpload.css";

export default function VerifiedStudentUpload() {
  const { showToast } = useToast();

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState("");

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];

    if (!selected) return;

    if (!selected.name.endsWith(".xlsx") && !selected.name.endsWith(".xls")) {
      showToast("Please upload an Excel file only", "warning");
      return;
    }

    setFile(selected);
    setResult("");
  };

  const uploadFile = async () => {
    if (!file) {
      showToast("Please select an Excel file first", "warning");
      return;
    }

    try {
      setUploading(true);

      const message = await uploadVerifiedStudentsExcel(file);

      setResult(message);
      showToast(message);
      setFile(null);
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to upload Excel file", "error");
    } finally {
      setUploading(false);
    }
  };

  const downloadSample = () => {
    const csv =
      "registration number,mail,alternative email,study_year\n" +
      "2023-04-00001,student@student.udsm.ac.tz,student@gmail.com,Year 2\n";

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "verified_students_sample.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="verified-upload-page">
      <PageHeader
        title="Verified Students Upload"
        subtitle="Upload official student records used to verify signup accounts."
      />

      <div className="verified-upload-grid">
        <div className="upload-card page-card">
          <div className="upload-icon">
            <FaFileExcel />
          </div>

          <h2>Upload Excel File</h2>
          <p>
            The system will import verified student records. During signup, only
            students whose registration number and email exist in this list will
            be allowed to create an account.
          </p>

          <label className="file-drop-box">
            <FaUpload />
            <span>{file ? file.name : "Choose Excel file"}</span>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
            />
          </label>

          <div className="upload-actions">
            <Button onClick={uploadFile} disabled={uploading}>
              {uploading ? "Uploading..." : "Upload Students"}
            </Button>

            <Button variant="secondary" onClick={downloadSample} icon={<FaDownload />}>
              Sample Format
            </Button>
          </div>

          {result && (
            <div className="upload-success">
              <FaCheckCircle />
              <span>{result}</span>
            </div>
          )}
        </div>

        <div className="format-card page-card">
          <h2>Required Excel Format</h2>

          <div className="format-warning">
            <FaExclamationTriangle />
            <p>
              The first row must contain headers. Student data must start from
              row 2.
            </p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Column</th>
                <th>Header</th>
                <th>Example</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td>A</td>
                <td>registration number</td>
                <td>2023-04-00001</td>
              </tr>
              <tr>
                <td>B</td>
                <td>mail</td>
                <td>student@student.udsm.ac.tz</td>
              </tr>
              <tr>
                <td>C</td>
                <td>alternative email</td>
                <td>student@gmail.com</td>
              </tr>
              <tr>
                <td>D</td>
                <td>study_year</td>
                <td>Year 2</td>
              </tr>
            </tbody>
          </table>

          <div className="verification-note">
            <strong>Signup rule:</strong> Registration number must match, and
            the signup email must match either mail or alternative email.
          </div>
        </div>
      </div>
    </div>
  );
}