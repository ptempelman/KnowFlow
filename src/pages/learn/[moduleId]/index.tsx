import Head from "next/head";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import TopBar from "~/components/topBar";
import { api } from "~/utils/api";

interface QuestionObject {
    question: string;
    options: string[];
}
interface ProgressBarProps {
    current: number;
    total: number;
}


export default function QuizPage() {
    // Progress bar
    const ProgressBar: React.FC<ProgressBarProps> = ({ current, total }) => {
    const percentage = Math.round((current / total) * 100);
    const handleBackToLearn = () => {
        void router.push('/learn');
    };

    return (
        <div className="flex justify-center items-center w-full mb-10">
            <div className="w-2/3 bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
            <div style={{ 
                    width: `${percentage}%`,
                    background: 'linear-gradient(to right, #63b3ed, #3b82f6)', // Tailwind blue-300 to blue-700
                    height: '100%',
                    borderRadius: '9999px'
                }}></div>
            </div>
            <button onClick={handleBackToLearn} className="text-2xl w-24 p-2 rounded-full hover:bg-gray-200 transition-colors duration-200">
            ✖️
            </button>
        </div>
        );
    };


    const router = useRouter();
    // const { moduleId } = router.query;
    const moduleId = router.query.moduleId;


    const moduleTitle = api.module.getTitleFromModuleId.useQuery({moduleId: moduleId as string});
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call
    const wikiIdQuery = api.module.getWikiFromModuleId.useQuery({moduleId: moduleId as string});
    
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const wikiId = wikiIdQuery.data;
    console.log(wikiId)
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const { data: questions } = api.wiki.getQuestions.useQuery({wikiId});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string>('');
    const [feedback, setFeedback] = useState<string>('');
    const [feedbackType, setFeedbackType] = useState('');  // 'correct' or 'incorrect'
    const [isAnswerChecked, setIsAnswerChecked] = useState(false);  

    if (!questions) {
        return (
            <>
                <Head>
                    <title>KnowFlow</title>
                </Head>
                <TopBar />
                <main className="min-h-screen flex justify-center items-center">
                    <h1 className="text-xl font-bold">No Questions found for this module.</h1>
                </main>
            </>
        );
    }

    const currentQuestion = questions[currentQuestionIndex] ?? undefined;
    const hasDisplayedAllQuestions = currentQuestionIndex === questions.length;
    const handleBackToLearn = () => {
        void router.push('/learn');
    };
    const resetQuiz = () => {
        setCurrentQuestionIndex(0);
        setScore(0);
        setSelectedAnswer('');
    };

    if (!currentQuestion) {
        if (hasDisplayedAllQuestions) {
            return (
                <>
                    <Head>
                        <title>KnowFlow</title>
                    </Head>
                    <TopBar />
                    <main className="min-h-screen flex flex-col justify-center items-center">
                        <h1 className="text-xl font-bold mb-4">Quiz Completed!</h1>
                        <h1 className="text-2xl font-bold">Your score is: {score}/{questions.length}</h1>
                        <div className="flex gap-4 justify-center items-center w-full">
                            <button className="mt-4 text-md font-bold inline-block bg-white-500 text-orange-400 border-2 border-orange-400 p-4 px-8 rounded-lg hover:bg-orange-300" onClick={resetQuiz}>Try again</button>
                            <button className="mt-4 text-md font-bold inline-block bg-white-500 text-blue-400 border-2 border-blue-400 p-4 px-8 rounded-lg hover:bg-blue-300" onClick={handleBackToLearn}>Return home</button>
                        </div>
                    </main>
                </>
            );
        } else {
            return (
                <>
                    <Head>
                        <title>KnowFlow</title>
                    </Head>
                    <TopBar />
                    <main className="min-h-screen flex justify-center items-center">
                        <h1 className="text-xl font-bold">Question not found</h1>
                    </main>
                </>
            );
        }
    }

    const answer: string = currentQuestion.answer
    const type = currentQuestion.type
    const questionObj: QuestionObject = JSON.parse(currentQuestion.question) as QuestionObject;

    const checkAnswer = () => {
        if (selectedAnswer === currentQuestion?.answer) {
            setFeedback('Correct!');
            setFeedbackType('correct');
            setScore(score + 1);
        } else {
            setFeedback(`Incorrect! Correct solution: ${currentQuestion?.answer}`);
            setFeedbackType('incorrect');
        }
        setIsAnswerChecked(true);
    };

    const continueToNextQuestion = () => {
        const nextIndex = currentQuestionIndex + 1;
        setCurrentQuestionIndex(nextIndex);
        setSelectedAnswer('');
        setFeedback('');
        setFeedbackType('');
        setIsAnswerChecked(false);
    };



    return (
        <>
            <Head>
                <title>KnowFlow</title>
                <meta name="description" content="KnowFlow, manage employee knowledge using artificial intelligence" />
                <link rel="icon" href="/favicon.ico" />
            </Head >
            <TopBar />
            <main className="min-h-screen flex justify-center">
                <div className="w-5/6">
                    <h1 className="text-2xl font-bold text-blue-500 mx-20 mt-10">{moduleTitle.data}</h1>
                    <h1 className="text-xl font-bold text-gray-400 mx-20 mt-2 mb-4">Learning Module</h1>
                    <ProgressBar current={currentQuestionIndex + 1} total={questions.length} />

                    <div className="h-1/2 w-full">
                        
                        <div className="container flex flex-col items-center justify-start gap-10 px-4 py-2">

                            <div className="w-1/2 py-4 bg-white border-2 border-gray-200 rounded-lg flex flex-col justify-center items-center text-gray-500 text-xl font-semibold">
                                <div className="mx-4  text-blue-500 px-6 pb-4"> Question {currentQuestionIndex + 1}</div>    
                                <div className="px-6">{questionObj.question}</div>
                            </div>
                            <div className="w-3/4 flex flex-col border-2 border-gray-200 rounded-lg py-8 px-6">
                                {type === 'Fill_in_the_blanks' ? (
                                    <input type="text" onChange={(e) => setSelectedAnswer(e.target.value)} placeholder="Your answer" />
                                ) : (
                                    <>
                                        <div className="mx-4 p-2 text-blue-500 text-xl font-bold">
                                            Select an answer:
                                        </div>
                                        {questionObj.options.map((answer, index) => (
                                            <button key={index} className={`m-2 inline-block bg-white-500 border-2 border-gray-300 p-2 mx-20 rounded-lg hover:bg-gray-100  shadow-md
                                                ${selectedAnswer === answer ? 'bg-blue-200' : ''}`}
                                                onClick={() => setSelectedAnswer(answer)}>
                                                {answer}
                                            </button>
                                        ))}
                                    </>
                                )}
                            </div>
                            <div className="flex gap-4 justify-between w-full">
                                <button className="mt-4 h-16 text-md font-bold inline-block bg-white-500 text-slate-400 border-2 border-gray-400 p-4 px-8 rounded-lg hover:bg-gray-300" onClick={continueToNextQuestion}>Skip</button>
                                <div className={`w-1/2 px-4 py-4 flex justify-center text-center items-center rounded-lg text-xl font-bold ${feedback ? (feedbackType === 'correct' ? 'bg-green-200 text-green-500' : 'bg-red-200 text-red-500') : 'bg-white text-gray-500'}`}>
                                {feedback || ""}
                                </div>  {/* Display feedback message */}
                                {isAnswerChecked ? (
                                    <button
                                        className={`mt-4 h-16 text-md font-bold inline-block text-white px-8 rounded-lg ${feedbackType === 'correct' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'}`}
                                        onClick={continueToNextQuestion}
                                    >
                                        Continue
                                    </button>
                                ) : (
                                    <button
                                    className={`mt-4 h-16 text-md font-bold inline-block text-white px-8 rounded-lg ${selectedAnswer ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-500 hover:bg-gray-500 cursor-not-allowed'}`}
                                    onClick={checkAnswer}
                                        disabled={!selectedAnswer}
                                    >
                                        Check
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </>
    )
}