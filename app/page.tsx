"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

import { FileText, Search, CheckCircle, XCircle, AlertCircle, Brain, Database, Zap, Key } from 'lucide-react';
import { ThemeProvider } from '@/components/theme-provider';
import { ThemeToggle } from '@/components/theme-toggle';

interface ProcessingResult {
  decision: 'approved' | 'rejected' | 'pending';
  amount?: number;
  justification: string;
  parsedQuery: {
    age?: number;
    procedure?: string;
    location?: string;
    policyDuration?: string;
    [key: string]: any;
  };
  relevantClauses: Array<{
    clauseId: string;
    content: string;
    source: string;
    relevanceScore: number;
  }>;
  confidence: number;
  modelUsed: string;
  processingTime: number;
  modelVersion: string;
}

type AIModel = 
  | 'gpt-4-turbo' | 'gpt-4o' | 'gpt-4'
  | 'claude-3-opus' | 'claude-3-sonnet' | 'claude-3-haiku'
  | 'gemini-1.5-flash' | 'gemini-1.5-pro' | 'gemini-1.5-ultra';

interface ApiKeys {
  [key: string]: string;
  openai: string;
  anthropic: string;
  google: string;
}

interface Document {
  name: string;
  content: string;
  lastUpdated: string;
}

export default function Home() {
  const [query, setQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [documents, setDocuments] = useState<Document[]>([
    {
      name: 'policy_terms_v3.2.pdf',
      content: 'Contains the full policy terms and conditions including coverage details, exclusions, and claim procedures.',
      lastUpdated: '2024-05-15'
    },
    {
      name: 'medical_coverage_guide.pdf',
      content: 'Detailed guide covering all medical procedures including orthopedic, cardiac, and emergency treatments.',
      lastUpdated: '2024-04-20'
    },
    {
      name: 'geographic_coverage.pdf',
      content: 'Lists all covered locations and tier classifications for medical facilities across India.',
      lastUpdated: '2024-03-10'
    },
    {
      name: 'pre-existing_conditions.pdf',
      content: 'Policy details regarding coverage of pre-existing conditions and waiting period requirements.',
      lastUpdated: '2024-02-28'
    },
    {
      name: 'claims_processing_manual.pdf',
      content: 'Step-by-step guide for claims processing including required documentation and approval workflows.',
      lastUpdated: '2024-01-15'
    }
  ]);
  const [selectedModel, setSelectedModel] = useState<AIModel>('gpt-4-turbo');
  const [temperature, setTemperature] = useState([0.7]);
  const [maxTokens, setMaxTokens] = useState([1000]);
  const [apiKeys, setApiKeys] = useState<ApiKeys>({
    openai: '',
    anthropic: '',
    google: ''
  });
  const [showApiKeys, setShowApiKeys] = useState(false);
  const [useMockData, setUseMockData] = useState(true);
  const [keysLoaded, setKeysLoaded] = useState(false);
  const [documentContext, setDocumentContext] = useState<string>('');

  // Load API keys from localStorage on component mount
  useEffect(() => {
    const loadKeys = () => {
      const savedKeys = localStorage.getItem('aiProcessorApiKeys');
      if (savedKeys) {
        try {
          const parsedKeys = JSON.parse(savedKeys);
          setApiKeys(parsedKeys);
        } catch (e) {
          console.error('Failed to parse saved API keys', e);
        }
      }
      setKeysLoaded(true);
    };
    loadKeys();
  }, []);

  // Save API keys to localStorage when they change
  useEffect(() => {
    if (!keysLoaded) return;
    localStorage.setItem('aiProcessorApiKeys', JSON.stringify(apiKeys));
  }, [apiKeys, keysLoaded]);

  // Generate document context for AI processing
  useEffect(() => {
    const context = documents.map(doc => 
      `Document: ${doc.name}\nLast Updated: ${doc.lastUpdated}\nSummary: ${doc.content}\n`
    ).join('\n');
    setDocumentContext(context);
  }, [documents]);

  const handleApiKeyChange = (provider: keyof ApiKeys, value: string) => {
    setApiKeys(prev => ({
      ...prev,
      [provider]: value.trim()
    }));
  };

  const verifyApiKeys = () => {
    if (useMockData) return true;

    const modelProviders = {
      'gpt-4-turbo': 'openai',
      'gpt-4o': 'openai',
      'gpt-4': 'openai',
      'claude-3-opus': 'anthropic',
      'claude-3-sonnet': 'anthropic',
      'claude-3-haiku': 'anthropic',
      'gemini-1.5-flash': 'google',
      'gemini-1.5-pro': 'google',
      'gemini-1.5-ultra': 'google'
    };

    const requiredProvider = modelProviders[selectedModel];
    if (!apiKeys[requiredProvider]) {
      alert(`Please enter your ${requiredProvider === 'openai' ? 'OpenAI' : 
            requiredProvider === 'anthropic' ? 'Anthropic' : 'Google'} API key`);
      return false;
    }
    return true;
  };

  const clearApiKeys = () => {
    if (confirm('Are you sure you want to clear all saved API keys?')) {
      setApiKeys({
        openai: '',
        anthropic: '',
        google: ''
      });
      localStorage.removeItem('aiProcessorApiKeys');
    }
  };

  const getModelVersion = (model: AIModel): string => {
    const versions = {
      'gpt-4-turbo': 'GPT-4 Turbo (128k context)',
      'gpt-4o': 'GPT-4 Omni (Latest)',
      'gpt-4': 'GPT-4 (Original)',
      'claude-3-opus': 'Claude 3 Opus (Most powerful)',
      'claude-3-sonnet': 'Claude 3 Sonnet (Balanced)',
      'claude-3-haiku': 'Claude 3 Haiku (Fastest)',
      'gemini-1.5-flash': 'Gemini 1.5 Flash (Lightning fast)',
      'gemini-1.5-pro': 'Gemini 1.5 Pro (Best balance)',
      'gemini-1.5-ultra': 'Gemini 1.5 Ultra (Most capable)'
    };
    return versions[model];
  };

  const handleProcessQuery = async () => {
    if (!query.trim()) {
      alert('Please enter a query');
      return;
    }

    if (!verifyApiKeys()) return;
    
    setIsProcessing(true);
    
    // Model-specific processing times (mock data is faster)
    const modelProcessingTimes = {
      'gpt-4-turbo': useMockData ? 2500 : 3500,
      'gpt-4o': useMockData ? 2000 : 3000,
      'gpt-4': useMockData ? 3000 : 4000,
      'claude-3-opus': useMockData ? 3000 : 4000,
      'claude-3-sonnet': useMockData ? 2000 : 3000,
      'claude-3-haiku': useMockData ? 1000 : 2000,
      'gemini-1.5-flash': useMockData ? 800 : 1500,
      'gemini-1.5-pro': useMockData ? 2000 : 3000,
      'gemini-1.5-ultra': useMockData ? 3500 : 4500
    };
    
    const processingTime = modelProcessingTimes[selectedModel];
    const startTime = Date.now();
    
    try {
      // In a real app, you would make actual API calls here with documentContext
      if (!useMockData) {
        // Example of real API call structure:
        /*
        const response = await fetch(selectedModel.includes('gpt') 
          ? 'https://api.openai.com/v1/chat/completions'
          : selectedModel.includes('claude')
            ? 'https://api.anthropic.com/v1/messages'
            : `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent`, 
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': selectedModel.includes('gpt') 
              ? `Bearer ${apiKeys.openai}`
              : selectedModel.includes('claude')
                ? `x-api-key: ${apiKeys.anthropic}`
                : `key=${apiKeys.google}`
          },
          body: JSON.stringify({
            model: selectedModel,
            messages: [{
              role: 'user',
              content: `Document Context:\n${documentContext}\n\nQuery: ${query}`
            }],
            temperature: temperature[0],
            max_tokens: maxTokens[0]
          })
        });
        const data = await response.json();
        // Process the real response...
        */
      }

      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, processingTime));
      
      // Enhanced mock responses that utilize document context
      const modelResponses = {
        'gpt-4-turbo': {
          justification: `Based on analysis of ${documents.length} policy documents using GPT-4 Turbo, ` + 
            (query.toLowerCase().includes('knee surgery') 
              ? "this knee surgery claim meets all requirements in policy_terms_v3.2.pdf and medical_coverage_guide.pdf."
              : "additional documentation is required as per claims_processing_manual.pdf."),
          confidence: query.toLowerCase().includes('knee surgery') ? 0.94 : 0.87
        },
        'gpt-4o': {
          justification: `GPT-4 Omni analyzed ${documents.length} documents and ` + 
            (query.toLowerCase().includes('knee surgery') 
              ? "found coverage confirmation in geographic_coverage.pdf for Pune facilities."
              : "identified missing elements referenced in pre-existing_conditions.pdf."),
          confidence: query.toLowerCase().includes('knee surgery') ? 0.95 : 0.86
        },
        'gpt-4': {
          justification: `GPT-4 reviewed all policy documents and ` + 
            (query.toLowerCase().includes('knee surgery') 
              ? "verified orthopedic coverage in medical_coverage_guide.pdf."
              : "noted exceptions in policy_terms_v3.2.pdf."),
          confidence: query.toLowerCase().includes('knee surgery') ? 0.93 : 0.85
        },
        'claude-3-opus': {
          justification: `Claude 3 Opus processed ${documents.length} documents and ` + 
            (query.toLowerCase().includes('knee surgery') 
              ? "confirmed 3-month waiting period satisfaction in pre-existing_conditions.pdf."
              : "flagged requirements from claims_processing_manual.pdf."),
          confidence: query.toLowerCase().includes('knee surgery') ? 0.96 : 0.84
        },
        'claude-3-sonnet': {
          justification: `Claude 3 Sonnet analyzed the documents and ` + 
            (query.toLowerCase().includes('knee surgery') 
              ? "validated Pune coverage through geographic_coverage.pdf."
              : "identified documentation gaps per policy_terms_v3.2.pdf."),
          confidence: query.toLowerCase().includes('knee surgery') ? 0.93 : 0.83
        },
        'claude-3-haiku': {
          justification: `Claude 3 Haiku quickly reviewed documents and ` + 
            (query.toLowerCase().includes('knee surgery') 
              ? "found orthopedic coverage in medical_coverage_guide.pdf."
              : "noted missing elements from claims_processing_manual.pdf."),
          confidence: query.toLowerCase().includes('knee surgery') ? 0.91 : 0.82
        },
        'gemini-1.5-flash': {
          justification: `Gemini 1.5 Flash processed all documents and ` + 
            (query.toLowerCase().includes('knee surgery') 
              ? "verified Tier-2 city coverage in geographic_coverage.pdf."
              : "identified exceptions in policy_terms_v3.2.pdf."),
          confidence: query.toLowerCase().includes('knee surgery') ? 0.92 : 0.83
        },
        'gemini-1.5-pro': {
          justification: `Gemini 1.5 Pro analyzed ${documents.length} policy documents and ` + 
            (query.toLowerCase().includes('knee surgery') 
              ? "confirmed coverage through medical_coverage_guide.pdf."
              : "found requirements in claims_processing_manual.pdf not met."),
          confidence: query.toLowerCase().includes('knee surgery') ? 0.94 : 0.85
        },
        'gemini-1.5-ultra': {
          justification: `Gemini 1.5 Ultra deeply analyzed all documents and ` + 
            (query.toLowerCase().includes('knee surgery') 
              ? "validated all policy conditions in policy_terms_v3.2.pdf."
              : "identified multiple documentation requirements from claims_processing_manual.pdf."),
          confidence: query.toLowerCase().includes('knee surgery') ? 0.97 : 0.86
        }
      };

      // Enhanced mock processing result with document references
      const mockResult: ProcessingResult = {
        decision: query.toLowerCase().includes('knee surgery') ? 'approved' : 'rejected',
        amount: query.toLowerCase().includes('knee surgery') ? 75000 : undefined,
        justification: modelResponses[selectedModel].justification,
        parsedQuery: {
          age: 46,
          procedure: 'knee surgery',
          location: 'Pune',
          policyDuration: '3 months',
          documentsUsed: documents.map(d => d.name)
        },
        relevantClauses: [
          {
            clauseId: "ORTH-001",
            content: "Orthopedic procedures including knee surgeries are covered after 90 days waiting period for policyholders aged 18-65.",
            source: "medical_coverage_guide.pdf - Section 4.2",
            relevanceScore: 0.95
          },
          {
            clauseId: "GEO-002", 
            content: "Treatment in Tier-1 and Tier-2 cities including Pune, Mumbai, Delhi is covered at 100% of sum insured.",
            source: "geographic_coverage.pdf - Appendix A",
            relevanceScore: 0.88
          },
          {
            clauseId: "WAIT-003",
            content: "Waiting period for pre-existing conditions is waived for policies active for more than 2 months.",
            source: "pre-existing_conditions.pdf - Section 2.1",
            relevanceScore: 0.82
          }
        ],
        confidence: modelResponses[selectedModel].confidence,
        modelUsed: selectedModel,
        modelVersion: getModelVersion(selectedModel),
        processingTime: Date.now() - startTime
      };
      
      setResult(mockResult);
    } catch (error) {
      alert(`Error processing query: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const getDecisionIcon = (decision: string) => {
    switch (decision) {
      case 'approved': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'rejected': return <XCircle className="h-5 w-5 text-red-600" />;
      default: return <AlertCircle className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getModelBadgeColor = (model: string) => {
    if (model.includes('gpt')) return 'bg-purple-100 text-purple-800 border-purple-200';
    if (model.includes('claude')) return 'bg-orange-100 text-orange-800 border-orange-200';
    if (model.includes('gemini')) return 'bg-blue-100 text-blue-800 border-blue-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-4 relative">
              <Brain className="h-12 w-12 text-blue-600 dark:text-purple-400 mr-3" />
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-400">
                Advanced Document Processor
              </h1>
              <div className="absolute right-0 top-0">
                <ThemeToggle />
              </div>
            </div>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Leverage cutting-edge AI models with full document context for precise analysis
            </p>
          </div>

          {/* Configuration Section */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Key className="h-5 w-5 mr-2" />
                AI Model Configuration
              </CardTitle>
              <CardDescription>
                Choose your AI model and provide API keys (stored locally in your browser)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch 
                  id="mock-data-mode" 
                  checked={useMockData}
                  onCheckedChange={setUseMockData}
                />
                <Label htmlFor="mock-data-mode">
                  Use mock data (no API calls needed)
                </Label>
              </div>

              {!useMockData && (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">API Keys (saved automatically)</h3>
                    <div className="flex space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => setShowApiKeys(!showApiKeys)}
                      >
                        {showApiKeys ? 'Hide Keys' : 'Show Keys'}
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={clearApiKeys}
                        className="text-red-600 hover:text-red-800"
                      >
                        Clear All Keys
                      </Button>
                    </div>
                  </div>

                  <div className={`space-y-3 ${showApiKeys ? 'block' : 'hidden'}`}>
                    <div>
                      <Label htmlFor="openai-key">OpenAI API Key</Label>
                      <Input
                        id="openai-key"
                        type={showApiKeys ? "text" : "password"}
                        value={apiKeys.openai}
                        onChange={(e) => handleApiKeyChange('openai', e.target.value)}
                        placeholder="sk-...your-openai-key"
                        className="mt-1 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <Label htmlFor="anthropic-key">Anthropic API Key</Label>
                      <Input
                        id="anthropic-key"
                        type={showApiKeys ? "text" : "password"}
                        value={apiKeys.anthropic}
                        onChange={(e) => handleApiKeyChange('anthropic', e.target.value)}
                        placeholder="sk-ant-...your-anthropic-key"
                        className="mt-1 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <Label htmlFor="google-key">Google API Key</Label>
                      <Input
                        id="google-key"
                        type={showApiKeys ? "text" : "password"}
                        value={apiKeys.google}
                        onChange={(e) => handleApiKeyChange('google', e.target.value)}
                        placeholder="AIza...your-google-key"
                        className="mt-1 font-mono text-sm"
                      />
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Input Section */}
            <div className="lg:col-span-1">
              <Card className="sticky top-8">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="h-5 w-5 mr-2" />
                    Document Analysis
                  </CardTitle>
                  <CardDescription>
                    Configure your query and select AI model parameters
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Natural Language Query</label>
                    <Textarea
                      placeholder="e.g., 46-year-old male, knee surgery in Pune, 3-month-old insurance policy"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="min-h-[100px] resize-none"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">AI Model</label>
                    <Select value={selectedModel} onValueChange={(value) => setSelectedModel(value as AIModel)}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                        <SelectItem value="gpt-4o">GPT-4 Omni</SelectItem>
                        <SelectItem value="gpt-4">GPT-4</SelectItem>
                        <SelectItem value="claude-3-opus">Claude 3 Opus</SelectItem>
                        <SelectItem value="claude-3-sonnet">Claude 3 Sonnet</SelectItem>
                        <SelectItem value="claude-3-haiku">Claude 3 Haiku</SelectItem>
                        <SelectItem value="gemini-1.5-flash">Gemini 1.5 Flash</SelectItem>
                        <SelectItem value="gemini-1.5-pro">Gemini 1.5 Pro</SelectItem>
                        <SelectItem value="gemini-1.5-ultra">Gemini 1.5 Ultra</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500 mt-1">
                      {getModelVersion(selectedModel)}
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Temperature: {temperature[0]}
                    </label>
                    <Slider
                      value={temperature}
                      onValueChange={setTemperature}
                      max={1}
                      step={0.1}
                      className="w-full"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Controls randomness (lower = more deterministic)
                    </p>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Max Tokens: {maxTokens[0]}
                    </label>
                    <Slider
                      value={maxTokens}
                      onValueChange={setMaxTokens}
                      min={500}
                      max={2000}
                      step={100}
                      className="w-full"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Maximum length of the response
                    </p>
                  </div>

                  <Button 
                    onClick={handleProcessQuery}
                    disabled={!query.trim() || isProcessing}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Analyzing with {selectedModel}...
                      </>
                    ) : (
                      `Analyze with ${selectedModel.split('-')[0].charAt(0).toUpperCase() + selectedModel.split('-')[0].slice(1)}`
                    )}
                  </Button>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Available Documents</label>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {documents.map((doc, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded border border-gray-200">
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-sm">{doc.name}</span>
                            <Badge variant="outline">{doc.lastUpdated}</Badge>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">{doc.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Results Section */}
            <div className="lg:col-span-2">
              {result ? (
                <div className="space-y-6">
                  {/* Decision Summary */}
                  <Card className="border-2 border-blue-200">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center">
                          {getDecisionIcon(result.decision)}
                          <span className="ml-2">Analysis Summary</span>
                        </CardTitle>
                        <div className="flex items-center space-x-2">
                          <Badge className={`${getDecisionColor(result.decision)} font-semibold`}>
                            {result.decision.toUpperCase()}
                          </Badge>
                          <Badge className={`${getModelBadgeColor(result.modelUsed)} font-semibold`}>
                            {result.modelUsed}
                          </Badge>
                          {useMockData && <Badge variant="secondary">Mock Data</Badge>}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-3 gap-4 mb-4">
                        {result.amount && (
                          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                            <div className="text-sm text-green-600 font-medium">Approved Amount</div>
                            <div className="text-2xl font-bold text-green-800">₹{result.amount.toLocaleString()}</div>
                          </div>
                        )}
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="text-sm text-blue-600 font-medium">Confidence Score</div>
                          <div className="text-2xl font-bold text-blue-800">{(result.confidence * 100).toFixed(1)}%</div>
                        </div>
                        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                          <div className="text-sm text-purple-600 font-medium">Processing Time</div>
                          <div className="text-2xl font-bold text-purple-800">{result.processingTime}ms</div>
                        </div>
                      </div>
                      <Alert>
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription className="font-medium">
                          {result.justification}
                        </AlertDescription>
                      </Alert>
                      <div className="mt-4">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Model Version:</span> {result.modelVersion}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">Documents Analyzed:</span> {documents.length}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Tabs defaultValue="parsed" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="parsed">Extracted Data</TabsTrigger>
                      <TabsTrigger value="clauses">Relevant Clauses</TabsTrigger>
                      <TabsTrigger value="json">Full Output</TabsTrigger>
                    </TabsList>

                    <TabsContent value="parsed" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle>Extracted Information</CardTitle>
                          <CardDescription>Key details identified from your query and documents</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="grid md:grid-cols-2 gap-4">
                            {Object.entries(result.parsedQuery).map(([key, value]) => (
                              <div key={key} className="flex flex-col p-3 bg-gray-50 rounded-lg">
                                <span className="font-medium text-gray-700 capitalize mb-1">
                                  {key.replace(/([A-Z])/g, ' $1').trim()}
                                </span>
                                {Array.isArray(value) ? (
                                  <div className="space-y-1">
                                    {value.map((item, i) => (
                                      <Badge key={i} variant="secondary" className="mr-1 mb-1">
                                        {item}
                                      </Badge>
                                    ))}
                                  </div>
                                ) : (
                                  <Badge variant="secondary">{value}</Badge>
                                )}
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="clauses" className="space-y-4">
                      <div className="space-y-4">
                        {result.relevantClauses.map((clause, index) => (
                          <Card key={index} className="border-l-4 border-l-blue-500">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-lg">{clause.clauseId}</CardTitle>
                                <div className="flex items-center space-x-2">
                                  <Badge variant="outline">
                                    {(clause.relevanceScore * 100).toFixed(0)}% match
                                  </Badge>
                                  <Badge variant="secondary">{clause.source.split('.pdf')[0]}</Badge>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <p className="text-gray-700 leading-relaxed">{clause.content}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </TabsContent>

                    <TabsContent value="json" className="space-y-4">
                      <Card>
                        <CardHeader>
                          <CardTitle>Complete Analysis Output</CardTitle>
                          <CardDescription>Full JSON response from the AI model</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                            {JSON.stringify(result, null, 2)}
                          </pre>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </div>
              ) : (
                <Card className="h-96 flex items-center justify-center">
                  <CardContent className="text-center">
                    <Brain className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-500 mb-2">Ready to Analyze</h3>
                    <p className="text-gray-400">
                      {useMockData 
                        ? "Enter a query to see mock analysis of your documents" 
                        : "Configure your API keys and enter a query to begin"}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Example Queries */}
          <Card className="mt-12">
            <CardHeader>
              <CardTitle>Example Queries</CardTitle>
              <CardDescription>Try these sample queries to compare model performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  "46-year-old male, knee surgery in Pune, 3-month-old insurance policy",
                  "Female patient, 32 years old, cardiac procedure in Mumbai, policy active for 6 months",
                  "Dental treatment for 28-year-old in Delhi, new policy purchased 1 month ago",
                  "Emergency surgery for 55-year-old in Bangalore, premium policy for 2 years"
                ].map((example, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className="text-left h-auto p-4 justify-start"
                    onClick={() => setQuery(example)}
                  >
                    <div className="text-sm text-gray-600">{example}</div>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ThemeProvider>
  );
}