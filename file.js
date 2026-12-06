const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");

let currentInput = "0";
let storedValue = null;
let pendingOperator = null;
let shouldStartNewInput = false;
let errorMessage = "";

const operatorSymbols = {
    "/": "÷",
    "*": "×",
    "-": "−",
    "+": "+"
};

function formatNumber(value) {
    if (!Number.isFinite(value)) {
        return "Error";
    }

    return Number(value.toPrecision(12)).toLocaleString("en-US", {
        maximumSignificantDigits: 12
    });
}

function render() {
    display.textContent = errorMessage || formatNumber(Number(currentInput));
}

function clearCalculator() {
    currentInput = "0";
    storedValue = null;
    pendingOperator = null;
    shouldStartNewInput = false;
    errorMessage = "";
    expression.textContent = "";
    render();
}

function enterDigit(digit) {
    if (errorMessage) {
        clearCalculator();
    }

    if (shouldStartNewInput) {
        currentInput = digit;
        shouldStartNewInput = false;
    } else if (currentInput === "0") {
        currentInput = digit;
    } else if (currentInput === "-0") {
        currentInput = `-${digit}`;
    } else if (currentInput.replace("-", "").length < 15) {
        currentInput += digit;
    }

    render();
}

function enterDecimal() {
    if (errorMessage) {
        clearCalculator();
    }

    if (shouldStartNewInput) {
        currentInput = "0.";
        shouldStartNewInput = false;
    } else if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    render();
}

function calculate(left, right, operator) {
    switch (operator) {
        case "+":
            return left + right;
        case "-":
            return left - right;
        case "*":
            return left * right;
        case "/":
            return left / right;
        default:
            return right;
    }
}

function chooseOperator(operator) {
    if (errorMessage) {
        clearCalculator();
    }

    const inputValue = Number(currentInput);

    if (pendingOperator && !shouldStartNewInput) {
        const result = calculate(storedValue, inputValue, pendingOperator);

        if (!Number.isFinite(result)) {
            showError(pendingOperator === "/" ? "Cannot divide by zero" : "Result is out of range");
            return;
        }

        currentInput = String(Number(result.toPrecision(12)));
        storedValue = Number(currentInput);
    } else {
        storedValue = inputValue;
    }

    pendingOperator = operator;
    shouldStartNewInput = true;
    expression.textContent = `${formatNumber(storedValue)} ${operatorSymbols[operator]}`;
    render();
}

function showError(message) {
    errorMessage = "Error";
    expression.textContent = message;
    storedValue = null;
    pendingOperator = null;
    shouldStartNewInput = true;
    render();
}

function showResult() {
    if (errorMessage) {
        clearCalculator();
        return;
    }

    if (!pendingOperator || storedValue === null) {
        return;
    }

    const left = storedValue;
    const right = Number(currentInput);
    const operator = pendingOperator;
    const result = calculate(left, right, operator);

    if (!Number.isFinite(result)) {
        showError(operator === "/" && right === 0 ? "Cannot divide by zero" : "Result is out of range");
        return;
    }

    expression.textContent = `${formatNumber(left)} ${operatorSymbols[operator]} ${formatNumber(right)} =`;
    currentInput = String(Number(result.toPrecision(12)));
    storedValue = null;
    pendingOperator = null;
    shouldStartNewInput = true;
    render();
}

function changeSign() {
    if (errorMessage) {
        clearCalculator();
    }

    currentInput = String(Number(currentInput) * -1);
    shouldStartNewInput = false;
    render();
}

function applyPercent() {
    if (errorMessage) {
        clearCalculator();
    }

    currentInput = String(Number(currentInput) / 100);
    shouldStartNewInput = false;
    render();
}

function deleteLastDigit() {
    if (errorMessage) {
        clearCalculator();
        return;
    }

    if (shouldStartNewInput) {
        return;
    }

    currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
    if (currentInput === "-") {
        currentInput = "0";
    }
    render();
}

keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }

    if (button.dataset.digit !== undefined) {
        enterDigit(button.dataset.digit);
        return;
    }

    if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
        return;
    }

    switch (button.dataset.action) {
        case "clear":
            clearCalculator();
            break;
        case "sign":
            changeSign();
            break;
        case "percent":
            applyPercent();
            break;
        case "decimal":
            enterDecimal();
            break;
        case "backspace":
            deleteLastDigit();
            break;
        case "equals":
            showResult();
            break;
    }
});

document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
    }

    if (/^\d$/.test(event.key)) {
        enterDigit(event.key);
    } else if (event.key === ".") {
        enterDecimal();
    } else if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        showResult();
    } else if (event.key === "Backspace") {
        deleteLastDigit();
    } else if (event.key === "Escape") {
        clearCalculator();
    } else if (event.key === "%") {
        applyPercent();
    }
});

render();