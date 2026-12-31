function createOfficeGlobe(dialog) {
  const canvas = dialog.querySelector(".globe-sphere");
  const mount = dialog.querySelector(".globe-mount");
  const drawPoints = createMapPoints(dialog.querySelector(".globe-pins"), officeMapPoints.globe);
  const zoomOut = dialog.querySelector('[data-globe-zoom="-1"]');
  const zoomIn = dialog.querySelector('[data-globe-zoom="1"]');
  const context = canvas.getContext("2d");
  const status = dialog.querySelector(".globe-status");
  const zoomLevels = [1, 1.32, 1.7, 2.15];
  const renderSizes = [400, 480, 560, 680];
  let zoomLevel = 0;
  let size = canvas.width;
  let radius = size / 2 - .7;
  let frame = context.createImageData(size, size);
  const radians = Math.PI / 180;
  const initial = { longitude: 106 * radians, latitude: 24 * radians };
  const landmarks = [
    ["亚洲", 91, 42], ["欧洲", 17, 54], ["非洲", 20, 8], ["北美洲", -105, 48],
    ["南美洲", -61, -16], ["大洋洲", 144, -26], ["南极洲", 15, -76],
    ["太平洋", -151, 4], ["大西洋", -37, 18], ["印度洋", 80, -25],
    ["北冰洋", -2, 78], ["南大洋", -125, -58],
  ];
  let longitude = initial.longitude;
  let latitude = initial.latitude;
  let pixels;
  let terrainWidth;
  let terrainHeight;
  let loading;
  let surface;
  let drawing = false;
  let pointer;

  function buildSurface() {
    const length = size * size;
    const x = new Float32Array(length);
    const north = new Float32Array(length);
    const depth = new Float32Array(length);
    const shade = new Float32Array(length);
    for (let index = 0; index < length; index += 1) {
      const horizontal = (index % size + .5 - size / 2) / radius;
      const vertical = (size / 2 - .5 - Math.floor(index / size)) / radius;
      const squared = 1 - horizontal ** 2 - vertical ** 2;
      if (squared <= 0) continue;
      const front = Math.sqrt(squared);
      x[index] = horizontal;
      north[index] = vertical;
      depth[index] = front;
      const diffuse = Math.max(0, -.44 * horizontal + .42 * vertical + .79 * front);
      shade[index] = .52 + .51 * diffuse;
    }
    return { x, north, depth, shade };
  }

  function project(east, north, sinLatitude, cosLatitude) {
    const lat = north * radians;
    const lon = east * radians - longitude;
    const reach = Math.cos(lat) * Math.cos(lon);
    const altitude = Math.sin(lat);
    return {
      facing: altitude * sinLatitude + reach * cosLatitude,
      x: size / 2 + radius * Math.cos(lat) * Math.sin(lon),
      y: size / 2 - radius * (altitude * cosLatitude - reach * sinLatitude),
    };
  }

  function paintLabels(sinLatitude, cosLatitude) {
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = '600 ' + size * .035 + 'px "Microsoft YaHei", sans-serif';
    context.lineWidth = size * .0065;
    context.lineJoin = "round";
    context.strokeStyle = "#172b29b5";
    context.fillStyle = "#fff0cc";
    for (const [name, east, north] of landmarks) {
      const { facing, x, y } = project(east, north, sinLatitude, cosLatitude);
      if (facing < .43) continue;
      context.strokeText(name, x, y);
      context.fillText(name, x, y);
    }
  }

  function draw() {
    drawing = false;
    if (!pixels || !dialog.open) return;
    const sinLatitude = Math.sin(latitude);
    const cosLatitude = Math.cos(latitude);
    const { x, north, depth, shade } = surface;
    const output = frame.data;
    const turn = 2 * Math.PI;
    const spacing = Math.PI / 6;
    for (let index = 0; index < depth.length; index += 1) {
      const front = depth[index];
      if (!front) continue;
      const vertical = north[index] * cosLatitude + front * sinLatitude;
      const lat = Math.asin(Math.max(-1, Math.min(1, vertical)));
      const local = Math.atan2(x[index], front * cosLatitude - north[index] * sinLatitude);
      const lon = ((local + longitude + Math.PI) % turn + turn) % turn;
      const tx = Math.floor(lon / turn * terrainWidth);
      const ty = Math.min(terrainHeight - 1, Math.floor((.5 - lat / Math.PI) * terrainHeight));
      const texel = (ty * terrainWidth + tx) * 4;
      const target = index * 4;
      const grid = Math.abs(lat - Math.round(lat / spacing) * spacing) < .0037 ||
        Math.abs(lon - Math.round(lon / spacing) * spacing) * Math.cos(lat) < .0037;
      const ink = grid ? .17 : 0;
      const light = shade[index];
      const grain = ((index * 163) % 17 - 8) * .31;
      output[target] = (pixels[texel] * .88 + 198 * (.12 + ink)) * light + grain;
      output[target + 1] = (pixels[texel + 1] * .87 + 165 * (.13 + ink)) * light + grain;
      output[target + 2] = (pixels[texel + 2] * .83 + 111 * (.17 + ink)) * light + grain;
      output[target + 3] = 255;
    }
    context.putImageData(frame, 0, 0);
    paintLabels(sinLatitude, cosLatitude);
    drawPoints(({ longitude: east, latitude: north }) => {
      const { facing, x, y } = project(east, north, sinLatitude, cosLatitude);
      return facing > .06 ? { x: x / size, y: y / size } : null;
    });
  }

  function redraw() {
    if (drawing || !pixels) return;
    drawing = true;
    requestAnimationFrame(draw);
  }

  function rotate(east, north) {
    longitude = (longitude + east + 2 * Math.PI) % (2 * Math.PI);
    latitude = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, latitude + north));
    redraw();
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (pointer?.id !== event.pointerId) return;
    const scale = Math.PI / Math.max(canvas.getBoundingClientRect().width, 1);
    rotate((pointer.x - event.clientX) * scale, (event.clientY - pointer.y) * scale);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(type, (event) => {
      if (pointer?.id === event.pointerId) pointer = null;
    });
  }
  canvas.addEventListener("keydown", (event) => {
    const directions = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!directions[event.key]) return;
    event.preventDefault();
    const [east, north] = directions[event.key];
    rotate(east * 12 * radians, north * 12 * radians);
  });

  function zoomTo(level) {
    zoomLevel = Math.max(0, Math.min(zoomLevels.length - 1, level));
    mount.style.setProperty("--globe-scale", zoomLevels[zoomLevel]);
    zoomOut.disabled = zoomLevel === 0;
    zoomIn.disabled = zoomLevel === zoomLevels.length - 1;
    if (size !== renderSizes[zoomLevel]) {
      size = renderSizes[zoomLevel];
      canvas.width = canvas.height = size;
      radius = size / 2 - .7;
      frame = context.createImageData(size, size);
      surface = buildSurface();
    }
    redraw();
  }

  bindMapControl(zoomOut, () => zoomTo(zoomLevel - 1));
  bindMapControl(zoomIn, () => zoomTo(zoomLevel + 1));
  bindMapControl(dialog.querySelector("[data-globe-reset]"), () => {
    longitude = initial.longitude;
    latitude = initial.latitude;
    zoomTo(0);
  });

  async function open() {
    zoomTo(0);
    if (pixels) { redraw(); return; }
    if (loading) return;
    loading = true;
    try {
      const image = new Image();
      image.src = globeTerrainTexture;
      await image.decode();
      const layer = document.createElement("canvas");
      terrainWidth = layer.width = image.naturalWidth;
      terrainHeight = layer.height = image.naturalHeight;
      const texture = layer.getContext("2d", { willReadFrequently: true });
      texture.drawImage(image, 0, 0);
      pixels = texture.getImageData(0, 0, terrainWidth, terrainHeight).data;
      surface = buildSurface();
      status.hidden = true;
      redraw();
    } catch {
      status.textContent = "地球仪底图未能打开。可以查看下方的官方世界地形图。";
      status.hidden = false;
    } finally {
      loading = false;
    }
  }

  return { open };
}
