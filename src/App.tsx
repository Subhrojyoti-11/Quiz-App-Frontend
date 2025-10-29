import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
//import dotenv from "dotenv";

//dotenv.config();
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

interface Quiz {
  topic: string;
  questions: QuizQuestion[];
}

const QuizApp: React.FC = () => {
  const [topic, setTopic] = useState<string>("");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [currentQuestion, setCurrentQuestion] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState<boolean>(false);


  const handleGenerateQuiz = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setQuiz(null);
    setCurrentQuestion(0);
    setUserAnswers([]);
    setShowResults(false);
    setSelectedAnswer(null);

    try {
      const response = await fetch(`${API_URL}/api/ai/quiz`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic }),
        });

      const data: Quiz = await response.json();
      setQuiz(data);
    } catch (error) {
      console.error("Error fetching quiz:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    setSelectedAnswer(answerIndex);
  };

  const handleNextQuestion = () => {
    if (selectedAnswer !== null) {
      const newAnswers = [...userAnswers, selectedAnswer];
      setUserAnswers(newAnswers);

      if (currentQuestion < quiz!.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
      } else {
        setShowResults(true);
      }
    }
  };

  const handleRestart = () => {
    setQuiz(null);
    setTopic("");
    setCurrentQuestion(0);
    setUserAnswers([]);
    setShowResults(false);
    setSelectedAnswer(null);
  };

  const calculateScore = () => {
    if (!quiz) return 0;
    return userAnswers.reduce((score, answer, index) => {
      return answer === quiz.questions[index].correctAnswer ? score + 1 : score;
    }, 0);
  };

  const getOptionLabel = (index: number) => {
    return String.fromCharCode(65 + index);
  };

  return (
    <div className="flex flex-col items-center p-6 min-h-screen bg-[#F7F5F2]">
      <div className="w-full max-w-3xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-normal text-[#2D2D2D] mb-2 tracking-tight">
            Technical Quiz Generator
          </h1>
          <p className="text-[#6B6B6B] text-base font-light">Test your knowledge with AI-powered quizzes</p>
        </div>

        {!quiz && !showResults && (
          <Card className="shadow-sm bg-white border border-[#E8E8E8] rounded-2xl">
            <CardHeader className="border-b border-[#F0F0F0] pb-4">
              <CardTitle className="text-xl font-normal text-[#2D2D2D] text-center">
                Generate a Quiz
              </CardTitle>
              <p className="text-center text-[#8A8A8A] text-sm font-light mt-1">
                Enter any technical topic to start
              </p>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleGenerateQuiz} className="space-y-4">
                <input
                  type="text"
                  placeholder="e.g., React Hooks, Binary Search Trees, Machine Learning"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-[#FAFAFA] border border-[#E0E0E0] text-[#2D2D2D] placeholder-[#ABABAB] rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-[#D4A574] focus:border-[#D4A574] transition font-light"
                  required
                />
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#D4A574] hover:bg-[#C89564] text-white py-3 text-base font-normal rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Generating Quiz...
                    </span>
                  ) : (
                    "Generate Quiz"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {quiz && !showResults && (
          <Card className="shadow-sm bg-white border border-[#E8E8E8] rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F9F7F4] border-b border-[#E8E8E8]">
              <CardTitle className="text-xl font-normal text-[#2D2D2D]">
                {quiz.topic}
              </CardTitle>
              <div className="flex items-center justify-between mt-3">
                <p className="text-[#6B6B6B] text-sm font-light">
                  Question {currentQuestion + 1} of {quiz.questions.length}
                </p>
                <div className="flex gap-1.5">
                  {quiz.questions.map((_, index) => (
                    <div
                      key={index}
                      className={`h-1.5 w-8 rounded-full transition-all ${
                        index < currentQuestion
                          ? "bg-[#9BC4A0]"
                          : index === currentQuestion
                          ? "bg-[#D4A574]"
                          : "bg-[#E8E8E8]"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <h2 className="text-lg font-normal mb-6 text-[#2D2D2D] leading-relaxed">
                {quiz.questions[currentQuestion].question}
              </h2>

              <div className="space-y-3 mb-6">
                {quiz.questions[currentQuestion].options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                      selectedAnswer === index
                        ? "border-[#D4A574] bg-[#FAF6F0]"
                        : "border-[#E8E8E8] bg-[#FAFAFA] hover:border-[#D4A574] hover:bg-[#FAF6F0]"
                    }`}
                  >
                    <span className={`font-medium mr-3 ${
                      selectedAnswer === index ? "text-[#D4A574]" : "text-[#ABABAB]"
                    }`}>
                      {getOptionLabel(index)}.
                    </span>
                    <span className="text-[#2D2D2D] font-light">{option}</span>
                  </button>
                ))}
              </div>

              <Button
                onClick={handleNextQuestion}
                disabled={selectedAnswer === null}
                className="w-full bg-[#D4A574] hover:bg-[#C89564] text-white py-3 font-normal rounded-xl shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {currentQuestion < quiz.questions.length - 1
                  ? "Next Question"
                  : "Submit Quiz"}
              </Button>
            </CardContent>
          </Card>
        )}

        {showResults && quiz && (
          <Card className="shadow-sm bg-white border border-[#E8E8E8] rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F4F9F5] border-b border-[#E8E8E8]">
              <CardTitle className="text-2xl text-center font-normal text-[#2D2D2D]">
                Quiz Complete
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="text-center mb-8 p-6 bg-[#FAFAFA] rounded-xl border border-[#F0F0F0]">
                <p className="text-6xl font-light text-[#2D2D2D] mb-3">
                  {calculateScore()} / {quiz.questions.length}
                </p>
                <p className="text-xl text-[#6B6B6B] mb-2 font-light">
                  {Math.round((calculateScore() / quiz.questions.length) * 100)}% Correct
                </p>
                <p className="text-[#8A8A8A] text-sm font-light">
                  {calculateScore() === quiz.questions.length
                    ? "Perfect score! Excellent work!"
                    : calculateScore() >= quiz.questions.length * 0.7
                    ? "Great job! Keep it up!"
                    : "Good effort! Review and try again!"}
                </p>
              </div>

              <div className="space-y-3 mb-6">
                {quiz.questions.map((question, qIndex) => {
                  const userAnswer = userAnswers[qIndex];
                  const isCorrect = userAnswer === question.correctAnswer;

                  return (
                    <div
                      key={qIndex}
                      className={`p-5 rounded-xl border transition-all ${
                        isCorrect
                          ? "border-[#D4E8D7] bg-[#F8FBF9]"
                          : "border-[#F5DFD9] bg-[#FDF9F8]"
                      }`}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div
                          className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                            isCorrect ? "bg-[#9BC4A0] text-white" : "bg-[#E5A992] text-white"
                          }`}
                        >
                          {isCorrect ? "✓" : "✗"}
                        </div>
                        <p className="font-normal text-[#2D2D2D] flex-1 leading-relaxed text-sm">
                          {qIndex + 1}. {question.question}
                        </p>
                      </div>
                      <div className="ml-9 space-y-1.5">
                        <p className="text-xs text-[#6B6B6B] font-light">
                          Your answer:{" "}
                          <span
                            className={`font-normal ${
                              isCorrect ? "text-[#6B9B71]" : "text-[#C47A5E]"
                            }`}
                          >
                            {getOptionLabel(userAnswer)} - {question.options[userAnswer]}
                          </span>
                        </p>
                        {!isCorrect && (
                          <p className="text-xs text-[#6B6B6B] font-light">
                            Correct answer:{" "}
                            <span className="font-normal text-[#6B9B71]">
                              {getOptionLabel(question.correctAnswer)} -{" "}
                              {question.options[question.correctAnswer]}
                            </span>
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <Button
                onClick={handleRestart}
                className="w-full bg-[#D4A574] hover:bg-[#C89564] text-white py-3 font-normal rounded-xl shadow-sm transition-all"
              >
                Take Another Quiz
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default QuizApp;