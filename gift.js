function buildGift(mesh) {
  const gold = '#ffb823', edge = '#ffdf72', ruby = '#d61030'
  mesh.box(0, .659, 0, 2, 1.318, 2, ruby)
  mesh.box(0, 1.31, 0, 2.012, .07, 2.012, '#8d071f')
  mesh.box(0, 1.49, 0, 2.09, .32, 2.09, '#ed1834')

  // Continuous crossed bands with a fine woven edge on both sides.
  for (const [y, height, span] of [[.65, 1.3, 2.02], [1.49, .34, 2.11]]) {
    mesh.box(0, y, 0, .36, height, span, gold)
    mesh.box(0, y, 0, span, height + .002, .36, gold)
    for (const offset of [-.154, .154]) {
      mesh.box(offset, y, 0, .014, height + .01, span + .01, edge)
      mesh.box(0, y, offset, span + .01, height + .014, .014, edge)
    }
  }

  // Foil stars on the wrapping paper.
  for (let face = 0; face < 4; face++) {
    const c = Math.cos(face * Math.PI / 2), s = Math.sin(face * Math.PI / 2)
    const point = (x, y) => [c*x + s*1.004, y, c*1.004 - s*x]
    for (const side of [-1, 1]) {
      for (const [x, y, size] of [[.47, .34, .074], [.8, .69, .047], [.46, 1, .06]]) {
        const star = (u, v) => point(side*x + u*size, y + v*size)
        for (const sign of [-1, 1]) {
          mesh.tri(star(0, 1.45*sign), star(-.22*sign, 0), star(.22*sign, 0), edge)
          mesh.tri(star(sign, 0), star(0, .28*sign), star(0, -.28*sign), edge)
        }
      }
    }
  }

  // Sweep each ribbon along cubic curves, changing its width and tilt
  // between the tightly gathered center and the open ends of each loop.
  function ribbon(angle, curves) {
    const c = Math.cos(angle), s = Math.sin(angle)
    let previous
    for (let i = 0; i < curves.length - 1; i += 3) {
      const [a, b, d, e] = curves.slice(i, i + 4)
      for (let j = i ? 1 : 0; j <= 10; j++) {
        const t = j / 10, u = 1 - t
        const [x, y, width, tilt] = a.map((v, k) =>
          v*u**3 + 3*b[k]*u*u*t + 3*d[k]*u*t*t + e[k]*t**3)
        const row = [-1, -.88, 0, .88, 1].map(f => {
          const z = f * width
          return [x*c - z*s, 1.68 + y + f*tilt + .018*(1-f*f), x*s + z*c]
        })
        if (previous) {
          for (let k = 0; k < 4; k++) {
            const color = k === 0 || k === 3 ? edge : gold
            mesh.tri(previous[k], row[k+1], row[k], color)
            mesh.tri(previous[k], previous[k+1], row[k+1], color)
          }
        }
        previous = row
      }
    }
  }
  const loop = [
    [.02,.13,.075,0], [.28,.42,.14,-.1], [.74,.76,.19,-.09], [.87,.37,.18,-.1],
    [.97,.05,.18,-.06], [.39,0,.14,0], [.02,.08,.075,0]
  ]
  for (const angle of [-.12, Math.PI - .12, 1.42, 4.56]) ribbon(angle, loop)
  const tail = [
    [.07,.04,.09,0], [.42,.01,.14,0], [.53,.18,.145,-.02], [.85,.045,.14,0],
    [1.13,-.06,.14,.04], [.99,.13,.16,.08], [1.26,.04,.16,.03]
  ]
  ribbon(.72, tail)
  ribbon(2.36, tail)
  mesh.sphere(0, 1.86, 0, .21, gold)
}
