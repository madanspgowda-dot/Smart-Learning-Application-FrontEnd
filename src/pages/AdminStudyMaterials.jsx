import { useEffect, useState } from "react";
import {
  BookOpen,
  Upload,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  FileText,
} from "lucide-react";

import api from "../services/api";
import "./AdminStudyMaterials.css";

function AdminStudyMaterials() {
  const [courses, setCourses] = useState([]);
  const [materials, setMaterials] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    content: "",
    courseId: "",
  });

  const [pdfFile, setPdfFile] = useState(null);
  const [materialType, setMaterialType] = useState("text");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchCourses();
    fetchMaterials();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get("/courses");
      setCourses(response.data);
    } catch (error) {
      console.error("Course loading error:", error);
    }
  };

  const fetchMaterials = async () => {
    try {
      const response = await api.get("/admin/study-materials");
      setMaterials(response.data);
    } catch (error) {
      console.error("Materials loading error:", error);
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.courseId) {
      setMessage("Please select a course.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      if (materialType === "text") {
        await api.post("/admin/study-materials", {
          ...form,
          courseId: Number(form.courseId),
        });
      } else {
        if (!pdfFile) {
          setMessage("Please select a PDF file.");
          setLoading(false);
          return;
        }

        const formData = new FormData();

        formData.append("title", form.title);
        formData.append("description", form.description);
        formData.append("courseId", form.courseId);
        formData.append("file", pdfFile);

        await api.post(
          "/admin/study-materials/upload",
          formData
        );
      }

      setMessage("Study material added successfully!");

      setForm({
        title: "",
        description: "",
        content: "",
        courseId: "",
      });

      setPdfFile(null);

      const fileInput = document.getElementById("study-pdf");
      if (fileInput) fileInput.value = "";

      fetchMaterials();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to add study material."
      );
    } finally {
      setLoading(false);
    }
  };

  const togglePublish = async (material) => {
    try {
      await api.put(
        `/admin/study-materials/${material.id}/publish`,
        null,
        {
          params: {
            published: !material.published,
          },
        }
      );

      fetchMaterials();
    } catch (error) {
      alert("Unable to update publication status.");
    }
  };

  const deleteMaterial = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this study material?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/admin/study-materials/${id}`);
      fetchMaterials();
      setMessage("Study material deleted successfully.");
    } catch (error) {
      alert("Unable to delete study material.");
    }
  };

  return (
    <div className="admin-study-materials">

      <div className="study-material-header">
        <div>
          <h2>Study Materials</h2>
          <p>Manage course notes and PDF documents.</p>
        </div>

        <BookOpen size={35} />
      </div>

      {/* ADD STUDY MATERIAL */}

      <div className="study-material-form-card">

        <h3>
          <Plus size={20} />
          Add New Study Material
        </h3>

        <div className="material-type-buttons">

          <button
            type="button"
            className={
              materialType === "text" ? "active" : ""
            }
            onClick={() => setMaterialType("text")}
          >
            <FileText size={17} />
            Write Notes
          </button>

          <button
            type="button"
            className={
              materialType === "pdf" ? "active" : ""
            }
            onClick={() => setMaterialType("pdf")}
          >
            <Upload size={17} />
            Upload PDF
          </button>

        </div>

        <form onSubmit={handleSubmit}>

          <label>Study Material Title</label>

          <input
            type="text"
            name="title"
            placeholder="Enter notes title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <label>Select Course</label>

          <select
            name="courseId"
            value={form.courseId}
            onChange={handleChange}
            required
          >
            <option value="">Select Course</option>

            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>

          <label>Description</label>

          <textarea
            name="description"
            placeholder="Enter a short description"
            value={form.description}
            onChange={handleChange}
            rows="2"
          />

          {materialType === "text" ? (
            <>
              <label>Study Notes Content</label>

              <textarea
                name="content"
                placeholder="Write your complete study notes here..."
                value={form.content}
                onChange={handleChange}
                rows="10"
                required
              />
            </>
          ) : (
            <>
              <label>Upload PDF File</label>

              <input
                id="study-pdf"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) =>
                  setPdfFile(e.target.files[0] || null)
                }
                required
              />
            </>
          )}

          <button
            type="submit"
            className="add-material-button"
            disabled={loading}
          >
            <Plus size={18} />
            {loading ? "Saving..." : "Add Study Material"}
          </button>

          {message && (
            <p className="study-material-message">
              {message}
            </p>
          )}

        </form>
      </div>

      {/* MATERIAL LIST */}

      <div className="study-material-list-card">

        <h3>All Study Materials</h3>

        <div className="study-material-grid">

          {materials.length === 0 ? (
            <p>No study materials added yet.</p>
          ) : (
            materials.map((material) => (

              <div
                className="study-material-item"
                key={material.id}
              >

                <div className="material-item-icon">
                  <FileText size={25} />
                </div>

                <div className="material-item-info">
                  <h4>{material.title}</h4>

                  <p>{material.courseName}</p>

                  <span>
                    {material.filePath ? "PDF Document" : "Written Notes"}
                  </span>

                  <span
                    className={
                      material.published
                        ? "published-status"
                        : "draft-status"
                    }
                  >
                    {material.published ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="material-item-actions">

                  <button
                    type="button"
                    onClick={() => togglePublish(material)}
                    title={
                      material.published ? "Unpublish" : "Publish"
                    }
                  >
                    {material.published ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                  <button
                    type="button"
                    className="delete-material-button"
                    onClick={() => deleteMaterial(material.id)}
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>

                </div>

              </div>

            ))
          )}

        </div>
      </div>

    </div>
  );
}

export default AdminStudyMaterials;