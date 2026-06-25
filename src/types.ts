export interface Locality {
  id: string;
  name: string;
  city: string;
  avgPricePerSqFt: number;
  metroProximity: number; // in miles (distance to nearest station)
  schoolRating: number; // scale 1-10
  hospitalRating: number; // scale 1-10
  crimeRate: number; // incidents per 1000 residents per year
  futureProjectsCount: number; // number of planned infrastructure projects
  historicalTrend: number[]; // avg price/sqft over the last 5 years
  latitude: number; // relative map coordinate y (0-100) or lat
  longitude: number; // relative map coordinate x (0-100) or lng
  description: string;
  futureProjects: {
    name: string;
    type: 'metro' | 'highway' | 'park' | 'commercial' | 'hospital' | 'school';
    year: number;
    impactScore: number; // 1-10 scale
  }[];
}

export interface TransactionRecord {
  id: string;
  localityId: string;
  sqFt: number;
  bedrooms: number;
  bathrooms: number;
  price: number;
  yearBuilt: number;
  metroProximity: number;
  schoolRating: number;
  crimeRate: number;
  futureProjectsCount: number;
  pricePerSqFt: number;
  transactionYear: number;
}

export interface PropertyListingInput {
  localityId: string;
  sqFt: number;
  bedrooms: number;
  bathrooms: number;
  askingPrice: number;
  yearBuilt: number;
}

export interface DealScoreResult {
  askingPrice: number;
  predictedValue: number;
  differencePercent: number;
  score: 'undervalued' | 'fairly_priced' | 'overpriced';
  scoreColor: string;
  rentalYield: number;
  ratingStars: number; // 1 to 5 stars deal quality
  details: string;
}

export interface AppreciationProjections {
  year1: number;
  year3: number;
  year5: number;
  compoundedGrowthRate: number;
  contributingFactors: {
    factor: string;
    impact: 'positive' | 'neutral' | 'negative';
    description: string;
  }[];
}

export interface InvestmentProjections {
  purchasePrice: number;
  downPayment: number;
  loanAmount: number;
  monthlyMortgage: number;
  monthlyRent: number;
  rentalYield: number;
  projections: {
    year: number;
    propertyValue: number;
    outstandingLoan: number;
    cumulativeRent: number;
    cumulativeExpenses: number;
    netEquity: number;
    roi: number; // ROI %
  }[];
}

export interface PredictionResult {
  predictedPrice: number;
  predictedPricePerSqFt: number;
  confidenceInterval: [number, number];
  modelMetrics: {
    mse: number;
    rmse: number;
    iterations: number;
    learningRate: number;
  };
}
