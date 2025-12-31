import React, { useState, useEffect } from 'react';
import { ChevronRight, ArrowLeft, Download, Mail, User, BarChart3, Users, Lock, Eye, EyeOff, X } from 'lucide-react';

const AuditApp = () => {
  const [currentStep, setCurrentStep] = useState('user-details');
  const [userData, setUserData] = useState({ name: '', email: '' });
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);
  const [resultScreen, setResultScreen] = useState(1);
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [allResponses, setAllResponses] = useState([]);

  const ADMIN_PASSWORD = 'admin2025';

  const categories = [
    { id: 'startup-founder', name: 'Startup Founder', description: 'Building a startup or new venture' },
    { id: 'student', name: 'Student', description: 'Learning and building early career' }
  ];

  const questions = {
    'startup-founder': [
      { q: 'Would your leadership team describe the top goal for the next 90 days the same way if you were not in the room', r: 'When goals live in conversations instead of systems, teams align temporarily and drift quietly' },
      { q: 'Is there a clear list of work your team is not allowed to take on right now', r: 'Most execution slows down not because teams do too little, but because nothing stops new work from entering' },
      { q: 'Does work move forward every day without people waiting for your decisions', r: 'When progress depends on founder availability, the company is paced by one calendar' },
      { q: 'Are outcomes owned by roles and systems instead of specific people you trust', r: 'Trusting people works early, but it quietly prevents repeatability and scale' },
      { q: 'Do planning and review meetings happen the same way even if you miss one', r: 'If rhythm breaks when you are absent, execution is being held together by presence, not design' },
      { q: 'When something slips, does the team know why without reconstructing the story with you', r: 'If learning depends on founder memory, the same problems will return in new forms' },
      { q: 'Are decisions written down so they do not come back as fresh debates later', r: 'When decisions live in heads, teams unknowingly keep reopening closed loops' },
      { q: 'Can you see real progress without asking people to explain what is going on', r: 'If progress needs explanation, visibility is missing and risk is invisible' },
      { q: 'Does the quality of work stay the same when you stop checking in', r: 'When performance drops without oversight, the system is weak even if effort is high' },
      { q: 'Can new leaders succeed without absorbing your context and instincts', r: 'If growth requires founder context transfer, scale slows exactly when you need it most' }
    ],
    'student': [
      { q: 'Can you clearly explain why someone should hire you instead of another student like you', r: 'If you cannot explain your value clearly, employers cannot see it either' },
      { q: 'Do you know what companies actually expect someone in your target role to do day to day', r: 'Interest in a role is not the same as understanding what the job really involves' },
      { q: 'Do you have one real piece of work you can show right now that proves you can do that work', r: 'Learning without visible proof does not translate into hiring confidence' },
      { q: 'If asked today, could you explain how you would be useful in your first few weeks at a job', r: 'Employers hire for usefulness, not potential alone' },
      { q: 'Does your resume clearly show outcomes, not just subjects, tools, or participation', r: 'Listing effort does not show value - results do' },
      { q: 'Can you explain your strongest project clearly without using buzzwords or group credit', r: 'If you cannot explain your own work simply, others will not trust it' },
      { q: 'Have you deliberately improved one specific skill in the last 30 days and produced something from it', r: 'Progress without output feels productive but rarely changes outcomes' },
      { q: 'Do you know the actual steps successful people took to reach the role you want', r: 'Guessing the path often leads to wasted time and wrong preparation' },
      { q: 'Are you following a clear plan for your career instead of reacting to advice, trends, or pressure', r: 'Random effort feels busy but rarely creates direction' },
      { q: 'If a proven structure existed that removed confusion and showed exactly what to fix, are you currently following it', r: 'Struggle usually comes from missing structure, not lack of effort' }
    ]
  };

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('auditResponses') || '[]');
    setAllResponses(stored);
  }, []);

  const getScoreCategory = (score, category) => {
    if (category === 'startup-founder') {
      if (score <= 4) return { range: '0-4', title: 'EXECUTION FOUNDATION GAP' };
      if (score <= 7) return { range: '5-7', title: 'EXECUTION EMERGING' };
      return { range: '8-10', title: 'SCALE-READY EXECUTION' };
    } else {
      if (score <= 3) return { range: '0-3', title: 'Unstructured and Not Career-Ready' };
      if (score <= 6) return { range: '4-6', title: 'Some Signals, But Gaps Blocking Progress' };
      return { range: '7-10', title: 'Strong Foundation, Needs Precision' };
    }
  };

  const handleAnswer = (answer) => {
    const newAnswers = { ...answers, [currentQuestion]: answer };
    setAnswers(newAnswers);

    if (currentQuestion < 9) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      const yesCount = Object.values(newAnswers).filter(a => a === 'yes').length;
      setScore(yesCount);
      
      const responseData = {
        name: userData.name,
        email: userData.email,
        category: categories.find(c => c.id === selectedCategory).name,
        score: yesCount,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        timestamp: new Date().toISOString()
      };
      
      const stored = JSON.parse(localStorage.getItem('auditResponses') || '[]');
      stored.push(responseData);
      localStorage.setItem('auditResponses', JSON.stringify(stored));
      setAllResponses(stored);
      
      setCurrentStep('results');
      setResultScreen(1);
    }
  };

  const exportToCSV = () => {
    if (allResponses.length === 0) {
      alert('No data to export');
      return;
    }

    const headers = ['Name', 'Email', 'Category', 'Score', 'Date', 'Time'];
    const rows = allResponses.map(r => [r.name, r.email, r.category, r.score, r.date, r.time]);
    
    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-responses-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const handleAdminLogin = () => {
    if (adminPassword === ADMIN_PASSWORD) {
      setIsAdminAuthenticated(true);
    } else {
      alert('Incorrect password');
    }
  };

  if (showAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          {!isAdminAuthenticated ? (
            <div className="max-w-md mx-auto mt-20 bg-white rounded-lg shadow-xl p-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Admin Login</h2>
                <button onClick={() => setShowAdmin(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter admin password"
                  />
                  <button
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <button
                onClick={handleAdminLogin}
                className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                Login
              </button>
              <p className="mt-4 text-sm text-gray-500 text-center">Default password: admin2025</p>
            </div>
          ) : (
            <div className="py-8">
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <button 
                  onClick={() => { 
                    setShowAdmin(false); 
                    setIsAdminAuthenticated(false); 
                    setAdminPassword(''); 
                  }} 
                  className="text-gray-600 hover:text-gray-900"
                >
                  Close
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm text-gray-600">Total Responses</div>
                    <Users className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900">{allResponses.length}</div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm text-gray-600">Average Score</div>
                    <BarChart3 className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900">
                    {allResponses.length > 0 
                      ? (allResponses.reduce((sum, r) => sum + r.score, 0) / allResponses.length).toFixed(1)
                      : '0'} / 10
                  </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <button 
                    onClick={exportToCSV} 
                    className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center justify-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Export to CSV
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-900">All Responses</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {allResponses.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                            No responses yet. Share your audit link to start collecting data!
                          </td>
                        </tr>
                      ) : (
                        allResponses.map((response, idx) => (
                          <tr key={idx} className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">{response.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{response.email}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{response.category}</td>
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">{response.score}/10</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{response.date}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (currentStep === 'user-details') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">60 Seconds Audit</h1>
            <p className="text-gray-600">Discover what is blocking your progress</p>
          </div>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="inline w-4 h-4 mr-2" />
                Your Name
              </label>
              <input
                type="text"
                value={userData.name}
                onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Enter your full name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="inline w-4 h-4 mr-2" />
                Email Address
              </label>
              <input
                type="email"
                value={userData.email}
                onChange={(e) => setUserData({ ...userData, email: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="your@email.com"
              />
            </div>
            <button
              onClick={() => userData.name && userData.email && setCurrentStep('category')}
              disabled={!userData.name || !userData.email}
              className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <button
            onClick={() => setShowAdmin(true)}
            className="mt-6 w-full text-gray-400 text-sm hover:text-gray-600 flex items-center justify-center gap-2"
          >
            <Lock className="w-3 h-3" />
            Admin Access
          </button>
        </div>
      </div>
    );
  }

  if (currentStep === 'category') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">Choose Your Category</h1>
            <p className="text-gray-300">Select the category that best describes you</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => {
                  setSelectedCategory(category.id);
                  setCurrentStep('questions');
                }}
                className="bg-white rounded-2xl p-8 hover:shadow-2xl transition-all transform hover:-translate-y-1 text-left group"
              >
                <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
                  {category.name}
                </h3>
                <p className="text-gray-700 mb-2">{category.description}</p>
                <div className="mt-6 flex items-center text-purple-600 font-medium">
                  Start Audit
                  <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 'questions') {
    const currentQuestions = questions[selectedCategory];
    const question = currentQuestions[currentQuestion];
    const progress = ((currentQuestion + 1) / 10) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-3xl w-full">
          <div className="mb-8">
            <div className="flex justify-between text-white text-sm mb-2">
              <span>Question {currentQuestion + 1} of 10</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-purple-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 leading-tight">
              {question.q}
            </h2>
            <div className="bg-gray-50 border-l-4 border-purple-500 p-4 mb-8">
              <p className="text-sm text-gray-700 italic">{question.r}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleAnswer('yes')}
                className="py-4 px-6 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
              >
                Yes
              </button>
              <button
                onClick={() => handleAnswer('no')}
                className="py-4 px-6 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors"
              >
                No
              </button>
            </div>
          </div>

          {currentQuestion > 0 && (
            <button
              onClick={() => setCurrentQuestion(currentQuestion - 1)}
              className="text-white flex items-center gap-2 hover:text-purple-300 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Question
            </button>
          )}
        </div>
      </div>
    );
  }

  if (currentStep === 'results') {
    const scoreInfo = getScoreCategory(score, selectedCategory);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <div className="text-center mb-8">
              <div className="inline-block bg-purple-100 text-purple-800 px-6 py-2 rounded-full text-sm font-medium mb-4">
                {scoreInfo.title}
              </div>
              <div className="text-6xl font-bold text-gray-900 mb-2">
                {score} / 10
              </div>
              <p className="text-gray-600 text-lg">Your Execution Score</p>
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                What This Means
              </h2>
              <p className="text-gray-700 leading-relaxed mb-6">
                {score <= 4 && selectedCategory === 'startup-founder' && 
                  'This score indicates that execution is highly fragile right now. Progress depends on individuals rather than systems. Work is happening, but progress is inconsistent.'}
                {score >= 5 && score <= 7 && selectedCategory === 'startup-founder' && 
                  'This score indicates that execution is functional but inconsistent. The basics of execution exist, but cracks appear under pressure. Teams move forward, but momentum is fragile.'}
                {score >= 8 && selectedCategory === 'startup-founder' && 
                  'This score indicates strong execution discipline. Systems, not individuals, drive progress. Execution is stable, visible, and self-correcting.'}
                {score <= 3 && selectedCategory === 'student' && 
                  'Your answers show effort, interest, and intent. But they also show that your career direction is still based on assumptions, not proof. Most students at this stage feel busy, but unclear.'}
                {score >= 4 && score <= 6 && selectedCategory === 'student' && 
                  'Your answers show that you have taken initiative. You have done some things right. But the progress is inconsistent and fragile. You have pieces, but they are not connected.'}
                {score >= 7 && selectedCategory === 'student' && 
                  'Your answers show clarity, initiative, and direction. You are not guessing, you are building. That already puts you in a small minority.'}
              </p>

              <div className="bg-purple-50 border-l-4 border-purple-600 p-4">
                <p className="text-gray-800 font-medium">
                  Recommended: 5-Day Execution Clarity Sprint
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => alert('CTA: Connect to your booking system')}
                className="w-full bg-green-600 text-white py-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
              >
                Start Your Clarity Sprint
              </button>
              <button
                onClick={() => {
                  setCurrentStep('user-details');
                  setUserData({ name: '', email: '' });
                  setSelectedCategory(null);
                  setCurrentQuestion(0);
                  setAnswers({});
                  setScore(0);
                  setResultScreen(1);
                }}
                className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Take Another Audit
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default AuditApp;