import { useEffect, useRef } from 'react';
import { geoContains, geoDistance, geoGraticule, geoOrthographic, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeometryObject, Topology } from 'topojson-specification';

type LandTopology = Topology<{ land: GeometryObject }>;
type Point = [number, number, number];

export function D3Earth() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let land: ReturnType<typeof feature> | null = null;
    let lights: Point[] = [];
    let width = 0;
    let height = 0;
    let radius = 0;
    let centerX = 0;
    let centerY = 0;
    let sectionClipTop = 54;
    let animationFrame = 0;
    let disposed = false;
    let scale = Math.min(window.devicePixelRatio || 1, 2);
    const projection = geoOrthographic().clipAngle(90).precision(0.4);
    const path = geoPath(projection, context);
    const graticule = geoGraticule().step([15, 15])();
    const sphere = { type: 'Sphere' as const };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const buildLights = () => {
      if (!land) return;
      let seed = 7;
      const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
      };
      lights = [];
      for (let n = 0; n < 1500 && lights.length < 340; n += 1) {
        const longitude = random() * 360 - 180;
        const latitude = Math.asin(random() * 2 - 1) * 180 / Math.PI;
        if (latitude < -50 || latitude > 68) continue;
      if (geoContains(land, [longitude, latitude])) lights.push([longitude, latitude, random()]);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);

      const mobile = window.matchMedia('(max-width: 860px)').matches;
      const wide = window.matchMedia('(min-width: 1200px)').matches;
      const rise = mobile ? 54 : wide ? 24 : 18;
      sectionClipTop = rise;
      const bannerHeight = height - rise;
      radius = Math.max(1, Math.min(Math.max(0, bannerHeight) * (wide ? 1.65 : 2.1), width * 0.48));
      centerY = 10 + radius;
      centerX = radius + 8;
      projection.translate([centerX, centerY]).scale(radius);
      if (land && reducedMotion) draw(0);
    };

    const frontFacing = (point: Point) => {
      const rotation = projection.rotate();
      return geoDistance([point[0], point[1]], [-rotation[0], -rotation[1]]) < Math.PI / 2 - 0.02;
    };

    const draw = (time: number) => {
      if (!land) return;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = 'source-over';

      // The canvas rises above the newsletter banner to reveal the globe, but its glow
      // should begin at the banner edge and never wash into the section above it.
      context.save();
      context.beginPath();
      context.rect(0, sectionClipTop, width, Math.max(0, height - sectionClipTop));
      context.clip();
      const halo = context.createRadialGradient(centerX, centerY, radius * 0.98, centerX, centerY, radius * 1.07);
      halo.addColorStop(0, 'rgba(130, 215, 255, 0.55)');
      halo.addColorStop(0.4, 'rgba(70, 160, 255, 0.22)');
      halo.addColorStop(1, 'rgba(40, 110, 255, 0)');
      context.fillStyle = halo;
      context.beginPath(); context.arc(centerX, centerY, radius * 1.07, 0, Math.PI * 2); context.fill();
      context.restore();

      const lightX = centerX + radius * 0.02;
      const lightY = centerY - radius * 0.5;
      const sea = context.createRadialGradient(lightX, lightY, 0, lightX, lightY, radius * 1.55);
      sea.addColorStop(0, '#62c8ff');
      sea.addColorStop(0.3, '#3398ff');
      sea.addColorStop(0.6, '#1f70f5');
      sea.addColorStop(0.85, '#1250d4');
      sea.addColorStop(1, '#0c36a8');
      context.beginPath(); path(sphere); context.fillStyle = sea; context.fill();

      context.beginPath(); path(graticule);
      context.strokeStyle = 'rgba(170, 220, 255, 0.13)'; context.lineWidth = 0.6; context.stroke();

      const landFill = context.createRadialGradient(lightX, lightY, 0, lightX, lightY, radius * 1.55);
      landFill.addColorStop(0, '#1d6fe0');
      landFill.addColorStop(0.5, '#0f48bd');
      landFill.addColorStop(1, '#08276f');
      context.beginPath(); path(land); context.fillStyle = landFill; context.fill();
      context.lineJoin = 'round';
      context.strokeStyle = 'rgba(90, 210, 255, 0.28)'; context.lineWidth = 4; context.stroke();
      context.strokeStyle = 'rgba(190, 242, 255, 0.95)'; context.lineWidth = 0.9; context.stroke();

      context.globalCompositeOperation = 'lighter';
      for (const [longitude, latitude, twinkle] of lights) {
        const point: Point = [longitude, latitude, twinkle];
        if (!frontFacing(point)) continue;
        const projected = projection([longitude, latitude]);
        if (!projected) continue;
        const intensity = reducedMotion ? 0.7 : 0.55 + 0.45 * Math.sin(time * 0.002 + twinkle * 40);
        context.fillStyle = twinkle > 0.7
          ? `rgba(255, 236, 190, ${0.8 * intensity})`
          : `rgba(170, 235, 255, ${0.75 * intensity})`;
        context.fillRect(projected[0] - 0.9, projected[1] - 0.9, 1.8, 1.8);
      }
      context.globalCompositeOperation = 'source-over';

      const shade = context.createRadialGradient(centerX - radius * 0.3, centerY - radius * 0.72, radius * 0.35, centerX, centerY, radius * 1.02);
      shade.addColorStop(0, 'rgba(0,0,0,0)');
      shade.addColorStop(0.8, 'rgba(0,8,50,0.05)');
      shade.addColorStop(1, 'rgba(0,8,50,0.28)');
      context.beginPath(); path(sphere); context.fillStyle = shade; context.fill();

      context.beginPath(); context.arc(centerX, centerY, radius, 0, Math.PI * 2);
      context.strokeStyle = 'rgba(150, 225, 255, 0.35)'; context.lineWidth = 7; context.stroke();
      context.strokeStyle = 'rgba(215, 245, 255, 0.95)'; context.lineWidth = 1.4; context.stroke();

      context.globalCompositeOperation = 'lighter';
      const glareX = centerX - radius * 0.2;
      const glareY = centerY - radius * 0.97;
      const glare = context.createRadialGradient(glareX, glareY, 0, glareX, glareY, radius * 0.34);
      glare.addColorStop(0, 'rgba(235, 250, 255, 0.5)');
      glare.addColorStop(0.35, 'rgba(150, 215, 255, 0.2)');
      glare.addColorStop(1, 'rgba(120, 190, 255, 0)');
      context.fillStyle = glare;
      context.beginPath(); context.arc(glareX, glareY, radius * 0.34, 0, Math.PI * 2); context.fill();
      context.globalCompositeOperation = 'source-over';

      if (window.matchMedia('(max-width: 860px)').matches) {
        const fade = context.createLinearGradient(0, height * 0.74, 0, height);
        fade.addColorStop(0, 'rgba(0,0,0,0)');
        fade.addColorStop(1, 'rgba(0,0,0,1)');
        context.globalCompositeOperation = 'destination-out';
        context.fillStyle = fade;
        context.fillRect(0, height * 0.74, width, height * 0.26 + 1);
        context.globalCompositeOperation = 'source-over';
      }
    };

    const animate = (time: number) => {
      if (!land || disposed) return;
      projection.rotate(reducedMotion ? [-35, -8, 8] : [-35 + time * 0.006, -8, 8]);
      draw(time);
      if (!reducedMotion) animationFrame = window.requestAnimationFrame(animate);
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (land && reducedMotion) animate(0);
    });
    resizeObserver.observe(canvas);

    fetch('/assets/world-land-110m.json')
      .then((response) => {
        if (!response.ok) throw new Error(`Could not load Earth map (${response.status})`);
        return response.json() as Promise<LandTopology>;
      })
      .then((topology) => {
        if (disposed) return;
        land = feature(topology, topology.objects.land);
        buildLights();
        resize();
        animationFrame = window.requestAnimationFrame(animate);
      })
      .catch((error: unknown) => console.error('Earth globe could not load:', error));

    resize();
    return () => {
      disposed = true;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute -top-[54px] left-0 h-[194px] w-full min-[861px]:-top-[18px] min-[861px]:h-[calc(100%+18px)] min-[861px]:w-[360px] min-[1200px]:-top-[24px] min-[1200px]:h-[calc(100%+24px)] min-[1200px]:w-[460px]"
    />
  );
}
