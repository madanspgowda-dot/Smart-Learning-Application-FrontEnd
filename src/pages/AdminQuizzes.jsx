import { useEffect, useState } from "react";
import api from "../services/api";
import "./AdminQuizzes.css";

function AdminQuizzes() {
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState("");
    const [quizzes, setQuizzes] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    const emptyForm = {
        question: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctOption: "A"
    };

    const [form, setForm] = useState(emptyForm);

    useEffect(() => {
        loadCourses();
    }, []);

    useEffect(() => {
        if (selectedCourse) {
            loadQuizzes(selectedCourse);
        } else {
            setQuizzes([]);
        }
    }, [selectedCourse]);

    const loadCourses = async () => {
        try {
            const response = await api.get("/admin/courses");
            setCourses(response.data);
        } catch (error) {
            alert("Unable to load courses.");
        }
    };

    const loadQuizzes = async (courseId) => {
        setLoading(true);

        try {
            const response = await api.get(
                `/admin/courses/${courseId}/quizzes`
            );
            setQuizzes(response.data);
        } catch (error) {
            alert("Unable to load quiz questions.");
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
        setForm(emptyForm);
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedCourse) {
            alert("Please select a course.");
            return;
        }

        const quizData = {
            ...form,
            question: form.question.trim(),
            optionA: form.optionA.trim(),
            optionB: form.optionB.trim(),
            optionC: form.optionC.trim(),
            optionD: form.optionD.trim(),
            correctOption: form.correctOption
        };

        try {
            if (editingId) {
                await api.put(
                    `/admin/quizzes/${editingId}`,
                    quizData
                );

                alert("Question updated successfully!");
            } else {
                await api.post(
                    `/admin/courses/${selectedCourse}/quizzes`,
                    quizData
                );

                alert("Question added successfully!");
            }

            resetForm();
            await loadQuizzes(selectedCourse);

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Unable to save question."
            );
        }
    };

    const handleEdit = (quiz) => {
        setEditingId(quiz.id);

        setForm({
            question: quiz.question,
            optionA: quiz.optionA,
            optionB: quiz.optionB,
            optionC: quiz.optionC,
            optionD: quiz.optionD,
            correctOption: quiz.correctOption
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const handleDelete = async (quizId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this question?"
        );

        if (!confirmDelete) return;

        try {
            await api.delete(`/admin/quizzes/${quizId}`);

            alert("Question deleted successfully!");

            await loadQuizzes(selectedCourse);

        } catch (error) {
            alert("Unable to delete question.");
        }
    };

    return (
        <div className="admin-quizzes">

            <h1>Quiz Management</h1>
            <p>Create and manage quiz questions for your courses.</p>

            <div className="quiz-course-select">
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
                    <form
                        className="quiz-form"
                        onSubmit={handleSubmit}
                    >
                        <h2>
                            {editingId
                                ? "Edit Quiz Question"
                                : "Add New Quiz Question"}
                        </h2>

                        <label>Question</label>

                        <textarea
                            name="question"
                            value={form.question}
                            onChange={handleChange}
                            placeholder="Enter your question"
                            required
                        />

                        <label>Option A</label>

                        <input
                            name="optionA"
                            value={form.optionA}
                            onChange={handleChange}
                            placeholder="Enter option A"
                            required
                        />

                        <label>Option B</label>

                        <input
                            name="optionB"
                            value={form.optionB}
                            onChange={handleChange}
                            placeholder="Enter option B"
                            required
                        />

                        <label>Option C</label>

                        <input
                            name="optionC"
                            value={form.optionC}
                            onChange={handleChange}
                            placeholder="Enter option C"
                            required
                        />

                        <label>Option D</label>

                        <input
                            name="optionD"
                            value={form.optionD}
                            onChange={handleChange}
                            placeholder="Enter option D"
                            required
                        />

                        <label>Correct Answer</label>

                        <select
                            name="correctOption"
                            value={form.correctOption}
                            onChange={handleChange}
                        >
                            <option value="A">Option A</option>
                            <option value="B">Option B</option>
                            <option value="C">Option C</option>
                            <option value="D">Option D</option>
                        </select>

                        <button type="submit">
                            {editingId ? "Update Question" : "Add Question"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="cancel-quiz-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}
                    </form>

                    <div className="quiz-list">
                        <h2>Quiz Questions</h2>

                        {loading ? (
                            <p>Loading questions...</p>
                        ) : quizzes.length === 0 ? (
                            <p>No questions available. Add your first question.</p>
                        ) : (
                            quizzes.map((quiz, index) => (
                                <div className="quiz-card" key={quiz.id}>
                                    <h3>
                                        {index + 1}. {quiz.question}
                                    </h3>

                                    <p>A. {quiz.optionA}</p>
                                    <p>B. {quiz.optionB}</p>
                                    <p>C. {quiz.optionC}</p>
                                    <p>D. {quiz.optionD}</p>

                                    <p className="correct-answer">
                                        Correct Answer: {quiz.correctOption}
                                    </p>

                                    <div className="quiz-actions">
                                        <button
                                            onClick={() => handleEdit(quiz)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-quiz-btn"
                                            onClick={() => handleDelete(quiz.id)}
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

export default AdminQuizzes;