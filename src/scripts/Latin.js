const content= document.getElementById('latin-vocab-display');
const translation_content=document.getElementById('Latin-translation-display');
const button_text=document.getElementById("button-counter");
const counting_button=document.getElementById("counting-button");


function show_stage(){
  content.replaceChildren();

  // A link, not a button: it goes to another page. Relative to vocab.html.
  const back_link=document.createElement("a");
  back_link.className="back-button";
  back_link.href="../latin.html";
  back_link.textContent="← Back to Latin";

  const heading = document.createElement("h1");
  heading.textContent="Choose a stage";
  content.append(back_link, heading);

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

    const quiz_button=document.createElement("button");
    quiz_button.textContent="Quiz";
    content.append(quiz_button);

    quiz_button.addEventListener("click",(event)=>{
      start_quiz(words,content);
    });
  }catch(error){
    message.textContent="Unable to load vocabulary. Check the JSON file and run the website through a local server.";
    console.error(error);
  }
}




function start_quiz(words, content){
  content.replaceChildren();
  const quiz=document.createElement("form");
  const label=document.createElement("label");
  label.className="quiz-title";
  const input=document.createElement("input");
  const question_content=document.createElement("p");
  const score_counter=document.createElement("p");
  score_counter.className="quiz-score";

  const back_button=document.createElement("button");
  back_button.type="button";
  back_button.className="back-button";
  back_button.textContent="All Stages";
  back_button.addEventListener("click", show_stage);

  content.append(quiz);


  let counter=0;
  let score=0;
  let tries=0;
  score_counter.textContent=score;

  quiz.append(back_button, label, question_content,input,score_counter);

  label.textContent="Vocabulary Quiz";
  input.type="text";
  input.spellcheck = false;
  input.required=true;
  input.autofocus=true;

  display_question(counter, question_content, words);


  quiz.addEventListener("submit",(event)=>{
    event.preventDefault();
    const answer=input.value;
    if(check_answer(answer, counter,words) && tries<1){

      score++;
      counter++;
      tries=0;
      score_counter.textContent=score;

      if(counter>=words.length){
        label.textContent="Complete";
        input.disabled=true;
        return
      }
      
      input.value = "";
      display_question(counter, question_content, words);

    }else if(check_answer(answer, counter,words) && tries>=1){
      counter++;
      if(counter>=words.length){
        label.textContent="Complete";
        input.disabled=true;
        return
      }
      tries=0;
      input.value = "";
      display_question(counter, question_content, words);
    }else{
      input.value = "";
      tries++;
    }
    
  });
}

function display_question(number, quiz_project_content,list){

  quiz_project_content.textContent=`${list[number].latin.join(", ")}`;
  
}

function check_answer(answer, number,words){
  for(let i=0;i<words[number].answers.length;i++){
    if(answer.trim().toLowerCase()==words[number].answers[i]){
      return true;
     }
  }
  return false;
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


