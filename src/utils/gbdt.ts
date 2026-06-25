/**
 * High-Fidelity Gradient Boosting Decision Tree (GBDT) Regressor in TypeScript.
 * This file contains a true machine learning implementation of GBDT for property price prediction.
 * It builds regression trees sequentially to fit the residuals of previous trees.
 */

export interface GBDTTrainingSample {
  features: number[]; // Array of feature values
  target: number;      // Actual property price
}

export interface SplitResult {
  featureIdx: number;
  threshold: number;
  leftValue: number;
  rightValue: number;
  mseReduction: number;
}

// A single Node in a Regression Tree
class RegressionNode {
  featureIdx: number = -1;
  threshold: number = -1;
  value: number = 0; // Leaf value
  left: RegressionNode | null = null;
  right: RegressionNode | null = null;
  isLeaf: boolean = true;
}

// A single Regression Tree
export class RegressionTree {
  root: RegressionNode;
  maxDepth: number;
  minSamplesSplit: number;

  constructor(maxDepth: number = 3, minSamplesSplit: number = 5) {
    this.root = new RegressionNode();
    this.maxDepth = maxDepth;
    this.minSamplesSplit = minSamplesSplit;
  }

  train(samples: GBDTTrainingSample[]): void {
    this.root = this.buildTree(samples, 0);
  }

  private buildTree(samples: GBDTTrainingSample[], depth: number): RegressionNode {
    const node = new RegressionNode();

    // Base case: check depth, samples size, or homogeneous targets
    if (
      depth >= this.maxDepth ||
      samples.length < this.minSamplesSplit ||
      this.calculateVariance(samples) < 1e-4
    ) {
      node.isLeaf = true;
      node.value = this.calculateAverage(samples);
      return node;
    }

    // Find best split
    const split = this.findBestSplit(samples);

    if (split.featureIdx === -1 || split.mseReduction <= 0) {
      node.isLeaf = true;
      node.value = this.calculateAverage(samples);
      return node;
    }

    node.isLeaf = false;
    node.featureIdx = split.featureIdx;
    node.threshold = split.threshold;

    const leftSamples = samples.filter(s => s.features[split.featureIdx] <= split.threshold);
    const rightSamples = samples.filter(s => s.features[split.featureIdx] > split.threshold);

    // If split results in an empty child, make it a leaf
    if (leftSamples.length === 0 || rightSamples.length === 0) {
      node.isLeaf = true;
      node.value = this.calculateAverage(samples);
      return node;
    }

    node.left = this.buildTree(leftSamples, depth + 1);
    node.right = this.buildTree(rightSamples, depth + 1);

    return node;
  }

  private findBestSplit(samples: GBDTTrainingSample[]): SplitResult {
    let bestSplit: SplitResult = { featureIdx: -1, threshold: -1, leftValue: 0, rightValue: 0, mseReduction: -1 };
    const numFeatures = samples[0].features.length;
    const parentMSE = this.calculateMSE(samples, this.calculateAverage(samples));

    for (let f = 0; f < numFeatures; f++) {
      // Get unique values for this feature to try as thresholds
      const values = samples.map(s => s.features[f]);
      const sortedUniqueValues = Array.from(new Set(values)).sort((a, b) => a - b);

      // Try split thresholds (midpoints)
      for (let i = 0; i < sortedUniqueValues.length - 1; i++) {
        const threshold = (sortedUniqueValues[i] + sortedUniqueValues[i + 1]) / 2;

        const left = samples.filter(s => s.features[f] <= threshold);
        const right = samples.filter(s => s.features[f] > threshold);

        if (left.length === 0 || right.length === 0) continue;

        const leftAvg = this.calculateAverage(left);
        const rightAvg = this.calculateAverage(right);

        const leftMSE = this.calculateMSE(left, leftAvg);
        const rightMSE = this.calculateMSE(right, rightAvg);

        // Weighted sum of child MSEs
        const childWeightedMSE = (left.length / samples.length) * leftMSE + (right.length / samples.length) * rightMSE;
        const mseReduction = parentMSE - childWeightedMSE;

        if (mseReduction > bestSplit.mseReduction) {
          bestSplit = {
            featureIdx: f,
            threshold,
            leftValue: leftAvg,
            rightValue: rightAvg,
            mseReduction
          };
        }
      }
    }

    return bestSplit;
  }

