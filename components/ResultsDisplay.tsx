"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, XCircle, AlertCircle, FileText, Code, Brain } from 'lucide-react';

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
  processingTime?: number;
  tokensUsed?: number;
}

interface ResultsDisplayProps {
  result: ProcessingResult;
}

export default function ResultsDisplay({ result }: ResultsDisplayProps) {
  const getDecisionIcon = (decision: string) => {
    switch (decision) {
      case 'approved': return <CheckCircle className="h-6 w-6 text-green-600" />;
      case 'rejected': return <XCircle className="h-6 w-6 text-red-600" />;
      default: return <AlertCircle className="h-6 w-6 text-yellow-600" />;
    }
  };

  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Decision Summary Card */}
      <Card className="border-2 border-blue-200 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center text-xl">
              {getDecisionIcon(result.decision)}
              <span className="ml-3">Decision Summary</span>
            </CardTitle>
            <Badge className={`${getDecisionColor(result.decision)} font-semibold text-sm px-3 py-1`}>
              {result.decision.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            {result.amount && (
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="text-sm text-green-600 font-medium mb-1">Approved Amount</div>
                <div className="text-2xl font-bold text-green-800">₹{result.amount.toLocaleString()}</div>
              </div>
            )}
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-sm text-blue-600 font-medium mb-1">Confidence Score</div>
              <div className={`text-2xl font-bold ${getConfidenceColor(result.confidence)}`}>
                {(result.confidence * 100).toFixed(1)}%
              </div>
              <Progress value={result.confidence * 100} className="mt-2 h-2" />
            </div>
            {result.processingTime && (
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="text-sm text-purple-600 font-medium mb-1">Processing Time</div>
                <div className="text-2xl font-bold text-purple-800">{result.processingTime}ms</div>
              </div>
            )}
          </div>
          
          <Alert className="border-blue-200 bg-blue-50">
            <Brain className="h-4 w-4" />
            <AlertDescription className="font-medium text-blue-800">
              <strong>Justification:</strong> {result.justification}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Detailed Results Tabs */}
      <Tabs defaultValue="parsed" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="parsed" className="flex items-center">
            <Brain className="h-4 w-4 mr-2" />
            Parsed Query
          </TabsTrigger>
          <TabsTrigger value="clauses" className="flex items-center">
            <FileText className="h-4 w-4 mr-2" />
            Relevant Clauses
          </TabsTrigger>
          <TabsTrigger value="json" className="flex items-center">
            <Code className="h-4 w-4 mr-2" />
            JSON Output
          </TabsTrigger>
        </TabsList>

        <TabsContent value="parsed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Extracted Information</CardTitle>
              <CardDescription>Key details identified and structured from your natural language query</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {Object.entries(result.parsedQuery).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border">
                    <span className="font-medium text-gray-700 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                    </span>
                    <Badge variant="secondary" className="font-semibold">
                      {value?.toString()}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clauses" className="space-y-4">
          <div className="space-y-4">
            {result.relevantClauses.map((clause, index) => (
              <Card key={index} className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold">{clause.clauseId}</CardTitle>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="font-medium">
                        {(clause.relevanceScore * 100).toFixed(0)}% match
                      </Badge>
                      <div className="w-16">
                        <Progress value={clause.relevanceScore * 100} className="h-2" />
                      </div>
                    </div>
                  </div>
                  <CardDescription className="font-medium text-blue-600">{clause.source}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-lg border">
                    {clause.content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="json" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Structured JSON Response</CardTitle>
              <CardDescription>Complete system output in machine-readable JSON format</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <pre className="bg-gray-900 text-green-400 p-6 rounded-lg overflow-x-auto text-sm leading-relaxed">
                  {JSON.stringify(result, null, 2)}
                </pre>
                <div className="absolute top-4 right-4">
                  <Badge variant="secondary" className="bg-gray-800 text-gray-300">
                    JSON
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}