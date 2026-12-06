// The Clockmaker's Attic — the people (and cat) of the room.
// Elara the clockmaker and Miso the cat are drawn with canvas shapes, so
// they read by silhouette: Elara in her green apron with a grey bun and
// round glasses, Miso a ginger curl on the rug. Elara walks with a small
// bob and turns to face the way she is going.

function drawElara(ctx, x, floorY, facing, bob, talking) {
  ctx.save();
  ctx.translate(x, floorY - bob);
  ctx.scale(facing, 1);

  // Soft shadow on the floorboards.
  ctx.fillStyle = 'rgba(20, 10, 4, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, bob, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Long skirt and apron.
  ctx.fillStyle = '#7a4a6e';
  ctx.beginPath();
  ctx.moveTo(-22, -118);
  ctx.quadraticCurveTo(-30, -40, -34, 0);
  ctx.lineTo(34, 0);
  ctx.quadraticCurveTo(30, -40, 22, -118);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e7d32';
  ctx.beginPath();
  ctx.moveTo(-18, -116);
  ctx.lineTo(18, -116);
  ctx.lineTo(26, -34);
  ctx.lineTo(-26, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-26, -40, 52, 5);
  // Apron pocket with a tiny screwdriver.
  ctx.fillStyle = '#256b2a';
  ctx.fillRect(4, -72, 16, 18);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(9, -84, 4, 12);

  // Arms: one bent toward the bench, one resting.
  ctx.strokeStyle = '#e8c39a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -108);
  ctx.quadraticCurveTo(-30, -88, -26, -66);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, -108);
  ctx.quadraticCurveTo(28, -92, 20, -70);
  ctx.stroke();

  // Head, grey bun, round glasses, warm smile.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -138, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8d8d8d';
  ctx.beginPath();
  ctx.arc(0, -152, 20, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -158, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3d2716';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-7, -138, 6, 0, Math.PI * 2);
  ctx.arc(7, -138, 6, 0, Math.PI * 2);
  ctx.moveTo(-1, -138);
  ctx.lineTo(1, -138);
  ctx.stroke();
  ctx.fillStyle = '#3d2716';
  ctx.beginPath();
  ctx.arc(-7, -138, 1.6, 0, Math.PI * 2);
  ctx.arc(7, -138, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Smile, wider while she talks.
  ctx.strokeStyle = '#7a4a2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -130, talking ? 7 : 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Rosy cheeks.
  ctx.fillStyle = 'rgba(200, 90, 80, 0.45)';
  ctx.beginPath();
  ctx.arc(-13, -130, 4, 0, Math.PI * 2);
  ctx.arc(13, -130, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCat(ctx, x, floorY, awake, purring) {
  // Miso, curled on the rug; she lifts her head once she has been petted.
  ctx.save();
  ctx.translate(x, floorY);
  ctx.fillStyle = 'rgba(20, 10, 4, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 56, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curled body.
  ctx.fillStyle = '#d07a2e';
  ctx.beginPath();
  ctx.ellipse(0, -16, 52, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Stripes on the back.
  ctx.strokeStyle = '#a8541a';
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 16, -40);
    ctx.quadraticCurveTo(i * 16 + 6, -26, i * 16, -12);
    ctx.stroke();
  }
  // Tail wrapped around the body, tip twitching when she purrs.
  const wag = purring ? Math.sin(performance.now() / 120) * 4 : 0;
  ctx.strokeStyle = '#d07a2e';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(48, -8);
  ctx.quadraticCurveTo(66, -2, 58 + wag, -22);
  ctx.stroke();
  // Head: resting on her paws, or lifted when awake.
  const headY = awake ? -44 : -26;
  const headX = awake ? -40 : -44;
  ctx.fillStyle = '#d07a2e';
  ctx.beginPath();
  ctx.arc(headX, headY, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(headX - 12, headY - 12);
  ctx.lineTo(headX - 16, headY - 26);
  ctx.lineTo(headX - 4, headY - 16);
  ctx.closePath();
  ctx.moveTo(headX + 12, headY - 12);
  ctx.lineTo(headX + 16, headY - 26);
  ctx.lineTo(headX + 4, headY - 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.ellipse(headX, headY + 8, 12, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (awake) {
    ctx.fillStyle = '#2a1a0e';
    ctx.beginPath();
    ctx.arc(headX - 6, headY - 2, 2.4, 0, Math.PI * 2);
    ctx.arc(headX + 6, headY - 2, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(headX - 9, headY - 2);
    ctx.lineTo(headX - 3, headY - 2);
    ctx.moveTo(headX + 3, headY - 2);
    ctx.lineTo(headX + 9, headY - 2);
    ctx.stroke();
  }
  // Little pink nose.
  ctx.fillStyle = '#d67a8a';
  ctx.beginPath();
  ctx.moveTo(headX - 3, headY + 4);
  ctx.lineTo(headX + 3, headY + 4);
  ctx.lineTo(headX, headY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCharacters(ctx, time, gameState) {
  const { elara, flags, step } = gameState;
  const talking = gameState.dialogue.speaker === 'Elara' && time - (gameState.dialogue.at || 0) < 4000;
  drawElara(ctx, elara.x, 600, elara.facing, elara.bob, talking);
  const awake = flags.pettedCat || step >= 4;
  const purring = flags.pettedCat && time - (gameState.catPurredAt || 0) < 2500;
  drawCat(ctx, 800, 636, awake, purring);
}

// Move Elara toward her target a little each frame; returns true while
// she is still walking. The bob makes the walk read as a walk, not a slide.
export function stepWalk(gameState, dt) {
  const elara = gameState.elara;
  const dx = elara.targetX - elara.x;
  if (Math.abs(dx) < 2) {
    elara.walking = false;
    elara.bob = 0;
    return false;
  }
  elara.walking = true;
  elara.facing = dx > 0 ? 1 : -1;
  const speed = 260 * dt;
  elara.x += Math.sign(dx) * Math.min(Math.abs(dx), speed);
  elara.bob = Math.abs(Math.sin(performance.now() / 110)) * 5;
  return true;
}
