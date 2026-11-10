const content= document.getElementById('latin-vocab-display');
const translation_content=document.getElementById('Latin-translation-display');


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
  }catch(error){
    message.textContent="Unable to load vocabulary. Check the JSON file and run the website through a local server.";
    console.error(error);
  }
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


