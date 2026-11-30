const display = document.getElementById("resultado");
const expressionDisplay = document.getElementById("expression");
const keypad = document.querySelector(".keypad");

let currentValue = "0";
let storedValue = null;
let operation = null;
let waitingForOperand = false;
let expression = "";

function formatNumber(value) {
    if (!Number.isFinite(value)) return "Erro";

    const formatted = Number(value.toPrecision(12)).toString();
    return formatted.length > 12
        ? value.toExponential(6).replace("+", "")
        : formatted;
}

function updateDisplay() {
    display.textContent = currentValue;
    expressionDisplay.textContent = expression;
}

function inputDigit(digit) {
    if (currentValue === "Erro" || waitingForOperand) {
        currentValue = digit;
        waitingForOperand = false;
    } else {
        currentValue = currentValue === "0" ? digit : currentValue + digit;
    }

    if (currentValue.length > 12) currentValue = currentValue.slice(0, 12);
    updateDisplay();
}

function inputDecimal() {
    if (waitingForOperand) {
        currentValue = "0.";
        waitingForOperand = false;
    } else if (!currentValue.includes(".")) {
        currentValue += ".";
    }
    updateDisplay();
}

function calculate(first, second, selectedOperation) {
    switch (selectedOperation) {
        case "+":
            return first + second;
        case "-":
            return first - second;
        case "*":
            return first * second;
        case "/":
            return second === 0 ? NaN : first / second;
        default:
            return second;
    }
}

function selectOperation(nextOperation) {
    if (currentValue === "Erro") return;

    const inputValue = parseFloat(currentValue);

    if (operation && waitingForOperand) {
        operation = nextOperation;
        expression = `${formatNumber(storedValue)} ${symbol(nextOperation)}`;
        updateDisplay();
        return;
    }

    if (storedValue === null) {
        storedValue = inputValue;
    } else if (operation) {
        const result = calculate(storedValue, inputValue, operation);
        if (!Number.isFinite(result)) {
            currentValue = "Erro";
            storedValue = null;
            operation = null;
            expression = "";
            updateDisplay();
            return;
        }
        storedValue = result;
        currentValue = formatNumber(result);
    }

    operation = nextOperation;
    waitingForOperand = true;
    expression = `${formatNumber(storedValue)} ${symbol(nextOperation)}`;
    updateDisplay();
}

function equals() {
    if (operation === null || storedValue === null) return;

    const result = calculate(storedValue, parseFloat(currentValue), operation);
    expression = `${formatNumber(storedValue)} ${symbol(operation)} ${currentValue}`;
    currentValue = Number.isFinite(result) ? formatNumber(result) : "Erro";
    storedValue = null;
    operation = null;
    waitingForOperand = true;
    updateDisplay();
}

function symbol(selectedOperation) {
    return {
        "+": "+",
        "-": "−",
        "*": "×",
        "/": "÷"
    }[selectedOperation];
}

function clear() {
    currentValue = "0";
    storedValue = null;
    operation = null;
    waitingForOperand = false;
    expression = "";
    updateOperationButtons();
    updateDisplay();
}

function toggleSign() {
    if (currentValue === "0" || currentValue === "Erro") return;
    currentValue = currentValue.startsWith("-")
        ? currentValue.slice(1)
        : `-${currentValue}`;
    updateDisplay();
}

function percent() {
    if (currentValue === "Erro") return;
    currentValue = formatNumber(parseFloat(currentValue) / 100);
    updateDisplay();
}

function updateOperationButtons(selectedOperation = null) {
    document.querySelectorAll("[data-operation]").forEach((button) => {
        button.classList.toggle("is-active", button.dataset.operation === selectedOperation);
    });
}

keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.number !== undefined) {
        inputDigit(button.dataset.number);
    } else if (button.dataset.operation !== undefined) {
        selectOperation(button.dataset.operation);
        updateOperationButtons(operation);
    } else {
        switch (button.dataset.action) {
            case "decimal":
                inputDecimal();
                break;
            case "equals":
                equals();
                updateOperationButtons();
                break;
            case "clear":
                clear();
                break;
            case "toggle-sign":
                toggleSign();
                break;
            case "percent":
                percent();
                break;
        }
    }
});

document.addEventListener("keydown", (event) => {
    if (/^[0-9]$/.test(event.key)) inputDigit(event.key);
    else if (event.key === ".") inputDecimal();
    else if (["+", "-", "*", "/"].includes(event.key)) {
        selectOperation(event.key);
        updateOperationButtons(operation);
    } else if (event.key === "Enter" || event.key === "=") {
        equals();
        updateOperationButtons();
    } else if (event.key === "Escape" || event.key === "Delete") clear();
});
