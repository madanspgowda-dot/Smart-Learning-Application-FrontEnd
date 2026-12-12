import { useEffect, useState } from "react";
import api from "../services/api";

function AdminCourses() {

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        name: "",
        description: "",
        totalLessons: 0
    });

    // Load all courses
    const fetchCourses = async () => {
        try {
            const response = await api.get("/admin/courses");
            setCourses(response.data);
        } catch (error) {
            setMessage("Unable to load courses.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Add or update course
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const courseData = {
                ...form,
                totalLessons: Number(form.totalLessons)
            };

            if (editingId) {
                await api.put(
                    `/admin/courses/${editingId}`,
                    courseData
                );

                setMessage("Course updated successfully!");
            } else {
                await api.post(
                    "/admin/courses",
                    courseData
                );

                setMessage("Course added successfully!");
            }

            resetForm();
            fetchCourses();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to save course."
            );
        }
    };

    // Edit course
    const handleEdit = (course) => {
        setEditingId(course.id);

        setForm({
            name: course.name,
            description: course.description || "",
            totalLessons: course.totalLessons || 0
        });
    };

    // Delete course
    const handleDelete = async (id) => {

        if (!window.confirm("Are you sure you want to delete this course?")) {
            return;
        }

        try {
            await api.delete(`/admin/courses/${id}`);

            setMessage("Course deleted successfully!");

            fetchCourses();

        } catch (error) {
            setMessage("Unable to delete course.");
            console.error(error);
        }
    };

    // Reset form
    const resetForm = () => {
        setEditingId(null);

        setForm({
            name: "",
            description: "",
            totalLessons: 0
        });
    };

    if (loading) {
        return <h2>Loading courses...</h2>;
    }

    return (
        <div style={{ padding: "30px" }}>

            <h1>Manage Courses</h1>

            <p>Add, update and manage Smart Learning courses.</p>

            {message && <p>{message}</p>}

            {/* Course Form */}

            <form onSubmit={handleSubmit}>

                <h2>
                    {editingId ? "Update Course" : "Add New Course"}
                </h2>

                <input
                    type="text"
                    name="name"
                    placeholder="Course Name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <textarea
                    name="description"
                    placeholder="Course Description"
                    value={form.description}
                    onChange={handleChange}
                />

                <br /><br />

                <input
                    type="number"
                    name="totalLessons"
                    placeholder="Total Lessons"
                    min="0"
                    value={form.totalLessons}
                    onChange={handleChange}
                    required
                />

                <br /><br />

                <button type="submit">
                    {editingId ? "Update Course" : "Add Course"}
                </button>

                {editingId && (
                    <button type="button" onClick={resetForm}>
                        Cancel
                    </button>
                )}

            </form>

            <hr />

            {/* Course List */}

            <h2>All Courses ({courses.length})</h2>

            {courses.length === 0 ? (
                <p>No courses available.</p>
            ) : (

                courses.map((course) => (

                    <div
                        key={course.id}
                        style={{
                            border: "1px solid #ddd",
                            padding: "15px",
                            marginBottom: "15px",
                            borderRadius: "8px"
                        }}
                    >

                        <h3>{course.name}</h3>

                        <p>{course.description}</p>

                        <p>
                            Total Lessons: {course.totalLessons}
                        </p>

                        <button onClick={() => handleEdit(course)}>
                            Edit
                        </button>

                        <button onClick={() => handleDelete(course.id)}>
                            Delete
                        </button>

                    </div>

                ))

            )}

        </div>
    );
}

export default AdminCourses;