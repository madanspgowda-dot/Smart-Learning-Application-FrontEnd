
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import "./Lessons.css";

function Lessons() {

    const { courseId } = useParams();

    const [lessons, setLessons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchLessons = async () => {

            try {

                const response = await api.get(
                    `/lessons/course/${courseId}`
                );

                setLessons(response.data);

            } catch (err) {

                console.error("Lesson loading error:", err);

                setError("Unable to load lessons.");

            } finally {

                setLoading(false);
            }
        };

        fetchLessons();

    }, [courseId]);

    if (loading) {
        return <h2 className="lesson-message">Loading lessons...</h2>;
    }

    if (error) {
        return <h2 className="lesson-error">{error}</h2>;
    }

    return (

        <div className="lessons-container">

            <div className="lessons-header">

                <Link to="/dashboard" className="back-link">
                    ← Back to Dashboard
                </Link>

                <h1>Course Lessons</h1>

                <p>Choose a lesson and start learning.</p>

            </div>

            <div className="lessons-grid">

                {lessons.length === 0 ? (

                    <p>No lessons available for this course.</p>

                ) : (

                    lessons.map((lesson) => (

                        <div className="lesson-card" key={lesson.id}>

                            <div className="lesson-number">
                                Lesson {lesson.lessonOrder}
                            </div>

                            <h3>{lesson.title}</h3>

                            <Link
                                to={`/lesson/${lesson.id}`}
                                className="lesson-button"
                            >
                                Start Learning →
                            </Link>
                            <Link
    to={`/quiz/${courseId}`}
    className="lesson-button"
>
    Take Course Quiz →
</Link>
                        </div>

                    ))

                )}

            </div>

        </div>
    );
}

export default Lessons;
