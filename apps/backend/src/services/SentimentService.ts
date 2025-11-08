import { BaseService } from './BaseService';

interface SentimentResult {
  sentiment: 'positive' | 'negative' | 'neutral';
  score: number;
}

export class SentimentService extends BaseService {
  async analyzeSentiment(text: string): Promise<SentimentResult> {
    if (!text || text.trim().length === 0) {
      return { sentiment: 'neutral', score: 0.5 };
    }

    return this.getBasicSentiment(text);
  }

  private getBasicSentiment(text: string): SentimentResult {
    // Enhanced keyword lists for better sentiment detection
    const positiveWords = [
      'gain', 'gains', 'rise', 'rises', 'rising', 'up', 'bull', 'bullish',
      'profit', 'profits', 'profitable', 'growth', 'growing', 'increase', 
      'increases', 'surge', 'surges', 'rally', 'rallies', 'soar', 'soaring',
      'boom', 'strong', 'stronger', 'high', 'higher', 'beat', 'beats',
      'outperform', 'success', 'successful', 'positive', 'optimistic',
      'upgrade', 'upgraded', 'buy', 'buying', 'record', 'breakthrough'
    ];
    
    const negativeWords = [
      'loss', 'losses', 'fall', 'falls', 'falling', 'down', 'bear', 'bearish',
      'decline', 'declines', 'declining', 'drop', 'drops', 'dropping',
      'crash', 'crashes', 'plunge', 'plunges', 'sell', 'selling', 'selloff',
      'weak', 'weaker', 'low', 'lower', 'miss', 'misses', 'underperform',
      'fail', 'failure', 'negative', 'pessimistic', 'downgrade', 'downgraded',
      'concern', 'concerns', 'worry', 'worries', 'risk', 'risks', 'threat'
    ];
    
    const lowerText = text.toLowerCase();
    
    let positiveCount = 0;
    let negativeCount = 0;
    
    // Count positive words
    positiveWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      const matches = lowerText.match(regex);
      if (matches) positiveCount += matches.length;
    });
    
    // Count negative words
    negativeWords.forEach(word => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      const matches = lowerText.match(regex);
      if (matches) negativeCount += matches.length;
    });
    
    // Calculate sentiment based on word counts
    const totalWords = positiveCount + negativeCount;
    
    if (totalWords === 0) {
      return { sentiment: 'neutral', score: 0.5 };
    }
    
    const positiveRatio = positiveCount / totalWords;
    
    if (positiveCount > negativeCount) {
      const score = Math.min(0.5 + (positiveRatio * 0.4), 0.9);
      return { sentiment: 'positive', score };
    } else if (negativeCount > positiveCount) {
      const score = Math.min(0.5 + ((1 - positiveRatio) * 0.4), 0.9);
      return { sentiment: 'negative', score };
    } else {
      return { sentiment: 'neutral', score: 0.5 };
    }
  }

  async batchAnalyzeSentiment(texts: string[]): Promise<SentimentResult[]> {
    const promises = texts.map(text => this.analyzeSentiment(text));
    return Promise.all(promises);
  }
}
