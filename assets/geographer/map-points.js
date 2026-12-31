const officeMapPoints = {
  // Atlas x/y are fractions measured from the top-left corner of the full image.
  atlas: [],
  // Globe coordinates are WGS84 degrees, positive east and north.
  globe: [],
};

function createMapPoints(layer, points) {
  const markers = points.map((point) => {
    const marker = document.createElement(point.href ? "a" : "span");
    marker.className = "map-pin";
    marker.title = point.label;
    marker.setAttribute("aria-label", point.label);
    if (point.href) marker.href = point.href;
    else marker.setAttribute("role", "img");
    marker.hidden = true;
    layer.append(marker);
    return { point, marker };
  });

  return (project) => {
    for (const { point, marker } of markers) {
      const position = project(point);
      marker.hidden = !position;
      if (!position) continue;
      marker.style.left = position.x * 100 + "%";
      marker.style.top = position.y * 100 + "%";
    }
  };
}
