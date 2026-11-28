const content= document.getElementById('latin-vocab-display');
const translation_content=document.getElementById('Latin-translation-display');

// Quiz state: these values remember progress between button clicks.
let quizWords = [];
let currentIndex = 0;
let score = 0;
let quizStage = null;
let answered = false;
let missedWords = [];


function show_stage(){
  content.replaceChildren();

  const heading = document.createElement("h1");
  heading.textContent="Choose a stage";
  content.append(heading);

  const grid = document.createElement("div");
  grid.className = "subject-grid";

  for(let stage=1; stage<=18; stage++){
    const button=document.createElement("button");

    button.type="button";
    button.className="stage-button";
    button.textContent=`Stage ${stage}`;

    button.addEventListener("click",()=>{
      show_Vocabulary(stage);
    });

    grid.append(button);
  }
  content.append(grid);
}


async function loadStage(stage){
  // Relative to pages/latin_sub_catagory/vocab.html.
  const response= await fetch("../../data/latin/vocabulary.json");
  
  if(!response.ok){
    throw new Error(`could not load stage`);
  }

  const stages = await response.json();
  const data = stages[stage];
  if (!data) {
    throw new Error(`Stage ${stage} does not exist.`);
  }
  return data;
}


async function show_Vocabulary(stage){
  content.replaceChildren();
  
  const heading = document.createElement("h1");
  heading.textContent= `Stage - ${stage}`;

  const backButton=document.createElement("button");
  backButton.type="button";
  backButton.className="back-button";
  backButton.textContent="All Stages";
  backButton.addEventListener("click", show_stage);

  const results=document.createElement("div");

  const message=document.createElement("p");
  message.setAttribute("role", "status");
  message.textContent="Loading...";
  results.append(message);

  content.append(heading, backButton, results);

  try{
    const data=await loadStage(stage);
    const words=data.words;

    heading.textContent=data.title;

    if(words.length === 0){
      message.textContent="Vocabulary has not been added for this stage yet.";
      return
    }

    const list=document.createElement("ul");
    list.className="vocab-list";

    for(const word of words){
      const item=document.createElement("li");
      item.textContent=`${word.latin} - ${word.definition}`;
      list.append(item);
    }
    message.textContent= `${words.length} words`;
    results.append(list);

    const startButton = document.createElement("button");
    startButton.type = "button";
    startButton.textContent = "Start quiz";
    startButton.addEventListener("click", () => startQuiz(words, stage));
    results.append(startButton);
  }catch(error){
    message.textContent="Unable to load vocabulary. Check the JSON file and run the website through a local server.";
    console.error(error);
  }
}

// Start a fresh attempt using the same words already loaded for the list.
function startQuiz(words, stage) {
  if (words.length === 0) return;
  quizWords = words;
  quizStage = stage;
  currentIndex = 0;
  score = 0;
  answered = false;
  missedWords = [];
  showQuestion();
}

// Ignore capitalization and extra spaces when comparing answers.
function normalizeAnswer(value) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function showQuestion() {
  answered = false;
  const template = document.getElementById("quiz-template");
  content.replaceChildren(template.content.cloneNode(true));

  const word = quizWords[currentIndex];
  const form = document.getElementById("quiz-form");
  const input = document.getElementById("quiz-answer");
  const feedback = document.getElementById("quiz-feedback");
  const checkButton = document.getElementById("check-answer");
  const nextButton = document.getElementById("next-question");

  document.getElementById("quiz-heading").textContent = `Stage ${quizStage} quiz`;
  document.getElementById("quiz-progress").textContent =
    `Question ${currentIndex + 1} of ${quizWords.length} · Score: ${score}`;
  document.getElementById("quiz-question").textContent =
    `What does “${word.latin}” mean?`;
  document.getElementById("leave-quiz").addEventListener("click", () => {
    show_Vocabulary(quizStage);
  });

  // A form handles both pressing Enter and clicking Check answer.
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (answered) return; // Each question can earn only one point.

    const answer = normalizeAnswer(input.value);
    if (!answer) {
      feedback.textContent = "Type an answer first.";
      input.focus();
      return;
    }

    // Optional answers array supports synonyms; otherwise use definition.
    const acceptedAnswers = word.answers?.length ? word.answers : [word.definition];
    const correct = acceptedAnswers.some(value => normalizeAnswer(value) === answer);
    if (correct) {
      score++;
      feedback.textContent = "Correct!";
    } else {
      missedWords.push(word);
      feedback.textContent = `Incorrect. The answer is: ${word.definition}`;
    }

    answered = true;
    input.disabled = true;
    checkButton.disabled = true;
    nextButton.hidden = false;
    nextButton.textContent = currentIndex === quizWords.length - 1
      ? "See results" : "Next question";
    nextButton.focus();
  });

  nextButton.addEventListener("click", () => {
    if (!answered) return;
    currentIndex++;
    if (currentIndex < quizWords.length) {
      showQuestion();
    } else {
      showResults();
    }
  });
  input.focus();
}

function showResults() {
  content.replaceChildren();
  const heading = document.createElement("h1");
  heading.textContent = "Quiz complete";
  heading.tabIndex = -1;
  const summary = document.createElement("p");
  summary.textContent = `You scored ${score} out of ${quizWords.length}.`;
  content.append(heading, summary);

  if (missedWords.length > 0) {
    const reviewHeading = document.createElement("h2");
    reviewHeading.textContent = "Words to review";
    const list = document.createElement("ul");
    list.className = "vocab-list";
    for (const word of missedWords) {
      const item = document.createElement("li");
      item.textContent = `${word.latin} — ${word.definition}`;
      list.append(item);
    }
    content.append(reviewHeading, list);
  }

  const actions = document.createElement("div");
  actions.className = "quiz-actions";
  const retry = document.createElement("button");
  retry.type = "button";
  retry.textContent = "Try again";
  retry.addEventListener("click", () => startQuiz(quizWords, quizStage));
  const back = document.createElement("button");
  back.type = "button";
  back.className = "back-button";
  back.textContent = "Return to vocabulary";
  back.addEventListener("click", () => show_Vocabulary(quizStage));
  actions.append(retry, back);
  content.append(actions);
  heading.focus();
}

if (content) {
  show_stage();
}




function function_show_translations(){
    translation_content.replaceChildren();

    for(let i=1;i<=18;i++){

        let button=document.createElement('button');
        button.type="button";
        button.textContent=`stage ${i}`;

        translation_content.append(button);
    }
}


