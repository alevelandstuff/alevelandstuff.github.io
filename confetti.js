/* Confetti burst from the bottom of the screen.
 * Shared by every lab: call Confetti.burst() when a quiz is completed
 * or every test passes. Draws on a temporary full-screen canvas that
 * ignores clicks and removes itself when the last piece has fallen.
 * Skipped entirely for people who ask for reduced motion. */
(function(){
 'use strict';
 const COLOURS=['#145c4c','#d5ef9a','#f6b77e','#5b8def','#e85d75','#f7d154','#8a5cf6','#2fb39a'];
 const PIECE_COUNT=160;
 const GRAVITY=0.32;
 const AIR_DRAG=0.988;
 let canvas=null,context=null,pieces=[],frameRequest=0;

 function reducedMotion(){
  return !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 }

 function randomBetween(low,high){return low+Math.random()*(high-low);}

 function ensureCanvas(){
  if(canvas)return;
  canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  canvas.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483647';
  document.body.appendChild(canvas);
  context=canvas.getContext('2d');
  resizeCanvas();
  window.addEventListener('resize',resizeCanvas);
 }

 function resizeCanvas(){
  if(!canvas)return;
  const pixelRatio=window.devicePixelRatio||1;
  canvas.width=Math.round(window.innerWidth*pixelRatio);
  canvas.height=Math.round(window.innerHeight*pixelRatio);
  context.setTransform(pixelRatio,0,0,pixelRatio,0,0);
 }

 function removeCanvas(){
  window.removeEventListener('resize',resizeCanvas);
  canvas?.remove();
  canvas=null;context=null;pieces=[];frameRequest=0;
 }

 function makePiece(screenWidth,screenHeight){
  // Launch from along the bottom edge, aimed up and slightly inward so
  // pieces from each side cross towards the middle of the screen.
  const startX=randomBetween(0,screenWidth);
  const towardsCentre=(screenWidth/2-startX)/screenWidth;
  const launchSpeed=randomBetween(0.7,1.15)*Math.sqrt(2*GRAVITY*screenHeight);
  return {
   x:startX,
   y:screenHeight+10,
   velocityX:towardsCentre*randomBetween(4,10)+randomBetween(-2.5,2.5),
   velocityY:-launchSpeed,
   width:randomBetween(6,11),
   height:randomBetween(9,16),
   rotation:randomBetween(0,Math.PI*2),
   spin:randomBetween(-0.25,0.25),
   flipPhase:randomBetween(0,Math.PI*2),
   flipSpeed:randomBetween(0.08,0.2),
   colour:COLOURS[Math.floor(Math.random()*COLOURS.length)],
   circle:Math.random()<0.25
  };
 }

 function drawFrame(){
  const screenWidth=window.innerWidth,screenHeight=window.innerHeight;
  context.clearRect(0,0,screenWidth,screenHeight);
  pieces=pieces.filter(piece=>!(piece.velocityY>0&&piece.y>screenHeight+30));
  for(const piece of pieces){
   piece.velocityX*=AIR_DRAG;
   piece.velocityY=piece.velocityY*AIR_DRAG+GRAVITY;
   // Once falling, flutter sideways like paper.
   if(piece.velocityY>0)piece.velocityY=Math.min(piece.velocityY,2.4);
   piece.x+=piece.velocityX+(piece.velocityY>0?Math.sin(piece.flipPhase)*0.8:0);
   piece.y+=piece.velocityY;
   piece.rotation+=piece.spin;
   piece.flipPhase+=piece.flipSpeed;
   context.save();
   context.translate(piece.x,piece.y);
   context.rotate(piece.rotation);
   context.scale(1,Math.cos(piece.flipPhase));
   context.fillStyle=piece.colour;
   if(piece.circle){context.beginPath();context.arc(0,0,piece.width/2,0,Math.PI*2);context.fill();}
   else context.fillRect(-piece.width/2,-piece.height/2,piece.width,piece.height);
   context.restore();
  }
  if(pieces.length)frameRequest=requestAnimationFrame(drawFrame);
  else removeCanvas();
 }

 function burst(){
  if(reducedMotion()||!document.body)return;
  ensureCanvas();
  const screenWidth=window.innerWidth,screenHeight=window.innerHeight;
  // Fewer pieces on small screens so phones stay smooth.
  const count=Math.round(PIECE_COUNT*Math.min(1,Math.max(0.5,screenWidth/1100)));
  for(let index=0;index<count;index++)pieces.push(makePiece(screenWidth,screenHeight));
  if(!frameRequest)frameRequest=requestAnimationFrame(drawFrame);
 }

 window.Confetti={burst};
})();
