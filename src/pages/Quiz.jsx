
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../services/api";
import "./Quiz.css";

function Quiz() {

    const { courseId } = useParams();

    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [current, setCurrent] = useState(0);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchQuestions = async () => {

            try {
                const response = await api.get(
                    `/quizzes/course/${courseId}`
                );

                setQuestions(response.data);

            } catch (err) {
                console.error(err);
                setError("Unable to load quiz questions.");
            } finally {
                setLoading(false);
            }
        };

        fetchQuestions();

    }, [courseId]);

    const selectAnswer = (option) => {

        setAnswers({
            ...answers,
            [questions[current].id]: option
        });
    };

    const submitQuiz = async () => {

        try {

            const response = await api.post(
                `/quizzes/submit/${courseId}`,
                { answers }
            );

            setResult(response.data);

        } catch (err) {

            console.error(err);
            setError("Unable to submit quiz.");

        }
    };

    if (loading) return <h2>Loading Quiz...</h2>;

    if (error) return <h2>{error}</h2>;

    if (questions.length === 0) {
        return <h2>No quiz questions available.</h2>;
    }

    if (result) {

        return (

            <div className="quiz-result">

                <h1>Quiz Completed!</h1>

                <h2>{result.result}</h2>

                <h3>
                    Score: {result.correctAnswers} / {result.totalQuestions}
                </h3>

                <h3>
                    Percentage: {result.percentage.toFixed(2)}%
                </h3>

                <p>Correct: {result.correctAnswers}</p>

                <p>Wrong: {result.wrongAnswers}</p>

                <Link to="/dashboard">
                    Back to Dashboard
                </Link>

            </div>
        );
    }

    const question = questions[current];

    const options = [
        ["A", question.optionA],
        ["B", question.optionB],
        ["C", question.optionC],
        ["D", question.optionD]
    ];

    return (

        <div className="quiz-container">

            <h1>Smart Learning Quiz</h1>

            <p>
                Question {current + 1} of {questions.length}
            </p>

            <div className="quiz-card">

                <h2>{question.question}</h2>

                <div className="quiz-options">

                    {options.map(([key, value]) => (

                        <button
                            key={key}
                            className={
                                answers[question.id] === key
                                    ? "selected"
                                    : ""
                            }
                            onClick={() => selectAnswer(key)}
                        >
                            {key}. {value}
                        </button>

                    ))}

                </div>

                <div className="quiz-navigation">

                    <button
                        disabled={current === 0}
                        onClick={() => setCurrent(current - 1)}
                    >
                        Previous
                    </button>

                    {current < questions.length - 1 ? (

                        <button
                            onClick={() => setCurrent(current + 1)}
                        >
                            Next
                        </button>

                    ) : (

                        <button
                            onClick={submitQuiz}
                            disabled={Object.keys(answers).length === 0}
                        >
                            Submit Quiz
                        </button>

                    )}

                </div>

            </div>

        </div>
    );
}

export default Quiz;
