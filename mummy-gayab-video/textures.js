// Surface textures, all worked out in the shader from the shape itself (no picture files): cloth, denim, plaster, concrete, clay, wood, paper, metal, leaves.
// They change the colour a little and add tiny bumps. Everything stays matte. Far away the detail fades out, so nothing flickers.
import * as THREE from 'three';
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+7.)*.3+n3(p*4.3+3.)*.15;}
float fade(float f){float w=max(length(dFdx(vTx)),length(dFdy(vTx)))*f;return 1.-smoothstep(.25,.9,w);}`;
// every kind sets h (height of the bumps) and k (colour change around 1)
const KIND={
 cloth:`float a=atan(p.z,p.x),b=p.y*58.;float f=fade(9.);h=(sin(a*64.+sin(b)*.9)*.5+.5)*(.55+.45*sin(b))*f;k=1.-.07*f*(1.-h)+.13*(fb(p*3.)-.5);`,
 weave:`float f=fade(9.);h=(sin(p.x*62.)*.5+.5)*(sin(p.y*62.)*.5+.5)*f;k=1.-.08*f*(1.-h)+.16*(fb(p*1.5)-.5);`,
 denim:`float f=fade(16.);h=n3(p*vec3(38.,9.,38.))*f;k=1.+.16*(h-.5*f)+.30*(fb(p*3.5)-.5);`,
 plaster:`float s=fb(vec3(p.x*.9,p.y*.10,p.z*.9));float f=fade(1.6);h=fb(p*1.6)*f;k=1.+.16*(fb(p*.16)-.5)+.17*(s-.5)+.10*(h-.5)*f;`,
 concrete:`float f=fade(3.);h=n3(p*3.)*.6*f+n3(p*7.)*.4*fade(7.);k=1.+.20*(fb(p*.35)-.5)+.16*(n3(p*6.)-.5)*fade(6.);`,
 clay:`float f=fade(4.);h=fb(p*4.)*f;k=1.+.24*(fb(p*.7)-.5)+.16*(n3(p*9.)-.5)*fade(9.);`,
 wood:`float w=fb(vec3(p.x*.5,p.y*5.,p.z*5.));float r=sin((w*9.+p.z*3.))*.5+.5;h=r*fade(4.);k=.86+.26*r*fade(3.)+.10*(n3(vec3(p.x*2.,p.y*30.,p.z*30.))-.5)*fade(30.);`,
 paper:`float f=fade(8.);h=fb(p*vec3(5.,5.,5.))*f;k=1.+.07*(fb(p*3.)-.5)+.05*(n3(p*22.)-.5)*fade(22.);`,
 metal:`float f=fade(20.);h=0.;k=1.+.06*(n3(vec3(p.x*1.5,p.y*26.,p.z*1.5))-.5)*f+.09*(fb(p*.5)-.5);`,
 paint:`h=0.;float d=smoothstep(2.4,.7,p.y)*(.55+.6*fb(p*1.3));k=1.-.20*d+.05*(fb(p*.8)-.5);`,
 leaf:`float f=fade(2.5);h=n3(p*2.5)*f;k=.80+.42*h+.16*(fb(p*.9)-.5);`};
export function texture(m,kind,{scale=1,bump=.03}={}){if(!m||!m.isMeshStandardMaterial||m.userData.tx)return m;m.userData.tx=kind;
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTx;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvTx=position*${scale.toFixed(4)};`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vTx;\n${NOISE}\nvoid tex(vec3 p,out float h,out float k){h=0.;k=1.;${KIND[kind]}}`)
     .replace('#include <color_fragment>','#include <color_fragment>\nfloat tH,tK;tex(vTx,tH,tK);diffuseColor.rgb*=clamp(tK,.5,1.4);')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition);vec3 a=cross(Y,normal),b=cross(normal,X);float e=dot(X,a);float q=${bump.toFixed(4)};vec3 G=sign(e)*(clamp(dFdx(tH)*q,-.5,.5)*a+clamp(dFdy(tH)*q,-.5,.5)*b);normal=normalize(abs(e)*normal-G);}`)};
  m.customProgramCacheKey=()=>kind+scale+'_'+bump;return m}
// give every material of a thing its surface. pick(colour as hex, mesh) returns the kind, or nothing to leave it smooth
export function dress(root,pick){root.traverse(o=>{if(!o.isMesh)return;const r=pick(o.material.color?o.material.color.getHexString():'',o);if(r)texture(o.material,...[].concat(r))})}
