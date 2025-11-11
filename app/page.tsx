import dynamic from "next/dynamic";

const Experience = dynamic(() => import("@/components/Experience").then(m => m.Experience), { ssr: false });

export default function Page() {
  return (
    <div className="page">
      <div className="overlay">
        <div className="brand">Cinematic Sci?Fi Chase</div>
        <div className="timer" id="timer">00.0 / 20.0s</div>
      </div>
      <div className="canvasWrap">
        <Experience />
      </div>
      <div className="footer">Rendered in WebGL ? R3F/Three.js</div>
    </div>
  );
}
