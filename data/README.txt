YOUR DATA - one folder per language
===================================
data/en/   English (the master copy; update-media.bat keeps its lists up to date)
data/tl/   Tagalog  - starts as a copy of English, translate it by hand
data/zh/   Chinese  - starts as a copy of English, translate it by hand

Files in each folder
  content.js        text of every editable box + the names lists
  descriptions.js   text shown when a picture is clicked
  preset-works.js   poems / short stories in My Writings
  people.js         notes shown when a name (polaroid) is clicked

Pressing a language button on the page switches the data too.
Nothing here is translated automatically.
A blank "" in tl/zh falls back to the English text.
Text typed on the page as admin is saved in the browser and shows in every language.
