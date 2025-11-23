// Terminal color codes
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
};

interface SimulationOptions {
  visualize?: boolean;
  delay?: number;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const clearScreen = () => {
  console.clear();
};

const getPrisoners = () => {
  const prisoners: number[] = [];
  for (let i = 1; i <= 100; i++) {
    prisoners.push(i);
  }
  return prisoners;
};

const getRandomNumber = (max: number) => {
  return Math.floor(Math.random() * max);
};

const randomizeBoxes = (prisoners: number[]) => {
  const result: Record<string, number> = {};
  const options = [...prisoners];

  let boxNumber = 1;
  while (options.length > 0) {
    const [prisonerNumber] = options.splice(getRandomNumber(options.length), 1);
    result[boxNumber] = prisonerNumber;
    boxNumber++;
  }
  return result;
};

const displayBoxGrid = (
  boxes: Record<string, number>,
  openedBoxes: number[] = [],
  currentBox?: number,
  prisoner?: number
) => {
  console.log('\n' + colors.bright + '╔════════════════════════════════════════════════════════════════════════════╗' + colors.reset);
  console.log(colors.bright + '║                            100 PRISONERS PROBLEM                           ║' + colors.reset);
  console.log(colors.bright + '╚════════════════════════════════════════════════════════════════════════════╝' + colors.reset + '\n');

  if (prisoner) {
    console.log(colors.cyan + colors.bright + `  Prisoner #${prisoner} searching...` + colors.reset);
    console.log(colors.dim + `  Chain path: ${openedBoxes.join(' → ')}${currentBox ? ' → ' + colors.yellow + currentBox + colors.reset + colors.dim : ''}` + colors.reset + '\n');
  }

  // Display boxes in a 10x10 grid
  for (let row = 0; row < 10; row++) {
    let line = '  ';
    for (let col = 0; col < 10; col++) {
      const boxNum = row * 10 + col + 1;
      const content = boxes[boxNum];

      let boxDisplay = '';
      if (currentBox === boxNum) {
        // Currently opened box
        boxDisplay = colors.bgYellow + colors.bright + `[${String(content).padStart(2, ' ')}]` + colors.reset;
      } else if (openedBoxes.includes(boxNum)) {
        // Previously opened boxes in chain
        boxDisplay = colors.bgBlue + colors.bright + `[${String(content).padStart(2, ' ')}]` + colors.reset;
      } else {
        // Unopened box
        boxDisplay = colors.dim + `[${String(content).padStart(2, ' ')}]` + colors.reset;
      }

      line += boxDisplay + ' ';
    }
    console.log(line);
  }
  console.log();
};

const followTheChain = (
  prisoner: number,
  boxNumber: number,
  boxes: Record<string, number>,
  count = 0
): { count: number; chain: number[] } => {
  const currentCount = count + 1;
  const chain = [boxNumber];
  const openBox = boxes[boxNumber.toString()];

  if (openBox === prisoner) {
    return { count: currentCount, chain };
  }

  const result = followTheChain(prisoner, openBox, boxes, currentCount);
  return { count: result.count, chain: chain.concat(result.chain) };
};

const followTheChainVisual = async (
  prisoner: number,
  boxNumber: number,
  boxes: Record<string, number>,
  openedBoxes: number[] = [],
  delay: number = 100
): Promise<{ count: number; chain: number[] }> => {
  const currentCount = openedBoxes.length + 1;
  const newOpenedBoxes = [...openedBoxes, boxNumber];
  const openBox = boxes[boxNumber.toString()];

  clearScreen();
  displayBoxGrid(boxes, openedBoxes, boxNumber, prisoner);

  console.log(colors.cyan + `  Opening box #${boxNumber}... Found: ${openBox}` + colors.reset);

  if (currentCount <= 50) {
    console.log(colors.dim + `  Attempts: ${currentCount}/50` + colors.reset);
  } else {
    console.log(colors.red + colors.bright + `  ⚠ Attempts: ${currentCount}/50 - OVER LIMIT!` + colors.reset);
  }

  await sleep(delay);

  if (openBox === prisoner) {
    console.log('\n' + colors.green + colors.bright + `  ✓ SUCCESS! Prisoner #${prisoner} found their number in ${currentCount} attempts!` + colors.reset);
    await sleep(delay * 3);
    return { count: currentCount, chain: newOpenedBoxes };
  }

  return followTheChainVisual(prisoner, openBox, boxes, newOpenedBoxes, delay);
};

const runSimulation = (options: SimulationOptions = {}) => {
  const prisoners = getPrisoners();
  const boxes = randomizeBoxes(prisoners);

  let passCount = 0;

  for (let prisoner of prisoners) {
    const { count } = followTheChain(prisoner, prisoner, boxes, 0);

    if (count > 50) {
      if (!options.visualize) {
        console.log(`Failed on prisoner ${prisoner} with a chain of ${count}`);
        console.log(`Total passed: ${passCount}`);
      }
      return false;
    }

    passCount++;
  }
  if (!options.visualize) {
    console.log(`Total passed: ${passCount} 🎉`);
  }
  return true;
};

const runSimulationVisual = async (options: SimulationOptions = {}) => {
  const prisoners = getPrisoners();
  const boxes = randomizeBoxes(prisoners);
  const delay = options.delay || 100;

  clearScreen();
  console.log('\n' + colors.bright + colors.cyan + '═'.repeat(80) + colors.reset);
  console.log(colors.bright + colors.cyan + '  Starting new simulation...' + colors.reset);
  console.log(colors.bright + colors.cyan + '═'.repeat(80) + colors.reset + '\n');
  console.log(colors.dim + '  Strategy: Each prisoner starts with their own box number,' + colors.reset);
  console.log(colors.dim + '            then follows the chain of numbers inside each box.' + colors.reset);
  console.log(colors.dim + '  Goal: All 100 prisoners must find their number in ≤50 attempts.' + colors.reset + '\n');
  await sleep(delay * 10);

  let passCount = 0;

  for (let prisoner of prisoners) {
    const { count, chain } = await followTheChainVisual(
      prisoner,
      prisoner,
      boxes,
      [],
      delay
    );

    if (count > 50) {
      clearScreen();
      displayBoxGrid(boxes, chain, undefined, prisoner);
      console.log(colors.red + colors.bright + `  ✗ FAILED! Prisoner #${prisoner} needed ${count} attempts (limit: 50)` + colors.reset);
      console.log(colors.yellow + `  Total prisoners who succeeded: ${passCount}/100` + colors.reset);
      console.log(colors.dim + `  Chain length: ${chain.length}` + colors.reset);
      await sleep(delay * 20);
      return false;
    }

    passCount++;
  }

  clearScreen();
  console.log('\n' + colors.green + colors.bright + '═'.repeat(80) + colors.reset);
  console.log(colors.green + colors.bright + '  🎉 SUCCESS! All 100 prisoners found their numbers!' + colors.reset);
  console.log(colors.green + colors.bright + '═'.repeat(80) + colors.reset + '\n');
  console.log(colors.cyan + `  This demonstrates the ~31% success rate of the optimal strategy!` + colors.reset + '\n');
  await sleep(delay * 30);
  return true;
};

const main = async () => {
  const args = process.argv.slice(2);
  const visualMode = args.includes('--visualize') || args.includes('-v');
  const slowMode = args.includes('--slow');

  if (visualMode) {
    console.log(colors.cyan + colors.bright + '\n  100 Prisoners Problem - Visualization Mode' + colors.reset);
    console.log(colors.dim + '  Press Ctrl+C to exit\n' + colors.reset);

    const delay = slowMode ? 300 : 100;
    const result = await runSimulationVisual({ visualize: true, delay });

    clearScreen();
    if (result) {
      console.log(colors.green + colors.bright + '\n  ✓ Simulation completed successfully!' + colors.reset);
      console.log(colors.dim + '    All 100 prisoners found their numbers.\n' + colors.reset);
    } else {
      console.log(colors.red + colors.bright + '\n  ✗ Simulation failed.' + colors.reset);
      console.log(colors.dim + '    One or more prisoners exceeded the 50-attempt limit.\n' + colors.reset);
    }

    console.log(colors.cyan + '\n  About the theorem:' + colors.reset);
    console.log(colors.dim + '  The "follow your number" strategy gives approximately 31% success rate.' + colors.reset);
    console.log(colors.dim + '  Random searching would give virtually 0% success rate.' + colors.reset);
    console.log(colors.dim + '  Run without --visualize to test 100,000 simulations.\n' + colors.reset);
  } else {
    const iterations = args.includes('--quick') ? 1000 : 100000;
    console.log(`Running ${iterations} simulations to verify the mathematical theorem...`);
    console.log('This will take a moment...\n');

    const results = {
      success: 0,
      fail: 0,
    };

    for (let i = 0; i < iterations; i++) {
      if (i % 10000 === 0 && i > 0) {
        console.log(`Progress: ${i}/${iterations} simulations completed...`);
      }
      const result = runSimulation();
      results[result ? 'success' : 'fail']++;
    }

    console.log('\n' + colors.bright + '═'.repeat(60) + colors.reset);
    console.log(colors.bright + '  RESULTS' + colors.reset);
    console.log(colors.bright + '═'.repeat(60) + colors.reset);
    console.log(colors.green + `  Successes: ${results.success.toLocaleString()} (${((results.success / iterations) * 100).toFixed(2)}%)` + colors.reset);
    console.log(colors.red + `  Failures:  ${results.fail.toLocaleString()} (${((results.fail / iterations) * 100).toFixed(2)}%)` + colors.reset);
    console.log(colors.bright + '═'.repeat(60) + colors.reset);
    console.log(colors.cyan + '\n  The theoretical success rate is ~31.18%' + colors.reset);
    console.log(colors.dim + '  This strategy works due to the mathematical properties of permutation cycles.\n' + colors.reset);
  }
};

main();
