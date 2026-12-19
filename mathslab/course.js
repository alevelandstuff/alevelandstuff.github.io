/*
 * Course outline for Maths Lab: Pearson Edexcel A level Mathematics (9MA0).
 * Chapter files in chapters/ call mathsChapter({...}) to add themselves.
 *
 * Chapter shape:
 *  { id, unit, year, num, title, blurb, spec,           // spec = specification section(s)
 *    learn:[ sections ],                                  // see app.js renderLearn for section kinds
 *    types:[ { id, name, booklet:[keys], quick:true?, marks, gen(r) → question } ] }
 *
 * Question shape (what gen returns):
 *  { q:html, a:answerSpec | parts:[{label, q, a}], steps:[[title, html], …], hint:html, fig:svg?, marks? }
 *  Answer specs are checked by MX.check (engine.js).
 */
window.MATHS_UNITS=[
 {id:'pure1',name:'Pure Year 1',short:'Pure 1',paper:'Papers 1 & 2 · AS content',icon:'sigma'},
 {id:'pure2',name:'Pure Year 2',short:'Pure 2',paper:'Papers 1 & 2 · A level content',icon:'integral'},
 {id:'stats',name:'Statistics',short:'Stats',paper:'Paper 3 · Section A',icon:'bars'},
 {id:'mech',name:'Mechanics',short:'Mechanics',paper:'Paper 3 · Section B',icon:'motion'}
];
window.MATHS_CHAPTERS=[];
window.mathsChapter=function(def){window.MATHS_CHAPTERS.push(def);};
