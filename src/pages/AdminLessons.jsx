import { useEffect, useState } from "react";
import api from "../services/api";
import "./AdminLessons.css";
function AdminLessons() {
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [lessons, setLessons] = useState([]);
    const [loading, setLoading] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        title: "",
        content: "",
        lessonOrder: 1
    });

    useEffect(() => {
        loadCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            loadLessons(selectedCourse);
        } else {
            setLessons([]);
        }
    }, [selectedCourse]);

    const loadCourses = async () => {
        try {
            const response = await api.get("/admin/courses");
            setCourses(response.data);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to load courses.");
        }
    };

    const loadLessons = async (courseId) => {
        setLoading(true);
        try {
            const response = await api.get(
                `/admin/courses/${courseId}/lessons`
            );
            setLessons(response.data);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to load lessons.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const resetForm = () => {
        setForm({
            title: "",
            content: "",
            lessonOrder: lessons.length + 1
        });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedCourse) {
            alert("Please select a course.");
            return;
        }

        const lessonData = {
            title: form.title.trim(),
            content: form.content.trim(),
            lessonOrder: Number(form.lessonOrder)
        };

        try {
            if (editingId) {
                await api.put(
                    `/admin/lessons/${editingId}`,
                    lessonData
                );
                alert("Lesson updated successfully!");
            } else {
                await api.post(
                    `/admin/courses/${selectedCourse}/lessons`,
                    lessonData
                );
                alert("Lesson added successfully!");
            }

            resetForm();
            loadLessons(selectedCourse);
        } catch (error) {
            alert(error.response?.data?.message || "Something went wrong.");
        }
    };

    const handleEdit = (lesson) => {
        setEditingId(lesson.id);

        setForm({
            title: lesson.title,
            content: lesson.content,
            lessonOrder: lesson.lessonOrder
        });

        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (lessonId) => {
        if (!window.confirm("Are you sure you want to delete this lesson?")) {
            return;
        }

        try {
            await api.delete(`/admin/lessons/${lessonId}`);
            alert("Lesson deleted successfully!");
            loadLessons(selectedCourse);
        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to delete lesson. It may have student progress records."
            );
        }
    };

    return (
        <div className="admin-lessons">
            <h1>Lesson Management</h1>
            <p>Manage lessons for your courses.</p>

            <div className="lesson-course-select">
                <label>Select Course</label>

                <select
                    value={selectedCourse}
                    onChange={(e) => {
                        setSelectedCourse(e.target.value);
                        resetForm();
                    }}
                >
                    <option value="">Choose a course</option>

                    {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                            {course.name}
                        </option>
                    ))}
                </select>
            </div>

            {selectedCourse && (
                <>
                    <form className="lesson-form" onSubmit={handleSubmit}>
                        <h2>{editingId ? "Edit Lesson" : "Add New Lesson"}</h2>

                        <input
                            type="text"
                            name="title"
                            placeholder="Lesson title"
                            value={form.title}
                            onChange={handleChange}
                            required
                        />

                        <textarea
                            name="content"
                            placeholder="Write lesson content here..."
                            value={form.content}
                            onChange={handleChange}
                            rows="8"
                            required
                        />

                        <input
                            type="number"
                            name="lessonOrder"
                            min="1"
                            placeholder="Lesson order"
                            value={form.lessonOrder}
                            onChange={handleChange}
                            required
                        />

                        <button type="submit">
                            {editingId ? "Update Lesson" : "Add Lesson"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                                className="cancel-button"
                            >
                                Cancel
                            </button>
                        )}
                    </form>

                    <div className="lesson-list">
                        <h2>Course Lessons</h2>

                        {loading ? (
                            <p>Loading lessons...</p>
                        ) : lessons.length === 0 ? (
                            <p>No lessons found. Add your first lesson.</p>
                        ) : (
                            lessons.map((lesson) => (
                                <div className="lesson-card" key={lesson.id}>
                                    <div>
                                        <h3>
                                            {lesson.lessonOrder}. {lesson.title}
                                        </h3>
                                        <p>
                                            {lesson.content?.slice(0, 150)}
                                            {lesson.content?.length > 150
                                                ? "..."
                                                : ""}
                                        </p>
                                    </div>

                                    <div className="lesson-actions">
                                        <button
                                            onClick={() => handleEdit(lesson)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-button"
                                            onClick={() => handleDelete(lesson.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

export default AdminLessons;