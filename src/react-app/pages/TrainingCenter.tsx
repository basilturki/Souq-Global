import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { 
  BookOpen, 
  PlayCircle, 
  CheckCircle, 
  Clock, 
  Award, 
  TrendingUp,
  MessageCircle,
  Brain,
  Target,
  Globe,
  FileText,
  Users
} from "lucide-react";
import Header from "@/react-app/components/Header";

interface TrainingModule {
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty_level: string;
  estimated_duration: number;
  is_published: boolean;
}

interface UserProgress {
  id: number;
  training_module_id: number;
  progress_percentage: number;
  is_completed: boolean;
  last_accessed_at: string;
}

const trainingCategories = [
  { 
    key: 'export_basics', 
    name: 'Export Basics', 
    icon: Globe, 
    description: 'Fundamentals of international trade',
    color: 'emerald'
  },
  { 
    key: 'documentation', 
    name: 'Documentation', 
    icon: FileText, 
    description: 'Export documents and paperwork',
    color: 'blue'
  },
  { 
    key: 'regulations', 
    name: 'Regulations', 
    icon: Target, 
    description: 'Compliance and legal requirements',
    color: 'purple'
  },
  { 
    key: 'marketing', 
    name: 'Marketing', 
    icon: TrendingUp, 
    description: 'Finding and reaching global buyers',
    color: 'orange'
  }
];

const sampleModules = [
  {
    id: 1,
    title: "Getting Started with Exports",
    description: "Learn the fundamentals of exporting from Saudi Arabia, including market research and initial setup.",
    category: "export_basics",
    difficulty_level: "beginner",
    estimated_duration: 45,
    is_published: true
  },
  {
    id: 2,
    title: "Commercial Invoice Mastery",
    description: "Master the art of creating accurate commercial invoices that comply with international standards.",
    category: "documentation",
    difficulty_level: "intermediate",
    estimated_duration: 30,
    is_published: true
  },
  {
    id: 3,
    title: "Understanding Incoterms",
    description: "Complete guide to international commercial terms and their impact on your export business.",
    category: "regulations",
    difficulty_level: "intermediate",
    estimated_duration: 60,
    is_published: true
  },
  {
    id: 4,
    title: "Digital Marketing for Exporters",
    description: "Leverage digital platforms to reach international buyers and grow your export business.",
    category: "marketing",
    difficulty_level: "beginner",
    estimated_duration: 40,
    is_published: true
  }
];

