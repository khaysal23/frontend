import { useMemo, useRef, useState } from "react";
import {
  FaCloudUploadAlt,
  FaDownload,
  FaCheckCircle,
  FaTimesCircle,
  FaSave,
  FaFileExcel,
  FaTrashAlt,
} from "react-icons/fa";
import {
  previewTimetableUpload,
  saveTimetableUpload,
  downloadTimetableTemplate,
} from "../../services/timetableBulkService";
import { useToast } from "../../context/ToastContext";
import Button from "../../components/ui/Button";
import "./TimetableBulkUpload.css";

export default function TimetableBulkUpload() {
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const [previewing, setPreviewing] = useState(false);
  const [saving, setSaving] = useState(false);

  const stats = useMemo(() => {
    const total = rows.length;
    const valid = rows.filter((row) => row.valid).length;
    const invalid = total - valid;

    return { total, valid, invalid };
  }, [rows]);

  const validRows = useMemo(() => {
    return rows.filter((row) => row.valid);
  }, [rows]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    if (!selectedFile) return;

    const allowed =
      selectedFile.name.endsWith(".xlsx") ||
      selectedFile.name.endsWith(".xls") ||
      selectedFile.name.endsWith(".csv");

    if (!allowed) {
      showToast("Please upload Excel or CSV file", "warning");
      return;
    }

    setFile(selectedFile);
    setRows([]);
  };

  const handlePreview = async () => {
    if (!file) {
      showToast("Please choose a timetable file first", "warning");
      return;
    }

    try {
      setPreviewing(true);
      const data = await previewTimetableUpload(file);
      setRows(Array.isArray(data) ? data : []);
      showToast("Timetable file preview generated");
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to preview file", "error");
    } finally {
      setPreviewing(false);
    }
  };

  const handleSave = async () => {
    if (validRows.length === 0) {
      showToast("No valid rows to save", "warning");
      return;
    }

    const confirmSave = window.confirm(
      `Save ${validRows.length} valid timetable rows? Invalid rows will not be saved.`
    );

    if (!confirmSave) return;

    try {
      setSaving(true);
      const saved = await saveTimetableUpload(validRows);
      showToast(`${saved.length || validRows.length} timetable rows saved successfully`);
      setRows([]);
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error(error);
      showToast(error.message || "Failed to save timetable rows", "error");
    } finally {
      setSaving(false);
    }
  };

  const clearUpload = () => {
    setFile(null);
    setRows([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bulk-upload-page">
      <div className="bulk-header">
        <div>
          <h1>
            <FaFileExcel /> Timetable Bulk Upload
          </h1>
          <p>
            Upload timetable entries using Excel/CSV, preview validation results,
            then save all valid rows at once.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={downloadTimetableTemplate}
          icon={<FaDownload />}
        >
          Download Template
        </Button>
      </div>

      <div className="bulk-upload-card page-card">
        <div className="upload-drop-area">
          <FaCloudUploadAlt />

          <h2>Upload Timetable File</h2>
          <p>
            Supported columns: Department, Programmes, Year, Semester, Course,
            Lecturer, Venue, Day, Time, Session Type.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
          />

          {file && (
            <div className="selected-file">
              <FaFileExcel />
              <span>{file.name}</span>
              <button type="button" onClick={clearUpload}>
                <FaTrashAlt />
              </button>
            </div>
          )}

          <div className="upload-actions">
            <Button onClick={handlePreview} disabled={previewing || !file}>
              {previewing ? "Previewing..." : "Preview File"}
            </Button>

            <Button
              variant="secondary"
              onClick={clearUpload}
              disabled={!file && rows.length === 0}
            >
              Clear
            </Button>
          </div>
        </div>
      </div>

      {rows.length > 0 && (
        <>
          <div className="bulk-stats">
            <div className="bulk-stat-card">
              <span>Total Rows</span>
              <strong>{stats.total}</strong>
            </div>

            <div className="bulk-stat-card success">
              <span>Valid Rows</span>
              <strong>{stats.valid}</strong>
            </div>

            <div className="bulk-stat-card danger">
              <span>Rows With Errors</span>
              <strong>{stats.invalid}</strong>
            </div>
          </div>

          <div className="bulk-preview-card page-card">
            <div className="preview-header">
              <div>
                <h2>Validation Preview</h2>
                <p>Only rows marked valid will be saved.</p>
              </div>

              <Button
                onClick={handleSave}
                disabled={saving || validRows.length === 0}
                icon={<FaSave />}
              >
                {saving ? "Saving..." : `Save ${validRows.length} Valid Rows`}
              </Button>
            </div>

            <div className="bulk-table-wrapper">
              <table className="bulk-table">
                <thead>
                  <tr>
                    <th>Status</th>
                    <th>Row</th>
                    <th>Department</th>
                    <th>Programmes</th>
                    <th>Year</th>
                    <th>Semester</th>
                    <th>Course</th>
                    <th>Lecturer</th>
                    <th>Venue</th>
                    <th>Day</th>
                    <th>Time</th>
                    <th>Type</th>
                    <th>Errors</th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, index) => (
                    <tr key={`${row.rowNumber}-${index}`} className={!row.valid ? "invalid-row" : ""}>
                      <td>
                        {row.valid ? (
                          <span className="row-status valid">
                            <FaCheckCircle /> Valid
                          </span>
                        ) : (
                          <span className="row-status invalid">
                            <FaTimesCircle /> Error
                          </span>
                        )}
                      </td>
                      <td>{row.rowNumber}</td>
                      <td>{row.department}</td>
                      <td>{row.programmes}</td>
                      <td>{row.year}</td>
                      <td>{row.semester}</td>
                      <td>{row.course}</td>
                      <td>{row.lecturer}</td>
                      <td>{row.venue}</td>
                      <td>{row.day}</td>
                      <td>{row.time}</td>
                      <td>{row.sessionType}</td>
                      <td className="error-cell">
                        {Array.isArray(row.errors) && row.errors.length > 0
                          ? row.errors.join("; ")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}