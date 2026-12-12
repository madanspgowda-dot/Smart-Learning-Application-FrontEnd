import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle, Circle, ArrowLeft } from "lucide-react";

import api from "../services/api";

import "./LessonDetails.css";

function LessonDetails() {

    const { lessonId } = useParams();

    const [lesson, setLesson] = useState(null);
    const [completed, setCompleted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {

        const fetchLesson = async () => {

            try {

                const response = await api.get(`/lessons/${lessonId}`);

                setLesson(response.data);

                // Check whether this lesson is already completed
                const progressResponse = await api.get("/progress/me");

                const isCompleted = progressResponse.data.some(
                    item =>
                        Number(item.lessonId) === Number(lessonId) &&
                        item.completed
                );

                setCompleted(isCompleted);

            } catch (err) {

                console.error(err);
                setError("Unable to load lesson.");

            } finally {

                setLoading(false);
            }
        };

        fetchLesson();

    }, [lessonId]);

    const markAsCompleted = async () => {

        try {

            setSaving(true);
            setError("");
            setSuccess("");

            await api.post(
                `/progress/lessons/${lessonId}/complete`
            );

            setCompleted(true);
            setSuccess("Lesson completed successfully!");

        } catch (err) {

            console.error(err);

            setError(
                err.response?.data?.message ||
                "Unable to update lesson progress."
            );

        } finally {

            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading lesson...</p>;
    }

    if (!lesson) {
        return <p>{error || "Lesson not found."}</p>;
    }

    return (

        <div className="lesson-details">

            <Link to={`/lessons/${lesson.courseId}`} className="back-link">
                <ArrowLeft size={18} />
                Back to Lessons
            </Link>

            <h1>{lesson.title}</h1>

            <div className="lesson-content">
                {lesson.content}
            </div>

            <div className="completion-section">

                {completed ? (

                    <div className="completed-message">
                        <CheckCircle size={22} />
                        Lesson Completed
                    </div>

                ) : (

                    <button
                        className="complete-button"
                        onClick={markAsCompleted}
                        disabled={saving}
                    >
                        <Circle size={18} />

                        {saving
                            ? "Saving..."
                            : "Mark as Completed"}
                    </button>

                )}

                {success && (
                    <p className="success-message">{success}</p>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}

            </div>

        </div>
    );
}

export default LessonDetails;