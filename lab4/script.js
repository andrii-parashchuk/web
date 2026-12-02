
const logLines = [];
function logResult(label, value) {
  const formatted = `${label}: ${typeof value === "object" ? JSON.stringify(value) : value}`;
  console.log(formatted);
  logLines.push(formatted);
}

// Завдання 1: Іменована функція findMax(a, b) — максимальне з двох чисел
function findMax(a, b) {
  return a >= b ? a : b;
}

// Завдання 2: Функціональний вираз subtract(a, b) — віднімає b від a
const subtract = function (a, b) {
  return a - b;
};

// Завдання 3: Стрілкова функція sqrt(n) — квадратний корінь з n
const sqrt = (n) => Math.sqrt(n);

// Завдання 4: Рекурсивна функція geometricProgression(n, a, r) — сума перших n членів геометричної прогресії:
// S_n = a + a*r + a*r^2 + ... + a*r^(n-1)
function geometricProgression(n, a, r) {
  if (!Number.isInteger(n) || n <= 0) {
    return 0;
  }
  if (n === 1) {
    return a;
  }
  return a * (r ** (n - 1)) + geometricProgression(n - 1, a, r);
}

// Завдання 5: Функція-замикання createDivider(divisor) — створює дільник для переданого числа
function createDivider(divisor) {
  return function (number) {
    if (divisor === 0) {
      return NaN;
    }
    return number / divisor;
  };
}

// Завдання 6: Функція applyOperation(a, b, func) — приймає два числа та функцію для їхньої обробки
function applyOperation(a, b, func) {
  return func(a, b);
}

// Завдання 7*: Функція processSet(set, callback) — застосовує колбек до всіх елементів Set
function processSet(set, callback) {
  const results = [];
  for (const item of set) {
    results.push(callback(item));
  }
  return results;
}

// --- Перевірка роботи функцій (Варіант 2) ---
logResult("Завдання 1 | findMax(12, 27)", findMax(12, 27)); // 27
logResult("Завдання 2 | subtract(20, 8)", subtract(20, 8)); // 12
logResult("Завдання 3 | sqrt(81)", sqrt(81)); // 9
logResult("Завдання 4 | geometricProgression(4, 2, 3)", geometricProgression(4, 2, 3)); // 80

const divideByFour = createDivider(4);
logResult("Завдання 5 | createDivider(4)(20)", divideByFour(20)); // 5

const addNums = (x, y) => x + y;
const multiplyNums = (x, y) => x * y;
logResult("Завдання 6 | applyOperation(6, 4, додавання)", applyOperation(6, 4, addNums)); // 10
logResult("Завдання 6 | applyOperation(6, 4, множення)", applyOperation(6, 4, multiplyNums)); // 24

const uniqueWords = new Set(["js", "grid", "scss"]);
const uppercasedSetItems = processSet(uniqueWords, (word) => word.toUpperCase());
logResult("Завдання 7* | processSet(Set, toUpperCase)", uppercasedSetItems); // ["JS","GRID","SCSS"]

const outputEl = document.getElementById("output");
if (outputEl) {
  outputEl.textContent = logLines.join("\n");
}