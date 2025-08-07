// Query processing and LLM integration utilities

export interface ParsedQuery {
  age?: number;
  procedure?: string;
  location?: string;
  policyDuration?: string;
  gender?: string;
  urgency?: 'emergency' | 'routine';
  policyType?: string;
  [key: string]: any;
}

export interface ProcessingResult {
  decision: 'approved' | 'rejected' | 'pending';
  amount?: number;
  justification: string;
  parsedQuery: ParsedQuery;
  relevantClauses: Array<{
    clauseId: string;
    content: string;
    source: string;
    relevanceScore: number;
  }>;
  confidence: number;
  processingTime: number;
  tokensUsed?: number;
}

export class QueryProcessor {
  private static instance: QueryProcessor;

  static getInstance(): QueryProcessor {
    if (!QueryProcessor.instance) {
      QueryProcessor.instance = new QueryProcessor();
    }
    return QueryProcessor.instance;
  }

  async processQuery(query: string): Promise<ProcessingResult> {
    const startTime = Date.now();
    
    try {
      // Step 1: Parse the natural language query
      const parsedQuery = await this.parseQuery(query);
      
      // Step 2: Search for relevant document clauses
      const relevantClauses = await this.findRelevantClauses(query, parsedQuery);
      
      // Step 3: Make decision based on clauses and parsed information
      const decision = await this.makeDecision(parsedQuery, relevantClauses);
      
      const processingTime = Date.now() - startTime;
      
      return {
        ...decision,
        parsedQuery,
        relevantClauses,
        processingTime
      };
    } catch (error) {
      console.error('Query processing error:', error);
      throw new Error('Failed to process query');
    }
  }

  private async parseQuery(query: string): Promise<ParsedQuery> {
    // In a real implementation, this would use:
    // - Named Entity Recognition (NER)
    // - Intent classification
    // - LLM-based parsing (OpenAI, Anthropic, etc.)
    
    const parsed: ParsedQuery = {};
    const lowerQuery = query.toLowerCase();
    
    // Extract age
    const ageMatch = query.match(/(\d+)[-\s]*year[-\s]*old/i);
    if (ageMatch) {
      parsed.age = parseInt(ageMatch[1]);
    }
    
    // Extract gender
    if (lowerQuery.includes('male') && !lowerQuery.includes('female')) {
      parsed.gender = 'male';
    } else if (lowerQuery.includes('female')) {
      parsed.gender = 'female';
    }
    
    // Extract procedure
    const procedures = [
      'knee surgery', 'cardiac procedure', 'dental treatment', 
      'emergency surgery', 'maternity', 'orthopedic', 'surgery'
    ];
    for (const procedure of procedures) {
      if (lowerQuery.includes(procedure)) {
        parsed.procedure = procedure;
        break;
      }
    }
    
    // Extract location
    const cities = ['pune', 'mumbai', 'delhi', 'bangalore', 'chennai', 'hyderabad'];
    for (const city of cities) {
      if (lowerQuery.includes(city)) {
        parsed.location = city.charAt(0).toUpperCase() + city.slice(1);
        break;
      }
    }
    
    // Extract policy duration
    const durationMatch = query.match(/(\d+)[-\s]*(month|year)s?[-\s]*old\s+(?:insurance\s+)?policy/i);
    if (durationMatch) {
      parsed.policyDuration = `${durationMatch[1]} ${durationMatch[2]}${durationMatch[1] !== '1' ? 's' : ''}`;
    }
    
    // Determine urgency
    if (lowerQuery.includes('emergency')) {
      parsed.urgency = 'emergency';
    } else {
      parsed.urgency = 'routine';
    }
    
    return parsed;
  }

