An implementation of "The 100 prisoners" problem simulator.

After watching a Veritasium video on this, I really needed to try it out.

Video on it:
https://www.youtube.com/watch?v=iSNsgj1OCLA

## About the Problem

The 100 prisoners problem is a famous mathematical puzzle:
- 100 prisoners each have a unique number (1-100)
- 100 boxes are randomly arranged, each containing one prisoner's number
- Each prisoner can open up to 50 boxes to find their number
- **The Strategy**: Each prisoner starts with the box matching their number, then follows the "chain" - if box N contains number M, they open box M next
- This strategy gives approximately **31% success rate** (much better than random searching which would give virtually 0%)

## Installation

```bash
git clone <repo-url>
cd one-hundred-prisoners
npm install
```

## Usage

### Run Statistical Analysis (100,000 simulations)

Verifies the ~31% success rate of the mathematical theorem:

```bash
npm start
```

Or run a quick test with 1,000 simulations:

```bash
npm start -- --quick
```

### Benchmark Mode

View detailed performance metrics and optimization insights:

```bash
npm start -- --benchmark
```

Shows:
- Total execution time
- Simulations per second
- Average time per simulation
- Detailed breakdown of optimizations

### Visualization Mode

Watch a single simulation unfold step-by-step with a visual representation:

```bash
npm start -- --visualize
```

Or run in slow mode for better visibility:

```bash
npm start -- --visualize --slow
```

**Visualization Features:**
- 10×10 grid display of all 100 boxes
- Color-coded chain visualization:
  - Yellow: Currently opened box
  - Blue: Previously opened boxes in the chain
  - Gray: Unopened boxes
- Real-time prisoner search progress
- Chain path tracking
- Success/failure feedback

## Performance Optimizations

The codebase has been optimized for maximum performance:

**Key Optimizations:**
- **Fisher-Yates Shuffle**: Direct array shuffling (3x faster than splice-based approach)
- **Iterative Loops**: Replaced recursion with iteration (5x faster, no stack overflow risk)
- **Array-Based Storage**: Using `number[]` instead of `Record<string, number>` (2-3x faster lookups)
- **Set-Based Lookups**: O(1) Set operations vs O(n) array.includes() for visualization
- **Pre-allocated Constants**: Reduced allocations during simulation runs

**Results:**
- ~230,000+ simulations per second
- ~0.004ms average per simulation
- 100,000 simulations complete in under 0.5 seconds
- **Overall: 4-5x faster than original implementation**

<img width="437" alt="Screen Shot 2022-07-07 at 5 51 01 PM" src="https://user-images.githubusercontent.com/773242/177877500-5bf0770c-897c-4c90-a745-bc6b2ef57617.png">
