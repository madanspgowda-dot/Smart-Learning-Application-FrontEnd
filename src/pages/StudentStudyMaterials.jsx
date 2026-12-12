import { useEffect, useState } from "react";
import {
  BookOpen,
  FileText,
  Download,
  Eye,
  Search,
  X,
} from "lucide-react";

import api from "../services/api";
import "./StudentStudyMaterials.css";

function StudentStudyMaterials() {
  const [courses, setCourses] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [pdfUrl, setPdfUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchMaterials(selectedCourse);
    } else {
      setMaterials([]);
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const response = await api.get("/courses");
      setCourses(response.data);
    } catch (err) {
      setError("Unable to load courses.");
    }
  };

  const fetchMaterials = async (courseId) => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        `/study-materials/course/${courseId}`
      );

      setMaterials(response.data);
    } catch (err) {
      setError("Unable to load study materials.");
    } finally {
      setLoading(false);
    }
  };

  const filteredMaterials = materials.filter((material) =>
    material.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const readNotes = (material) => {
    setSelectedMaterial(material);
  };

  const downloadPdf = async (material) => {
    try {
      const response = await api.get(
        `/study-materials/${material.id}/download`,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data], {
          type: "application/pdf",
        })
      );

      const link = document.createElement("a");
      link.href = url;
      link.download = `${material.title}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Unable to download PDF.");
    }
  };

  const previewPdf = async (material) => {
    try {
      const response = await api.get(
        `/study-materials/${material.id}/download`,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data], {
          type: "application/pdf",
        })
      );

      setPdfUrl(url);
      setSelectedMaterial(material);
    } catch (err) {
      alert("Unable to open PDF.");
    }
  };

  const closeViewer = () => {
    if (pdfUrl) {
      window.URL.revokeObjectURL(pdfUrl);
    }

    setPdfUrl("");
    setSelectedMaterial(null);
  };

  return (
    <div className="student-study-page">

      <div className="student-study-header">
        <div>
          <h2>Study Materials</h2>
          <p>Read your course notes and prepare for quizzes.</p>
        </div>

        <BookOpen size={36} />
      </div>

      <div className="student-study-controls">

        <div className="course-select-box">
          <label>Select Course</label>

          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
          >
            <option value="">Choose a course</option>

            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
        </div>

        <div className="study-search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search study materials..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

      </div>

      {error && (
        <p className="study-error">{error}</p>
      )}

      {loading ? (
        <p className="study-loading">Loading study materials...</p>
      ) : !selectedCourse ? (
        <div className="study-empty">
          <BookOpen size={45} />
          <h3>Select a course</h3>
          <p>Choose a course to view its study materials.</p>
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="study-empty">
          <FileText size={45} />
          <h3>No study materials available</h3>
          <p>Your admin has not published notes for this course yet.</p>
        </div>
      ) : (
        <div className="student-material-grid">

          {filteredMaterials.map((material) => (

            <div className="student-material-card" key={material.id}>

              <div className="student-material-icon">
                <FileText size={30} />
              </div>

              <h3>{material.title}</h3>

              <p>{material.description}</p>

              <span className="material-type-label">
                {material.filePath ? "PDF Document" : "Written Notes"}
              </span>

              <div className="student-material-actions">

                {material.content && (
                  <button
                    className="read-notes-button"
                    onClick={() => readNotes(material)}
                  >
                    <Eye size={17} />
                    Read Notes
                  </button>
                )}

                {material.filePath && (
                  <>
                    <button
                      className="preview-pdf-button"
                      onClick={() => previewPdf(material)}
                    >
                      <Eye size={17} />
                      View PDF
                    </button>

                    <button
                      className="download-pdf-button"
                      onClick={() => downloadPdf(material)}
                    >
                      <Download size={17} />
                      Download
                    </button>
                  </>
                )}

              </div>

            </div>

          ))}

        </div>
      )}

      {/* NOTES AND PDF VIEWER */}

      {selectedMaterial && (
        <div className="study-modal-overlay">

          <div className="study-modal">

            <div className="study-modal-header">
              <h3>{selectedMaterial.title}</h3>

              <button onClick={closeViewer}>
                <X />
              </button>
            </div>

            {pdfUrl ? (
              <iframe
                src={pdfUrl}
                title={selectedMaterial.title}
                className="pdf-viewer"
              />
            ) : (
              <div className="study-notes-content">
                {selectedMaterial.content}
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}

export default StudentStudyMaterials;