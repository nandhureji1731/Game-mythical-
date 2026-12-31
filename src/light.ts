import Phaser from "phaser";
// Apply a gentle edge falloff and diffuse bright points into adjacent pixels.
const fragShader = `
precision mediump float;
uniform sampler2D uMainSampler;
varying vec2 outTexCoord;
vec3 light(vec2 offset) {
 vec3 rgb=texture2D(uMainSampler,outTexCoord+offset).rgb;
 return max(rgb-vec3(0.66),0.0);
}
void main(){
 vec2 uv=outTexCoord;
 vec2 v=uv-0.5;
 vec3 base=texture2D(uMainSampler,uv).rgb;
 vec2 d=vec2(.0024,.0042);
 vec3 glow=light(d)+light(-d)+light(vec2(-d.x,d.y))+light(vec2(d.x,-d.y));
 gl_FragColor=vec4(base*(1.03-0.44*dot(v,v))+0.105*glow,1.0);
}`;
export function lighting(
  scene: Phaser.Scene,
  frame: Phaser.GameObjects.Image,
  enabled: boolean,
) {
  if (scene.game.renderer.type !== Phaser.WEBGL) return;
  const renderer = scene.game.renderer as Phaser.Renderer.WebGL.WebGLRenderer;
  if (!enabled) {
    frame.resetPipeline();
    return;
  }
  if (!renderer.pipelines.has("Dusk"))
    renderer.pipelines.add(
      "Dusk",
      new Phaser.Renderer.WebGL.Pipelines.SinglePipeline({
        game: scene.game,
        fragShader,
      }),
    );
  frame.setPipeline("Dusk");
}