export default function TrainingCenter() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [modules, setModules] = useState<TrainingModule[]>(sampleModules);
  const [userProgress, setUserProgress] = useState<UserProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [aiQuery, setAiQuery] = useState('');

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchData();
    }
  }, [user, isPending, navigate]);

  const fetchData = async () => {
    try {
      // In a real app, fetch from API
      // const [modulesResponse, progressResponse] = await Promise.all([
      //   fetch("/api/training-modules"),
      //   fetch("/api/training-progress")
      // ]);
      
      // For now, use sample data
      setModules(sampleModules);
      setUserProgress([
        { id: 1, training_module_id: 1, progress_percentage: 75, is_completed: false, last_accessed_at: new Date().toISOString() },
        { id: 2, training_module_id: 2, progress_percentage: 100, is_completed: true, last_accessed_at: new Date().toISOString() }
      ]);
    } catch (error) {
      console.error("Failed to fetch training data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getProgressForModule = (moduleId: number) => {
    return userProgress.find(p => p.training_module_id === moduleId);
  };

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case 'beginner': return 'text-green-700 bg-green-100';
      case 'intermediate': return 'text-yellow-700 bg-yellow-100';
      case 'advanced': return 'text-red-700 bg-red-100';
      default: return 'text-gray-700 bg-gray-100';
    }
  };

  const getCategoryColor = (category: string) => {
    const cat = trainingCategories.find(c => c.key === category);
    switch (cat?.color) {
      case 'emerald': return 'from-emerald-100 to-emerald-200 text-emerald-700';
      case 'blue': return 'from-blue-100 to-blue-200 text-blue-700';
      case 'purple': return 'from-purple-100 to-purple-200 text-purple-700';
      case 'orange': return 'from-orange-100 to-orange-200 text-orange-700';
      default: return 'from-gray-100 to-gray-200 text-gray-700';
    }
  };

  const filteredModules = selectedCategory === 'all' 
    ? modules 
    : modules.filter(m => m.category === selectedCategory);

  const completedModules = userProgress.filter(p => p.is_completed).length;
  const totalProgress = userProgress.length > 0 
    ? Math.round(userProgress.reduce((sum, p) => sum + p.progress_percentage, 0) / userProgress.length)
    : 0;

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Export Training Center</h1>
          <p className="text-gray-600">Learn the skills you need to succeed in international trade</p>
        </div>

        {/* Progress Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Modules Completed</p>
                <p className="text-2xl font-semibold text-gray-900">{completedModules}/{modules.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Progress</p>
                <p className="text-2xl font-semibold text-gray-900">{totalProgress}%</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Certificates</p>
                <p className="text-2xl font-semibold text-gray-900">{completedModules}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Hours Learned</p>
                <p className="text-2xl font-semibold text-gray-900">{Math.round(completedModules * 0.75)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="bg-white rounded-xl shadow-lg mb-8">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Browse by Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  selectedCategory === 'all'
                    ? 'border-emerald-500 bg-emerald-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center mb-2">
                  <Users className="w-6 h-6 text-gray-600" />
                </div>
                <p className="font-medium text-sm text-center">All Courses</p>
              </button>
              
              {trainingCategories.map((category) => (
                <button
                  key={category.key}
                  onClick={() => setSelectedCategory(category.key)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedCategory === category.key
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getCategoryColor(category.key)} flex items-center justify-center mx-auto mb-2`}>
                    <category.icon className="w-6 h-6" />
                  </div>
                  <p className="font-medium text-sm text-center mb-1">{category.name}</p>
                  <p className="text-xs text-gray-500 text-center">{category.description}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Training Modules */}
        <div className="bg-white rounded-xl shadow-lg mb-8">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">
              {selectedCategory === 'all' ? 'All Training Modules' : 
                trainingCategories.find(c => c.key === selectedCategory)?.name + ' Modules'}
            </h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredModules.map((module) => {
                const progress = getProgressForModule(module.id);
                return (
                  <div key={module.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-all">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${getCategoryColor(module.category)} flex items-center justify-center`}>
                        {(() => {
                          const category = trainingCategories.find(c => c.key === module.category);
                          if (category?.icon) {
                            const IconComponent = category.icon;
                            return <IconComponent className="w-6 h-6" />;
                          }
                          return <BookOpen className="w-6 h-6" />;
                        })()}
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(module.difficulty_level)}`}>
                          {module.difficulty_level}
                        </span>
                        <span className="text-sm text-gray-500 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {module.estimated_duration}m
                        </span>
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{module.title}</h3>
                    <p className="text-gray-600 mb-4">{module.description}</p>
                    
                    {progress && (
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                          <span>Progress</span>
                          <span>{progress.progress_percentage}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-emerald-500 to-blue-600 h-2 rounded-full transition-all"
                            style={{ width: `${progress.progress_percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-medium rounded-lg hover:from-emerald-600 hover:to-blue-700 transition-all">
                        {progress?.is_completed ? (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Review
                          </>
                        ) : (
                          <>
                            <PlayCircle className="w-4 h-4 mr-2" />
                            {progress ? 'Continue' : 'Start'}
                          </>
                        )}
                      </button>
                      
                      {progress?.is_completed && (
                        <button className="text-emerald-600 font-medium text-sm hover:text-emerald-700">
                          Download Certificate
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* AI Assistant */}
        <div className="bg-white rounded-xl shadow-lg">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center">
                  <Brain className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">AI Export Assistant</h2>
                  <p className="text-gray-600">Get instant help with your export questions</p>
                </div>
              </div>
              <button
                onClick={() => setShowAIAssistant(!showAIAssistant)}
                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-medium rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Ask AI
              </button>
            </div>
            
            {showAIAssistant && (
              <div className="border-t border-gray-200 pt-4">
                <div className="flex space-x-3">
                  <input
                    type="text"
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    placeholder="Ask me anything about exporting..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  <button className="px-6 py-2 bg-gradient-to-r from-emerald-500 to-blue-600 text-white font-medium rounded-lg hover:from-emerald-600 hover:to-blue-700 transition-all">
                    Send
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
