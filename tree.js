// Y points up, and the camera starts on the positive Z side of the tree.
function buildTree(mesh) {
  const tau = Math.PI * 2;
  let seed = 125;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const point = (a, radius, y, offset = 0) => [
    Math.sin(a) * radius + Math.cos(a) * offset,
    y,
    Math.cos(a) * radius - Math.sin(a) * offset
  ];

  // A folded spray of needles, with a raised spine catching the light.
  function spray(a, radius, y, length, width, skew, green) {
    const root = point(a, radius, y);
    const tip = point(a, radius + length, y - length * .62, skew);
    const spine = point(a, radius + length * .64, y - length * .17, skew * .6);
    const left = point(a, radius + length * .5, y - length * .5, skew * .5 - width);
    const right = point(a, radius + length * .5, y - length * .5, skew * .5 + width);
    mesh.tri(root, left, spine, green);
    mesh.tri(left, tip, spine, green);
    mesh.tri(spine, tip, right, green);
    mesh.tri(spine, right, root, green);
    mesh.tri(left, root, right, '#07312c');
    mesh.tri(right, tip, left, '#07312c');
  }

  // Each section of trunk carries the next ring of branches.
  let trunk=[0,0,0];
  const greens = ['#085241', '#0c6649', '#107954', '#268a65', '#46a589'];
  const baubles = ['#f31b31', '#ffbd39', '#cf1030', '#ffdf84', '#52c6c4'];
  for (let tier = 0; tier < 8; tier++) {
    const base = .41 + tier * .49;
    const r = 1.65 - tier * .19;
    const count = 36 - tier * 3;
    const phase = tier * .63;
    const peak = [0, tier===7 ? 4.59 : base+.56, 0];
    const start=.78+tier*.39;
    const joint=[0,Math.min(base+.42,4.15),0];
    mesh.grow(trunk,start,.39);
    mesh.tube(trunk,joint,.13,'#78402a');
    mesh.light(...joint,.055,true);
    trunk=joint;
    for (let i = 0; i < count; i++) {
      const angle = phase + tau * i / count;
      const a = point(angle, r * .94, base);
      const b = point(angle + tau/count, r * .94, base);
      // Unfurl successive branch fans around the trunk.
      const unfurl=start+.28+.4*i/count;
      mesh.grow(joint,unfurl,.55);
      mesh.tri(peak, a, b, '#084935');
      mesh.tri(a, [0,base+.05,0], b, '#052a27');
      if(i%2===0) mesh.light(...point(angle,r+.19,base+.25),.031,true);

      // Overlapping branch whorls give the tree a ragged silhouette.
      for (let row = 0; row < 3; row++) {
        const az = angle + row * Math.PI / count;
        const radius = r - row * .11;
        const y = base + row * .165 + rand() * .08;
        const length = Math.min(radius, .37 + .07 * rand());
        const width = 3.8 * radius / count;
        const color = greens[Math.floor(rand()*3) + (row > 0 ? 1 : 0)];
        mesh.grow(joint,unfurl+.07+row*.08,.56);
        spray(az, radius-length, y+length*.55, length, width, 0, color);
        for (const side of [-1, 1]) {
          spray(az, radius-length*.62, y+length*.45, length*.59, width*.54,
            side*width*.95, greens[Math.floor(rand()*4)+1]);
        }
      }
    }

    // Drape lights around the sloped foliage, following each scallop.
    const loops = 10 - tier;
    let prev;
    for (let j = 0; j <= loops*8; j++) {
      const angle = phase + tau*j/(loops*8);
      const lift = .08 * (1 + Math.cos(tau*j/8));
      const bulb = point(angle, r+.039-lift*.54, base+.14+lift);
      const wind=4.45+tier*.25+.48*j/(loops*8);
      mesh.grow(prev || bulb,wind,.11);
      if (prev) mesh.tube(prev, bulb, .009, '#f5b63e');
      if (j%2 === 1) mesh.light(...bulb, .031);
      if (j%8 === 0 && j < loops*8) {
        const size = .097 - tier*.004 + rand()*.023;
        const xz = r + size*.72;
        const center = point(angle, xz, base+.095);
        // Fly each bauble inward on a tangent to its final position.
        mesh.grow(point(angle-.64,xz+.65,base+.82),wind+.12,.45);
        mesh.sphere(...center, size, baubles[(j/8 + tier*2)%baubles.length]);
        mesh.tube(point(angle,xz,base+.095+size*.86),
          point(angle,xz,base+.13+size), size*.32, '#ffc556');
        mesh.tube(point(angle,xz,base+.13+size), bulb, .008, '#ffcc6e');
      }
      prev = bulb;
    }
  }

  // Faceted golden star with a ridge on both faces.
  mesh.grow(trunk,6.65,.32);
  mesh.tube(trunk,[0,4.67,0],.026,'#ffc556');
  mesh.grow([0,5.9,0],6.85,.72);
  mesh.light(0,4.725,.13,.14,true);
  const vertex = i => {
    const angle = i * tau / 10;
    const radius = i%2 ? .125 : .275;
    return [Math.sin(angle)*radius, 4.725 + Math.cos(angle)*radius, 0];
  };
  for (let i = 0; i < 10; i++) {
    const a = vertex(i), b = vertex(i+1);
    const gold = i%2 ? '#ffab20' : '#ffed80';
    mesh.tri([0,4.725,.108], b, a, gold);
    mesh.tri([0,4.725,-.108], a, b, gold);
  }
}
