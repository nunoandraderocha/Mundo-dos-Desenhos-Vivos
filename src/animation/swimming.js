export function moveFish(fish, width, height, deltaSeconds) {
  const dt = Math.min(Math.max(deltaSeconds, 0), 0.05);
  fish.x += fish.vx * dt;
  fish.y += Math.sin(fish.phase) * fish.wobble * dt;
  fish.phase += fish.frequency * dt;
  fish.tailPhase += fish.tailSpeed * dt;
  const margin = fish.radius + 8;
  if (fish.x > width - margin) { fish.x = width - margin; fish.vx = -Math.abs(fish.vx); }
  if (fish.x < margin) { fish.x = margin; fish.vx = Math.abs(fish.vx); }
  if (fish.y > height - margin) fish.y = height - margin;
  if (fish.y < margin) fish.y = margin;
  return fish;
}
export function keepFishApart(fishList, minDistance = 48) {
  for (let i = 0; i < fishList.length; i++) for (let j = i + 1; j < fishList.length; j++) {
    const a = fishList[i], b = fishList[j], dx = b.x - a.x, dy = b.y - a.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 0 && distance < minDistance) {
      const force = (minDistance - distance) * 0.018, nx = dx / distance, ny = dy / distance;
      a.vx -= nx * force; b.vx += nx * force; a.y -= ny * force; b.y += ny * force;
    }
  }
  return fishList;
}
