import React, { useState } from 'react';
import { cardiologyQuestions } from '../data/cardiologyCases'; // იმპორტი მონაცემთა ფაილიდან
import { ChevronRight, ChevronLeft, HelpCircle, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const CardiologyQuiz = () => {
  const [currentIndex, setCurrentIndex] = useState(0); // რომელი ქეისია ახლა
  const [currentStep, setCurrentStep] = useState(0);   // ქეისის შიგნით რომელი კითხვაა (0 ან 1)
  const [selectedOption, setSelectedOption] = useState(null); // არჩეული პასუხი
  const [showFeedback, setShowFeedback] = useState(false); // გამოვაჩინოთ თუ არა პასუხი
  const [showHint, setShowHint] = useState(false); // მინიშნება

  // მიმდინარე ქეისი და კითხვა
  const activeCase = cardiologyQuestions[currentIndex];
  const activeQuestion = activeCase.steps[currentStep];

  // პასუხის არჩევა
  const handleOptionSelect = (optionId) => {
    if (showFeedback) return; // თუ უკვე პასუხი გაცემულია, აღარ შეცვალოს
    setSelectedOption(optionId);
    setShowFeedback(true);
  };

  // შემდეგ კითხვაზე/ქეისზე გადასვლა
  const handleNext = () => {
    // 1. თუ ქეისში კიდევ არის კითხვები, გადავიდეთ შემდეგ კითხვაზე
    if (currentStep < activeCase.steps.length - 1) {
      setCurrentStep(curr => curr + 1);
      resetState();
    } 
    // 2. თუ ქეისი მორჩა, გადავიდეთ შემდეგ ქეისზე
    else if (currentIndex < cardiologyQuestions.length - 1) {
      setCurrentIndex(curr => curr + 1);
      setCurrentStep(0);
      resetState();
    } else {
      alert("თქვენ დაასრულეთ ყველა ქეისი! გილოცავთ!");
    }
  };

  const resetState = () => {
    setSelectedOption(null);
    setShowFeedback(false);
    setShowHint(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-4 font-sans">
      {/* Header - პროგრესი */}
      <div className="mb-6 flex items-center justify-between text-sm text-gray-500">
        <span>Case {currentIndex + 1} of {cardiologyQuestions.length}</span>
        <span className={`px-2 py-1 rounded text-xs font-bold ${
          activeCase.difficulty === 'Easy' ? 'bg-green-100 text-green-700' :
          activeCase.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
          'bg-red-100 text-red-700'
        }`}>
          {activeCase.difficulty}
        </span>
      </div>

      {/* პაციენტის ბარათი */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100 mb-6">
        <div className="bg-slate-50 p-4 border-b border-gray-100 flex items-center gap-3">
          <div className="p-2 bg-white rounded-full shadow-sm">
            {activeCase.icon}
          </div>
          <h2 className="text-xl font-bold text-slate-800">{activeCase.title}</h2>
        </div>
        
        <div className="p-5 space-y-3">
          <div className="text-gray-600">
            <span className="font-semibold text-gray-900">პაციენტი:</span> {activeCase.patient.details}
          </div>
          <div className="text-gray-600">
            <span className="font-semibold text-gray-900">საჩივარი:</span> {activeCase.patient.complaint}
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-4 bg-gray-50 p-3 rounded-lg text-sm">
            <div>
              <span className="block text-xs text-gray-400 uppercase">ECG</span>
              <span className="font-medium text-slate-700">{activeCase.patient.ecg}</span>
            </div>
            <div>
              <span className="block text-xs text-gray-400 uppercase">Vitals</span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(activeCase.patient.vitals).map(([key, value]) => (
                  <span key={key} className="bg-white px-2 py-1 rounded border shadow-sm">
                    {key}: {value}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* კითხვის ბლოკი */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-4 flex items-start gap-2">
          <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded mt-1">Q{currentStep + 1}</span>
          {activeQuestion.question}
        </h3>

        {/* მინიშნება */}
        {!showFeedback && (
          <button 
            onClick={() => setShowHint(!showHint)}
            className="text-blue-500 text-sm flex items-center gap-1 mb-4 hover:underline"
          >
            <HelpCircle size={16} />
            {showHint ? activeQuestion.hint : "მინიშნება"}
          </button>
        )}

        {/* სავარაუდო პასუხები */}
        <div className="space-y-3">
          {activeQuestion.options.map((option) => {
            let style = "border-gray-200 hover:border-blue-500 hover:bg-blue-50";
            let icon = null;

            if (showFeedback) {
              if (option.correct) {
                style = "border-green-500 bg-green-50 text-green-800";
                icon = <CheckCircle size={20} className="text-green-600" />;
              } else if (selectedOption === option.id && !option.correct) {
                style = "border-red-500 bg-red-50 text-red-800";
                icon = <XCircle size={20} className="text-red-600" />;
              } else {
                style = "border-gray-200 opacity-50";
              }
            }

            return (
              <button
                key={option.id}
                onClick={() => handleOptionSelect(option.id)}
                disabled={showFeedback}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all flex items-center justify-between ${style}`}
              >
                <span>{option.text}</span>
                {icon}
              </button>
            );
          })}
        </div>
      </div>

      {/* განმარტება (Feedback) */}
      {showFeedback && (
        <div className="animate-fade-in-up bg-slate-800 text-white p-5 rounded-lg mb-20 shadow-xl">
          <div className="flex items-center gap-2 mb-2 text-yellow-400 font-bold">
            <AlertCircle size={20} />
            განმარტება
          </div>
          <p className="text-slate-200">
            {activeQuestion.options.find(o => o.correct).feedback}
          </p>
          <button
            onClick={handleNext}
            className="mt-4 w-full bg-white text-slate-900 font-bold py-3 rounded-lg hover:bg-gray-100 transition-colors flex items-center justify-center gap-2"
          >
            {currentStep < activeCase.steps.length - 1 ? "შემდეგი კითხვა" : "შემდეგი ქეისი"}
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
};

export default CardiologyQuiz;