  private async findRelevantClauses(query: string, parsedQuery: ParsedQuery): Promise<Array<{
    clauseId: string;
    content: string;
    source: string;
    relevanceScore: number;
  }>> {
    // In a real implementation, this would use:
    // - Vector embeddings (OpenAI embeddings, Sentence Transformers)
    // - Vector databases (Pinecone, Weaviate, Chroma)
    // - Semantic similarity search
    
    const mockClauses = [
      {
        clauseId: "ORTH-001",
        content: "Orthopedic procedures including knee surgeries are covered after 90 days waiting period for policyholders aged 18-65.",
        source: "Policy Document - Section 4.2",
        relevanceScore: 0.95
      },
      {
        clauseId: "GEO-002", 
        content: "Treatment in Tier-1 and Tier-2 cities including Pune, Mumbai, Delhi is covered at 100% of sum insured.",
        source: "Geographic Coverage - Appendix A",
        relevanceScore: 0.88
      },
      {
        clauseId: "WAIT-003",
        content: "Waiting period for pre-existing conditions is waived for policies active for more than 2 months.",
        source: "Terms & Conditions - Section 2.1",
        relevanceScore: 0.82
      },
      {
        clauseId: "AGE-004",
        content: "Individual policies are available for persons aged 18 to 65 years. Premium increases with age brackets.",
        source: "Eligibility Criteria - Section 1.3",
        relevanceScore: 0.75
      },
      {
        clauseId: "EMRG-005",
        content: "Emergency procedures are covered from day 1 of policy activation without waiting period.",
        source: "Emergency Coverage - Section 3.1",
        relevanceScore: parsedQuery.urgency === 'emergency' ? 0.90 : 0.60
      }
    ];
    
    // Filter and sort by relevance
    return mockClauses
      .filter(clause => clause.relevanceScore > 0.5)
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 5);
  }

  private async makeDecision(
    parsedQuery: ParsedQuery, 
    relevantClauses: Array<{ clauseId: string; content: string; source: string; relevanceScore: number }>
  ): Promise<{
    decision: 'approved' | 'rejected' | 'pending';
    amount?: number;
    justification: string;
    confidence: number;
  }> {
    // In a real implementation, this would use:
    // - Rule-based decision engine
    // - LLM-based reasoning (GPT-4, Claude)
    // - Business logic evaluation
    
    let decision: 'approved' | 'rejected' | 'pending' = 'pending';
    let amount: number | undefined;
    let justification = '';
    let confidence = 0.5;
    
    // Decision logic based on parsed query and clauses
    if (parsedQuery.procedure && parsedQuery.age && parsedQuery.location && parsedQuery.policyDuration) {
      const age = parsedQuery.age;
      const procedure = parsedQuery.procedure.toLowerCase();
      const location = parsedQuery.location.toLowerCase();
      const duration = parsedQuery.policyDuration;
      
      // Check age eligibility
      if (age < 18 || age > 65) {
        decision = 'rejected';
        justification = 'Age not within eligible range (18-65 years) as per policy terms.';
        confidence = 0.95;
      }
      // Check waiting period for procedures
      else if (procedure.includes('knee') || procedure.includes('orthopedic')) {
        if (duration.includes('3 month') || duration.includes('4 month') || duration.includes('6 month')) {
          decision = 'approved';
          amount = 75000;
          justification = 'Orthopedic procedure approved. Patient meets age requirements and waiting period criteria.';
          confidence = 0.92;
        } else {
          decision = 'rejected';
          justification = 'Waiting period of 90 days not met for orthopedic procedures.';
          confidence = 0.88;
        }
      }
      // Check cardiac procedures
      else if (procedure.includes('cardiac')) {
        if (duration.includes('6 month') || duration.includes('1 year') || duration.includes('2 year')) {
          decision = 'approved';
          amount = 150000;
          justification = 'Cardiac procedure approved. Patient meets all eligibility criteria including waiting period.';
          confidence = 0.90;
        } else {
          decision = 'rejected';
          justification = 'Insufficient policy duration for cardiac procedure coverage.';
          confidence = 0.85;
        }
      }
      // Emergency procedures
      else if (parsedQuery.urgency === 'emergency') {
        decision = 'approved';
        amount = 100000;
        justification = 'Emergency procedure approved. No waiting period applies for emergency treatments.';
        confidence = 0.95;
      }
      // Dental treatments
      else if (procedure.includes('dental')) {
        if (duration.includes('6 month') || duration.includes('1 year') || duration.includes('2 year')) {
          decision = 'approved';
          amount = 25000;
          justification = 'Dental treatment approved after meeting 6-month waiting period.';
          confidence = 0.80;
        } else {
          decision = 'rejected';
          justification = 'Dental treatments require 6-month waiting period.';
          confidence = 0.85;
        }
      }
      else {
        decision = 'pending';
        justification = 'Case requires manual review. Procedure type or specific conditions need clarification.';
        confidence = 0.60;
      }
      
      // Adjust amount based on location (tier-based coverage)
      if (amount && location) {
        const tier1Cities = ['mumbai', 'delhi', 'bangalore', 'chennai', 'pune'];
        const tier2Cities = ['hyderabad', 'kolkata', 'ahmedabad', 'jaipur'];
        
        if (tier1Cities.includes(location)) {
          // 100% coverage - no change
        } else if (tier2Cities.includes(location)) {
          amount = Math.floor(amount * 0.9); // 90% coverage
        } else {
          amount = Math.floor(amount * 0.8); // 80% coverage for tier-3
        }
      }
    } else {
      decision = 'pending';
      justification = 'Insufficient information provided. Please include age, procedure type, location, and policy duration.';
      confidence = 0.30;
    }
    
    return { decision, amount, justification, confidence };
  }
}

export const queryProcessor = QueryProcessor.getInstance();