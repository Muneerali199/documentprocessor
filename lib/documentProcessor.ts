// Document processing utilities for LLM-based analysis

export interface DocumentChunk {
  id: string;
  content: string;
  source: string;
  pageNumber?: number;
  chunkIndex: number;
  embedding?: number[];
}

export interface ProcessedDocument {
  id: string;
  name: string;
  chunks: DocumentChunk[];
  metadata: {
    pageCount: number;
    wordCount: number;
    extractedAt: Date;
  };
}

export class DocumentProcessor {
  private static instance: DocumentProcessor;
  private documents: Map<string, ProcessedDocument> = new Map();

  static getInstance(): DocumentProcessor {
    if (!DocumentProcessor.instance) {
      DocumentProcessor.instance = new DocumentProcessor();
    }
    return DocumentProcessor.instance;
  }

  async processDocument(file: File): Promise<ProcessedDocument> {
    const content = await this.extractText(file);
    const chunks = this.chunkDocument(content, file.name);
    
    const processedDoc: ProcessedDocument = {
      id: this.generateId(),
      name: file.name,
      chunks,
      metadata: {
        pageCount: this.estimatePageCount(content),
        wordCount: content.split(/\s+/).length,
        extractedAt: new Date()
      }
    };

    this.documents.set(processedDoc.id, processedDoc);
    return processedDoc;
  }

  private async extractText(file: File): Promise<string> {
    // In a real implementation, this would use libraries like:
    // - pdf-parse for PDFs
    // - mammoth for Word documents
    // - Simple text reading for .txt files
    
    if (file.type === 'text/plain') {
      return await file.text();
    }
    
    // Mock extraction for demo purposes
    return `
      INSURANCE POLICY DOCUMENT
      
      Section 1: Coverage Details
      This policy provides comprehensive health insurance coverage for individuals and families.
      
      Section 2: Eligibility Criteria
      - Age: 18-65 years for individual policies
      - Waiting period: 30 days for general treatments, 90 days for specific procedures
      - Pre-existing conditions: 2-year waiting period
      
      Section 3: Covered Procedures
      - Emergency treatments: Covered from day 1
      - Surgical procedures: Covered after waiting period
      - Orthopedic procedures including knee surgeries: Covered after 90 days
      - Cardiac procedures: Covered after 90 days waiting period
      - Dental treatments: Basic coverage after 6 months
      
      Section 4: Geographic Coverage
      - Tier-1 cities (Mumbai, Delhi, Bangalore, Chennai, Pune): 100% coverage
      - Tier-2 cities: 90% coverage
      - Tier-3 cities: 80% coverage
      
      Section 5: Claim Limits
      - Individual sum insured: Up to ₹10,00,000
      - Family floater: Up to ₹15,00,000
      - Room rent limit: ₹5,000 per day
      
      Section 6: Exclusions
      - Cosmetic procedures
      - Experimental treatments
      - Self-inflicted injuries
      
      Section 7: Premium and Renewal
      - Annual premium payment required
      - Grace period: 30 days
      - Policy lapses if premium not paid within grace period
    `;
  }

  private chunkDocument(content: string, source: string): DocumentChunk[] {
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const chunks: DocumentChunk[] = [];
    const chunkSize = 3; // sentences per chunk
    
    for (let i = 0; i < sentences.length; i += chunkSize) {
      const chunkContent = sentences.slice(i, i + chunkSize).join('. ').trim();
      if (chunkContent) {
        chunks.push({
          id: this.generateId(),
          content: chunkContent,
          source,
          chunkIndex: Math.floor(i / chunkSize),
          pageNumber: Math.floor(i / 10) + 1 // Rough page estimation
        });
      }
    }
    
    return chunks;
  }

  private estimatePageCount(content: string): number {
    // Rough estimation: 250 words per page
    const wordCount = content.split(/\s+/).length;
    return Math.ceil(wordCount / 250);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  getAllDocuments(): ProcessedDocument[] {
    return Array.from(this.documents.values());
  }

  getDocument(id: string): ProcessedDocument | undefined {
    return this.documents.get(id);
  }

  searchDocuments(query: string, limit: number = 10): DocumentChunk[] {
    // In a real implementation, this would use:
    // - Vector embeddings for semantic search
    // - Similarity scoring (cosine similarity)
    // - Advanced ranking algorithms
    
    const allChunks = Array.from(this.documents.values())
      .flatMap(doc => doc.chunks);
    
    // Simple keyword-based search for demo
    const queryTerms = query.toLowerCase().split(/\s+/);
    
    const scoredChunks = allChunks.map(chunk => {
      const content = chunk.content.toLowerCase();
      let score = 0;
      
      queryTerms.forEach(term => {
        const matches = (content.match(new RegExp(term, 'g')) || []).length;
        score += matches * 0.1;
        
        // Boost score for exact phrase matches
        if (content.includes(term)) {
          score += 0.2;
        }
      });
      
      return { chunk, score };
    });
    
    return scoredChunks
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.chunk);
  }
}

export const documentProcessor = DocumentProcessor.getInstance();