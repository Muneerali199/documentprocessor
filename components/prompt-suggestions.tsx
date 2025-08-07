"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Sparkles, TrendingUp, Clock, MapPin, User, Heart, Zap } from 'lucide-react';

interface PromptSuggestion {
  id: string;
  title: string;
  description: string;
  prompt: string;
  category: 'insurance' | 'medical' | 'emergency' | 'complex';
  tags: string[];
  icon: React.ReactNode;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface PromptSuggestionsProps {
  onSelectPrompt: (prompt: string) => void;
}

export default function PromptSuggestions({ onSelectPrompt }: PromptSuggestionsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const suggestions: PromptSuggestion[] = [
    {
      id: '1',
      title: 'Basic Insurance Claim',
      description: 'Simple orthopedic procedure claim',
      prompt: '46-year-old male, knee surgery in Pune, 3-month-old insurance policy',
      category: 'insurance',
      tags: ['orthopedic', 'surgery', 'waiting-period'],
      icon: <User className="h-4 w-4" />,
      difficulty: 'easy'
    },
    {
      id: '2',
      title: 'Cardiac Emergency',
      description: 'Emergency cardiac procedure with premium policy',
      prompt: 'Female patient, 32 years old, emergency cardiac procedure in Mumbai, premium policy active for 6 months',
      category: 'emergency',
      tags: ['cardiac', 'emergency', 'premium'],
      icon: <Heart className="h-4 w-4" />,
      difficulty: 'medium'
    },
    {
      id: '3',
      title: 'Dental Treatment',
      description: 'Routine dental care with new policy',
      prompt: 'Dental treatment for 28-year-old in Delhi, new policy purchased 1 month ago',
      category: 'medical',
      tags: ['dental', 'routine', 'new-policy'],
      icon: <Sparkles className="h-4 w-4" />,
      difficulty: 'easy'
    },
    {
      id: '4',
      title: 'Senior Citizen Surgery',
      description: 'Complex case with age considerations',
      prompt: 'Emergency surgery for 55-year-old in Bangalore, premium policy for 2 years',
      category: 'complex',
      tags: ['senior', 'emergency', 'long-term'],
      icon: <Clock className="h-4 w-4" />,
      difficulty: 'medium'
    },
    {
      id: '5',
      title: 'Maternity Claim',
      description: 'Family floater policy maternity coverage',
      prompt: 'Maternity claim for 29-year-old in Chennai, family floater policy for 18 months',
      category: 'medical',
      tags: ['maternity', 'family-floater', 'specialized'],
      icon: <Heart className="h-4 w-4" />,
      difficulty: 'medium'
    },
    {
      id: '6',
      title: 'Multi-City Treatment',
      description: 'Treatment across different tier cities',
      prompt: 'Orthopedic consultation in Mumbai, surgery planned in Pune, 45-year-old male, 8-month policy',
      category: 'complex',
      tags: ['multi-city', 'tier-coverage', 'planning'],
      icon: <MapPin className="h-4 w-4" />,
      difficulty: 'hard'
    },
    {
      id: '7',
      title: 'Pre-existing Condition',
      description: 'Complex case with medical history',
      prompt: 'Diabetic patient, 52 years old, requires cardiac stent in Hyderabad, policy active for 3 years',
      category: 'complex',
      tags: ['pre-existing', 'chronic', 'specialized'],
      icon: <TrendingUp className="h-4 w-4" />,
      difficulty: 'hard'
    },
    {
      id: '8',
      title: 'Emergency Ambulance',
      description: 'Emergency transport and treatment',
      prompt: 'Emergency ambulance and treatment for 35-year-old accident victim in Delhi, policy 6 months old',
      category: 'emergency',
      tags: ['ambulance', 'accident', 'emergency'],
      icon: <Zap className="h-4 w-4" />,
      difficulty: 'medium'
    }
  ];

  const categories = [
    { id: 'all', name: 'All Categories', count: suggestions.length },
    { id: 'insurance', name: 'Insurance', count: suggestions.filter(s => s.category === 'insurance').length },
    { id: 'medical', name: 'Medical', count: suggestions.filter(s => s.category === 'medical').length },
    { id: 'emergency', name: 'Emergency', count: suggestions.filter(s => s.category === 'emergency').length },
    { id: 'complex', name: 'Complex', count: suggestions.filter(s => s.category === 'complex').length }
  ];

  const filteredSuggestions = selectedCategory === 'all' 
    ? suggestions 
    : suggestions.filter(s => s.category === selectedCategory);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'insurance': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'medical': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'emergency': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'complex': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  return (
    <Card className="border-2 border-dashed border-muted-foreground/25 bg-muted/30">
      <CardHeader>
        <CardTitle className="flex items-center">
          <Lightbulb className="h-5 w-5 mr-2 text-yellow-500" />
          Smart Prompt Suggestions
        </CardTitle>
        <CardDescription>
          Choose from curated examples to explore different scenarios and system capabilities
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="h-8"
            >
              {category.name}
              <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-xs">
                {category.count}
              </Badge>
            </Button>
          ))}
        </div>

        {/* Suggestions Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {filteredSuggestions.map((suggestion) => (
            <Card 
              key={suggestion.id} 
              className="cursor-pointer transition-all hover:shadow-md hover:scale-[1.02] border-muted-foreground/20 hover:border-primary/50"
              onClick={() => onSelectPrompt(suggestion.prompt)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      {suggestion.icon}
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold">
                        {suggestion.title}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {suggestion.description}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge className={getDifficultyColor(suggestion.difficulty)}>
                    {suggestion.difficulty}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg border">
                    "{suggestion.prompt}"
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {suggestion.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs h-5 px-2">
                          {tag}
                        </Badge>
                      ))}
                      {suggestion.tags.length > 2 && (
                        <Badge variant="outline" className="text-xs h-5 px-2">
                          +{suggestion.tags.length - 2}
                        </Badge>
                      )}
                    </div>
                    <Badge className={getCategoryColor(suggestion.category)}>
                      {suggestion.category}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredSuggestions.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Lightbulb className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No suggestions found for this category.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}