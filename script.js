document.addEventListener("DOMContentLoaded", () => {

const loginBtn = document.getElementById("login-btn");
const startExamBtn = document.getElementById("start-exam-btn");
const testSelect = document.getElementById("test-select");

const loginScreen = document.getElementById("login-screen");
const instructionScreen = document.getElementById("instruction-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("next-btn");
const markBtn = document.getElementById("mark-btn");
const paletteEl = document.getElementById("palette");

const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const analysisEl = document.getElementById("analysis");
const totalQuestionsEl = document.getElementById("total-questions");

let mockData = {};
let questions = [];

let suprAnswers = [];
let reapAnswers = [];

let marked = [];

let currentSection = "supr";
let currentQuestion = 0;

let timerInterval;
let timeLeft = 3600;

// 🔥 LOAD JSON
async function loadMock(test) {
    const res = await fetch(`mocks/${test}.json`);
    mockData = await res.json();

    totalQuestionsEl.innerText =
        mockData.supr.length + mockData.reap.length;
}

// LOGIN
loginBtn.onclick = async () => {
    const name = document.getElementById("username").value;
    if (!name) return alert("Enter Name");

    localStorage.setItem("studentName", name);

    await loadMock(testSelect.value);

    document.getElementById("candidate-name").innerText = name;

    loginScreen.classList.add("hidden");
    instructionScreen.classList.remove("hidden");
};

// START EXAM
startExamBtn.onclick = async () => {

    // 🔥 ENSURE JSON LOADED
    await loadMock(testSelect.value);

    currentSection = "supr";
    currentQuestion = 0;

    questions = mockData[currentSection];

    if (!questions || questions.length === 0) {
        alert("Questions not loaded! Check JSON.");
        return;
    }

    suprAnswers = new Array(mockData.supr.length).fill(null);
    reapAnswers = new Array(mockData.reap.length).fill(null);

    marked = new Array(questions.length).fill(false);

    timeLeft = 3600;
    timerEl.innerText = "60:00";

    instructionScreen.classList.add("hidden");
    quizScreen.classList.remove("hidden");

    createPalette();
    loadQuestion();
    startTimer();
};

// PALETTE
function createPalette() {
    paletteEl.innerHTML = "";

    questions.forEach((_, i) => {
        const btn = document.createElement("button");
        btn.innerText = i + 1;

        btn.onclick = () => {
            currentQuestion = i;
            loadQuestion();
        };

        paletteEl.appendChild(btn);
    });
}

// LOAD QUESTION
function loadQuestion() {
    const q = questions[currentQuestion];

    questionEl.innerText = q.question;
    optionsEl.innerHTML = "";

    q.options.forEach(opt => {
        const btn = document.createElement("button");
        btn.innerText = opt;

        const ansArr = currentSection === "supr" ? suprAnswers : reapAnswers;

        if (ansArr[currentQuestion] === opt) {
            btn.classList.add("selected");
        }

        btn.onclick = () => {
            ansArr[currentQuestion] = opt;

            document.querySelectorAll(".options-box button")
                .forEach(b => b.classList.remove("selected"));

            btn.classList.add("selected");
            updatePalette();
        };

        optionsEl.appendChild(btn);
    });

    updatePalette();
}

// UPDATE PALETTE
function updatePalette() {
    const btns = paletteEl.querySelectorAll("button");

    btns.forEach((btn, i) => {
        btn.className = "";

        const ansArr = currentSection === "supr" ? suprAnswers : reapAnswers;

        if (ansArr[i]) btn.classList.add("active");
        if (marked[i]) btn.classList.add("marked");
        if (i === currentQuestion) btn.classList.add("current");
    });
}

// MARK
markBtn.onclick = () => {
    marked[currentQuestion] = !marked[currentQuestion];
    updatePalette();
};

// NEXT
nextBtn.onclick = () => {
    currentQuestion++;

    if (currentQuestion < questions.length) {
        loadQuestion();
    } else {

        if (currentSection === "supr") {

            alert("SUPR Done → REAP Start");

            currentSection = "reap";
            currentQuestion = 0;

            questions = mockData.reap;
            marked = new Array(questions.length).fill(false);

            clearInterval(timerInterval);
            timeLeft = 7200;
            timerEl.innerText = "120:00";

            createPalette();
            loadQuestion();
            startTimer();

        } else {
            showResult();
        }
    }
};

// TIMER
function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(() => {

        timeLeft--;

        let m = Math.floor(timeLeft / 60);
        let s = timeLeft % 60;

        timerEl.innerText = `${m}:${s < 10 ? "0" : ""}${s}`;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            showResult();
        }

    }, 1000);
}

// RESULT
function showResult() {

    let score = 0, correct = 0, wrong = 0, skipped = 0;

    function calculate(questionsArr, answersArr) {
        questionsArr.forEach((q, i) => {
            if (!answersArr[i]) skipped++;
            else if (answersArr[i] === q.answer) {
                score++;
                correct++;
            } else {
                score -= 0.25;
                wrong++;
            }
        });
    }

    calculate(mockData.supr, suprAnswers);
    calculate(mockData.reap, reapAnswers);

    quizScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");

    scoreEl.innerText = `Score: ${score}`;
    analysisEl.innerHTML = `
        Correct: ${correct}<br>
        Wrong: ${wrong}<br>
        Skipped: ${skipped}
    `;
}

// Login DATA

let studentName = localStorage.getItem("studentName");

let resultData = {
    name: studentName,
    score: score,
    correct: correct,
    wrong: wrong,
    skipped: skipped,
    date: new Date().toLocaleString()
};

let allResults = JSON.parse(localStorage.getItem("results")) || [];

allResults.push(resultData);

localStorage.setItem("results", JSON.stringify(allResults));

});