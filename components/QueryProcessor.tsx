"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Brain, Zap, Search, Target } from 'lucide-react';

interface ProcessingStep {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'processing' | 'completed';
  progress: number;
}

interface QueryProcessorProps {
  query: string;
  onQueryChange: (query: string) => void;
  onProcess: () => void;
  isProcessing: boolean;
}

export default function QueryProcessor({ 
  query, 
  onQueryChange, 
  onProcess, 
  isProcessing 
}: QueryProcessorProps) {
  const [processingSteps] = useState<ProcessingStep[]>([
    {
      id: 'parse',
      name: 'Query Parsing',
      description: 'Extracting entities and intent from natural language',
      status: 'pending',
      progress: 0
    },
    {
      id: 'embed',
      name: 'Semantic Embedding',
      description: 'Converting query to vector representation',
      status: 'pending',
      progress: 0
    },
    {
      id: 'search',
      name: 'Document Search',
      description: 'Finding relevant clauses using semantic similarity',
      status: 'pending',
      progress: 0
    },
    {
      id: 'evaluate',
      name: 'Decision Evaluation',
      description: 'Applying business logic to make final decision',
      status: 'pending',
      progress: 0
    }
  ]);

  const exampleQueries = [
    "46-year-old male, knee surgery in Pune, 3-month-old insurance policy",
    "Female patient, 32 years old, cardiac procedure in Mumbai, policy active for 6 months",
    "Dental treatment for 28-year-old in Delhi, new policy purchased 1 month ago",
    "Emergency surgery for 55-year-old in Bangalore, premium policy for 2 years",
    "Maternity claim for 29-year-old in Chennai, family floater policy for 18 months"
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="h-5 w-5 mr-2" />
            Natural Language Query
          </CardTitle>
          <CardDescription>
            Enter your query in plain English. The system will understand context and extract relevant information.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Describe your case in natural language..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            className="min-h-[120px] resize-none"
          />
          
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              {query.length} characters
            </div>
            <Button 
              onClick={onProcess}
              disabled={!query.trim() || isProcessing}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processing...
                </>
              ) : (
                <>
                  <Zap className="h-4 w-4 mr-2" />
                  Process Query
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Processing Steps */}
      {isProcessing && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Processing Pipeline
            </CardTitle>
            <CardDescription>
              Real-time view of the LLM processing pipeline
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {processingSteps.map((step, index) => (
                <div key={step.id} className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {step.status === 'completed' ? (
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <div className="w-4 h-4 bg-green-600 rounded-full"></div>
                      </div>
                    ) : step.status === 'processing' ? (
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      </div>
                    ) : (
                      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                        <div className="w-4 h-4 bg-gray-400 rounded-full"></div>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-gray-900">{step.name}</h4>
                      <Badge 
                        variant={step.status === 'completed' ? 'default' : 'secondary'}
                        className={
                          step.status === 'completed' 
                            ? 'bg-green-100 text-green-800' 
                            : step.status === 'processing'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-600'
                        }
                      >
                        {step.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{step.description}</p>
                    {step.status === 'processing' && (
                      <Progress value={step.progress} className="h-2" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Example Queries */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Search className="h-5 w-5 mr-2" />
            Example Queries
          </CardTitle>
          <CardDescription>
            Click on any example to try it out
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {exampleQueries.map((example, index) => (
              <Button
                key={index}
                variant="outline"
                className="text-left h-auto p-4 justify-start hover:bg-blue-50 hover:border-blue-200"
                onClick={() => onQueryChange(example)}
              >
                <div className="text-sm text-gray-700">{example}</div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}