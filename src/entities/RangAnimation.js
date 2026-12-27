// All poses use the same 32×44 canvas as the original physics sprite.
export const RANG_POSES = Object.freeze(['breath', 'run0', 'run1', 'run2', 'run3', 'rise', 'fall', 'land']);
const legs = {
  idle: [[13, 30, 12, 41], [19, 30, 20, 41]],
  breath: [[13, 30, 12, 41], [19, 30, 20, 41]],
  run0: [[13, 30, 7, 40], [19, 30, 24, 38]],
  run1: [[13, 30, 15, 41], [19, 30, 17, 38]],
  run2: [[13, 30, 23, 40], [19, 30, 9, 38]],
  run3: [[13, 30, 17, 38], [19, 30, 15, 41]],
  rise: [[13, 30, 9, 37], [19, 30, 23, 35]],
  fall: [[13, 30, 11, 40], [19, 30, 22, 39]],
  land: [[13, 32, 10, 41], [19, 32, 23, 41]]
};

export function drawRangFrame(g, theme, pose = 'idle') {
  const low = pose === 'land' ? 2 : pose === 'breath' ? 1 : 0;
  const running = pose.startsWith('run');
  const line = (x, y, xx, yy, colour, width) => {
    g.lineStyle(width, colour, 1); g.lineBetween(x, y, xx, yy);
  };
  // Scarf, outlined boots and articulated legs stay inside the texture.
  g.fillStyle(theme.scarf, 1);
  g.fillTriangle(11, 18 + low, 1, 18 + low, running ? 0 : 3, 24 + low);
  for (const [x, y, footX, footY] of legs[pose] || legs.idle) {
    line(x, y, footX, footY, 0x253148, 4);
    line(footX - 1, footY, footX + 3, footY, 0x172033, 3);
  }
  g.fillStyle(0x253148, 1); g.fillRoundedRect(8, 16 + low, 17, 17, 4);
  g.fillStyle(theme.fill, 1); g.fillRoundedRect(9, 17 + low, 15, 14, 3);
  g.fillStyle(theme.scarf, 1); g.fillRect(9, 28 + low, 15, 3);
  const armY = pose === 'rise' ? 15 : pose === 'fall' ? 19 : 25 + low;
  const armX = running ? (pose === 'run0' || pose === 'run2' ? 5 : 9) : 7;
  line(11, 20 + low, armX, armY, theme.accent, 4);
  g.fillStyle(0xf3d5b5, 1); g.fillCircle(armX, armY, 2);
  g.fillCircle(16, 12 + low, 6);
  g.fillStyle(0x263247, 1); g.fillCircle(19, 12 + low, 1);
  g.fillStyle(theme.accent, 1); g.fillEllipse(16, 9 + low, 23, 5);
  g.fillStyle(0x344158, 1); g.fillRoundedRect(10, 3 + low, 12, 6, 3);
  g.fillStyle(theme.scarf, 1); g.fillRect(11, 7 + low, 10, 2);
  if (theme.symbol !== 'none') {
    g.lineStyle(1.5, 0x172033, 1);
    const x = 17, y = 23 + low;
    const line = (a,b,c,d) => g.lineBetween(x+a,y+b,x+c,y+d);
    if (theme.symbol === 'slash') { line(-3,-3,3,3); line(3,-3,-3,3); }
    if (theme.symbol === 'wave') { for (const dy of [-2,2]) { line(-4,dy,-1,dy-1); line(-1,dy-1,2,dy+1); line(2,dy+1,4,dy); } }
    if (theme.symbol === 'diamond') {
      g.strokeCircle(x,y,2);
      for (let i=0;i<8;i++) { const a=i*Math.PI/4; line(Math.cos(a)*3,Math.sin(a)*3,Math.cos(a)*5,Math.sin(a)*5); }
    }
    if (theme.symbol === 'rings') { line(0,-4,4,0); line(4,0,0,4); line(0,4,-4,0); line(-4,0,0,-4); }
    if (theme.symbol === 'leaf') { line(-4,4,4,-4); line(-1,1,-4,-2); line(1,-1,4,1); }
    if (theme.symbol === 'gear') { line(1,-4,-3,1); line(-3,1,0,1); line(0,1,-1,4); line(-1,4,3,-1); line(3,-1,0,-1); }
  }
}

export function ensureRangAnimations(scene, themes) {
  for (const [colour, theme] of Object.entries(themes)) {
    const base = colour === 'base' ? 'player' : 'player-' + colour;
    for (const pose of RANG_POSES) {
      const key = base + '-' + pose;
      if (scene.textures.exists(key)) continue;
      const g = scene.make.graphics({ add: false });
      drawRangFrame(g, theme, pose);
      g.generateTexture(key, 32, 44);
      g.destroy();
    }
    for (const [name, frames, rate] of [
      ['idle', [base, base + '-breath'], 2],
      ['run', [0,1,2,3].map(n => base + '-run' + n), 10]
    ]) {
      const key = base + '-' + name;
      if (!scene.anims.exists(key)) scene.anims.create({ key, frames: frames.map(key => ({ key })), frameRate: rate, repeat: -1 });
    }
  }
}

// Presentation only. The movement controller owns all velocities.
export function chooseRangPose(grounded, velocityY, direction, landingMs) {
  if (!grounded) return velocityY < 0 ? 'rise' : 'fall';
  if (landingMs > 0) return 'land';
  return direction ? 'run' : 'idle';
}
