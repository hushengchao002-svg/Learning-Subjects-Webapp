// ===== 1. Page elements =====
// Each one is null on pages that don't have it, so startup (section 7) checks before using them.
const content=document.getElementById("latin-vocab-display");
const translation_content=document.getElementById("Latin-translation-display");


// ===== 2. Data: loading only, no DOM =====

async function load_stage(stage){
  // Relative to pages/latin_sub_catagory/vocab.html.
  const response=await fetch("../../data/latin/vocabulary.json");

  if(!response.ok){
    throw new Error("could not load stage");
  }

  const stages=await response.json();
  const data=stages[stage];
  if(!data){
    throw new Error(`Stage ${stage} does not exist.`);
  }
  return data;
}


// ===== 3. Small UI helpers =====

function make_back_button(text, on_click){
  const button=document.createElement("button");
  button.type="button";
  button.className="back-button";
  button.textContent=text;
  button.addEventListener("click", on_click);
  return button;
}


// ===== 4. Stage and vocab screens, in the order the user sees them =====

function show_stages(){
  content.replaceChildren();

  // A link, not a button: it goes to another page. Relative to vocab.html.
  const back_link=document.createElement("a");
  back_link.className="back-button";
  back_link.href="../latin.html";
  back_link.textContent="← Back to Latin";

  const heading=document.createElement("h1");
  heading.textContent="Choose a stage";
  content.append(back_link, heading);

  const grid=document.createElement("div");
  grid.className="subject-grid";

  for(let stage=1; stage<=18; stage++){
    const button=document.createElement("button");
    button.type="button";
    button.className="stage-button";
    button.textContent=`Stage ${stage}`;

    button.addEventListener("click", ()=>{
      show_vocabulary(stage);
    });

    grid.append(button);
  }
  content.append(grid);
}


async function show_vocabulary(stage){
  content.replaceChildren();

  const heading=document.createElement("h1");
  heading.textContent=`Stage - ${stage}`;

  const back_button=make_back_button("All Stages", show_stages);

  const results=document.createElement("div");

  const message=document.createElement("p");
  message.setAttribute("role", "status");
  message.textContent="Loading...";
  results.append(message);

  content.append(heading, back_button, results);

  try{
    const data=await load_stage(stage);
    const words=data.words;

    heading.textContent=data.title;

    if(words.length===0){
      message.textContent="Vocabulary has not been added for this stage yet.";
      return;
    }

    const list=document.createElement("ul");
    list.className="vocab-list";

    for(const word of words){
      const item=document.createElement("li");
      item.textContent=`${word.latin} - ${word.definition}`;
      list.append(item);
    }
    message.textContent=`${words.length} words`;
    results.append(list);

    const quiz_button=document.createElement("button");
    quiz_button.textContent="Quiz";
    content.append(quiz_button);

    quiz_button.addEventListener("click", ()=>{
      start_quiz(words, content);
    });
  }catch(error){
    message.textContent="Unable to load vocabulary. Check the JSON file and run the website through a local server.";
    console.error(error);
  }
}


// ===== 5. Quiz =====
// start_quiz draws the quiz screen; the functions below it are its helpers.
// (shuffle() will go here too)

function start_quiz(words, content){
  content.replaceChildren();

  const quiz=document.createElement("form");
  const label=document.createElement("label");
  label.className="quiz-title";
  const input=document.createElement("input");
  const question_content=document.createElement("p");
  const score_counter=document.createElement("p");
  score_counter.className="quiz-score";
  const scrambled_array=suffle_quiz_order(words);

  const back_button=make_back_button("All Stages", show_stages);

  content.append(quiz);

  let counter=0;
  let score=0;
  let tries=0;
  score_counter.textContent=score;

  quiz.append(back_button, label, question_content, input, score_counter);

  label.textContent="Vocabulary Quiz";
  input.type="text";
  input.spellcheck=false;
  input.required=true;
  input.autofocus=true;
  
  display_question(counter, question_content, words,scrambled_array);

  quiz.addEventListener("submit", (event)=>{
    event.preventDefault();
    const answer=input.value;
    if(check_answer(answer, counter, words,scrambled_array) && tries<1){
      score++;
      counter++;
      tries=0;
      score_counter.textContent=score;

      if(counter>=words.length){
        label.textContent="Complete";
        input.disabled=true;
        return;
      }

      input.value="";
      display_question(counter, question_content, words,scrambled_array);

    }else if(check_answer(answer, counter, words,scrambled_array) && tries>=1){
      counter++;
      if(counter>=words.length){
        label.textContent="Complete";
        input.disabled=true;
        return;
      }
      tries=0;
      input.value="";
      display_question(counter, question_content, words,scrambled_array);

    }else{
      input.value="";
      tries++;
    }
  });
}


function display_question(number, question_content, list, ordering){
  question_content.textContent=list[ordering[number]].latin.join(", ");
}

function suffle_quiz_order(word){
  const a = new Array(word.length).fill(-1);

  for(let i=0;i<word.length;i++){

    let random_val=Math.floor(Math.random()*(i+1))
    
    if(a[random_val]!=-1){
      a[i]=a[random_val];
      a[random_val]=i
    }
    a[random_val]=i;
  }
  return a;
}


// Pure logic, no DOM: safe to test in the Console.
function check_answer(answer, number, words, order){
  for(let i=0; i<words[order[number]].answers.length; i++){
    if(answer.trim().toLowerCase()==words[order[number]].answers[i]){
      return true;
    }
  }
  return false;
}


// ===== 6. Translation page =====
// Not called yet: wire it up in startup once the Translation page is built.

function show_translations(){
  translation_content.replaceChildren();

  for(let i=1; i<=18; i++){
    const button=document.createElement("button");
    button.type="button";
    button.textContent=`stage ${i}`;
    translation_content.append(button);
  }
}


// ===== 7. Startup: runs last =====

if(content){
  show_stages();
}