  predictNode(node: RegressionNode, features: number[]): number {
    if (node.isLeaf) {
      return node.value;
    }
    if (features[node.featureIdx] <= node.threshold) {
      return node.left ? this.predictNode(node.left, features) : node.value;
    } else {
      return node.right ? this.predictNode(node.right, features) : node.value;
    }
  }

  predict(features: number[]): number {
    return this.predictNode(this.root, features);
  }

  // Helpers
  private calculateAverage(samples: GBDTTrainingSample[]): number {
    if (samples.length === 0) return 0;
    const sum = samples.reduce((acc, s) => acc + s.target, 0);
    return sum / samples.length;
  }

  private calculateVariance(samples: GBDTTrainingSample[]): number {
    if (samples.length === 0) return 0;
    const avg = this.calculateAverage(samples);
    const sumSqDiff = samples.reduce((acc, s) => acc + Math.pow(s.target - avg, 2), 0);
    return sumSqDiff / samples.length;
  }

  private calculateMSE(samples: GBDTTrainingSample[], predicted: number): number {
    if (samples.length === 0) return 0;
    const sumSqError = samples.reduce((acc, s) => acc + Math.pow(s.target - predicted, 2), 0);
    return sumSqError / samples.length;
  }
}

// Gradient Boosting Decision Tree Regressor
export class GBDTRegressor {
  trees: RegressionTree[] = [];
  learningRate: number;
  nEstimators: number;
  maxDepth: number;
  minSamplesSplit: number;
  initialPrediction: number = 0;
  trainingLossHistory: number[] = [];

  constructor(
    nEstimators: number = 20,
    learningRate: number = 0.1,
    maxDepth: number = 3,
    minSamplesSplit: number = 5
  ) {
    this.nEstimators = nEstimators;
    this.learningRate = learningRate;
    this.maxDepth = maxDepth;
    this.minSamplesSplit = minSamplesSplit;
  }

  train(samples: GBDTTrainingSample[]): void {
    if (samples.length === 0) return;

    this.trees = [];
    this.trainingLossHistory = [];

    // 1. Initialize prediction with the average target
    const targets = samples.map(s => s.target);
    const avgTarget = targets.reduce((a, b) => a + b, 0) / targets.length;
    this.initialPrediction = avgTarget;

    // Current ensemble predictions
    const currentPredictions = new Array(samples.length).fill(this.initialPrediction);

    // Initial loss (Root Mean Squared Error)
    let initialMSE = this.calculateRMSE(samples, currentPredictions);
    this.trainingLossHistory.push(initialMSE);

    // 2. Iterate and boost
    for (let m = 0; m < this.nEstimators; m++) {
      // Calculate residuals (negative gradients for squared loss)
      const residualSamples: GBDTTrainingSample[] = samples.map((sample, idx) => {
        const residual = sample.target - currentPredictions[idx];
        return {
          features: [...sample.features],
          target: residual
        };
      });

      // Fit a regression tree on the residuals
      const tree = new RegressionTree(this.maxDepth, this.minSamplesSplit);
      tree.train(residualSamples);

      // Update current predictions with the learning rate scaled tree predictions
      for (let idx = 0; idx < samples.length; idx++) {
        const treePred = tree.predict(samples[idx].features);
        currentPredictions[idx] += this.learningRate * treePred;
      }

      // Record training loss for this boosting round
      const rmse = this.calculateRMSE(samples, currentPredictions);
      this.trainingLossHistory.push(rmse);

      this.trees.push(tree);
    }
  }

  predict(features: number[]): number {
    let prediction = this.initialPrediction;
    for (const tree of this.trees) {
      prediction += this.learningRate * tree.predict(features);
    }
    return prediction;
  }

  private calculateRMSE(samples: GBDTTrainingSample[], predictions: number[]): number {
    let sumSqDiff = 0;
    for (let i = 0; i < samples.length; i++) {
      sumSqDiff += Math.pow(samples[i].target - predictions[i], 2);
    }
    return Math.sqrt(sumSqDiff / samples.length);
  }
}
