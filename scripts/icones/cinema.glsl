#version 300 es
// Cinema dos ícones (25/12): cena escura com luz de verdade (sombra macia, reflexo, foco de câmera) e energia com volume (fumaça, chama, espírito).
// Cada receita entra na marca lá embaixo com  vec2 mapa(vec3 p)  (sólido: distância, material)  e  vec3 energia(vec3 p)  (luz que flutua no ar).
precision highp float; precision highp int;
uniform vec2 uR; uniform float uSem; uniform vec3 uCam; uniform float uZoom, uFoco, uLente; uniform vec3 uSol, uSolC, uRim, uRimC, uCeu, uFundo; uniform vec3 uCor[8]; uniform vec4 uMat[8]; uniform vec3 uBrilho[8];
out vec4 saida;
#define PI 3.14159265
#define SPP 6
uint rs; float rnd(){rs=rs*747796405u+2891336453u;uint w=((rs>>((rs>>28u)+4u))^rs)*277803737u;return float((w>>22u)^w)/4294967296.;}
mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float sx(float a,float b,float k){return -sm(-a,-b,k);}
float se(vec3 p,float r){return length(p)-r;}
float el(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cx(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float ca(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float cc(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return (length(pa-ba*h)-mix(r1,r2,h))*.9;}
float ci(vec3 p,float r,float h,float b){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+b;return min(max(d.x,d.y),0.)+length(max(d,0.))-b;}
float to(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float oc(vec3 p,float s){p=abs(p);return (p.x+p.y+p.z-s)*.577;}
float ch(vec3 p,vec3 a,vec3 b,vec3 c,float r0,float r1){float d=9.;vec3 u=a;for(int i=1;i<=8;i++){float t=float(i)/8.;vec3 v=mix(mix(a,b,t),mix(b,c,t),t);d=min(d,cc(p,u,v,mix(r0,r1,t-.125),mix(r0,r1,t)));u=v;}return d;}
float link(vec3 p,float l,float R,float r){vec3 q=vec3(p.x,max(abs(p.y)-l,0.),p.z);return length(vec2(length(q.xy)-R,q.z))-r;}
vec2 pol(vec2 p,float n){float a=atan(p.x,p.y),s=2.*PI/n;a=mod(a+s*.5,s)-s*.5;return length(p)*vec2(sin(a),cos(a));}
float risco(float d,float l,float larg,float prof){return max(d,min(larg-abs(l),d+prof));}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float no(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return no(p)*.5+no(p*2.03+7.)*.27+no(p*4.1+3.)*.15+no(p*8.3)*.08;}
float cri(vec3 p){float a=0.,b=.5;for(int i=0;i<4;i++){a+=b*(1.-abs(no(p)*2.-1.));p=p*2.07+5.;b*=.5;}return a;}   // crista: veios e fumaça filiforme
vec2 vo(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int l=-1;l<=1;l++){vec3 g=vec3(l,j,k),o=vec3(h1(i+g),h1(i+g+31.),h1(i+g+57.));vec3 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
// distância até um segmento e onde nele (para feixes e rastros)
vec2 seg(vec3 p,vec3 a,vec3 b){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return vec2(length(pa-ba*h),h);}
//ITEM//
vec3 nor(vec3 p){vec2 e=vec2(1,-1)*.0013;return normalize(e.xyy*mapa(p+e.xyy).x+e.yyx*mapa(p+e.yyx).x+e.yxy*mapa(p+e.yxy).x+e.xxx*mapa(p+e.xxx).x);}
bool marcha(vec3 ro,vec3 rd,float mx,int n,out float t,out float m){t=.01;for(int i=0;i<n;i++){vec2 h=mapa(ro+rd*t);if(h.x<.0012+.0004*t){m=h.y;return true;}t+=h.x*.75;if(t>mx)break;}m=-1.;return false;}
float livre(vec3 p,vec3 l,float mx){float t=.02;for(int i=0;i<28;i++){float d=mapa(p+l*t).x;if(d<.0012)return 0.;t+=max(d*.85,.012);if(t>mx)return 1.;}return 1.;}
vec3 ceu(vec3 r){float u=r.y*.5+.5;vec3 c=uCeu*mix(.25,1.,u);c+=uSolC*.55*pow(max(dot(r,uSol),0.),26.);c+=uRimC*.5*pow(max(dot(r,uRim),0.),10.);return c;}
vec3 cosH(vec3 n){float a=rnd()*2.*PI,z=rnd()*2.-1.,r=sqrt(max(0.,1.-z*z));return normalize(n+vec3(r*cos(a),r*sin(a),z)*.999);}
vec3 esf(float k){float a=rnd()*2.*PI,z=rnd()*2.-1.,r=sqrt(max(0.,1.-z*z));return vec3(r*cos(a),r*sin(a),z)*k*pow(rnd(),.333);}
void pele(vec3 p,inout vec3 n,int m,out vec3 base,out float me,out float ru,out vec3 em){
  base=uCor[m];me=uMat[m].x;ru=uMat[m].y;float tp=uMat[m].z,g=uMat[m].w;em=uBrilho[m];float f1=fb(p*4.*g),f2=fb(p*15.*g+4.),conv=clamp((mapa(p-n*.03).x+.03)*26.,0.,1.),conc=clamp((.05-mapa(p+n*.05).x)*16.,0.,1.);vec3 bp=vec3(no(p*23.*g),no(p*23.*g+9.),no(p*23.*g+17.))-.5;
  if(tp<.5){base*=.35+.9*f1;ru=clamp(ru+(f2-.5)*.5+conc*.25,.12,1.);base=mix(base,base*1.9+.03,conv*.8);base=mix(base,vec3(.10,.055,.03),smoothstep(.55,.75,f1)*.55*(1.-conv));me*=1.-.5*smoothstep(.55,.75,f1);n=normalize(n+bp*.22);}   // metal antigo, sujo nas dobras
  else if(tp<1.5){base*=.4+.8*f1;base*=1.-.6*conc;base=mix(base,base*1.5,conv*.5);n=normalize(n+bp*.35);}   // pedra, osso, casca
  else if(tp<2.5){base*=.55+.6*f1;ru=.55+.25*f2;em*=.0;n=normalize(n+bp*.12);}                                  // pele, couro
  else if(tp<3.5){float v=cri(p*2.6*g);base*=.4+.7*f1;em*=pow(smoothstep(.62,.95,v),2.)*2.4;}                    // rachado com luz
  else {em*=.5+f1;}}                                                                                                  // luz pura
vec3 traca(vec3 ro,vec3 rd){
  vec3 L=vec3(0),T=vec3(1);
  for(int b=0;b<3;b++){
    float t,m;bool hit=marcha(ro,rd,b==0?9.:4.,b==0?130:46,t,m);float fim=hit?t:(b==0?9.:4.);
    if(b==0){float a0=2.4,a1=min(fim,7.6),dt=(a1-a0)/30.;if(dt>0.){float s=a0+dt*rnd();for(int i=0;i<30;i++){vec3 e=energia(ro+rd*s);L+=T*e*dt;float o=clamp((e.r+e.g+e.b)*.05*dt,0.,.4);T*=1.-o;s+=dt;}}}
    else if(b==1){float dt=min(fim,2.)/7.,s=dt*rnd();for(int i=0;i<7;i++){L+=T*energia(ro+rd*s)*dt;s+=dt;}}
    if(!hit){if(b>0)L+=T*ceu(rd);else L+=T*fundo(rd);break;}
    vec3 p=ro+rd*t,n=nor(p),base,em;float me,ru;pele(p,n,int(m+.5),base,me,ru,em);if(dot(n,rd)>0.)n=normalize(n-rd*dot(n,rd)*1.05);L+=T*em;
    vec3 v=-rd,F0=mix(vec3(.04),base,me);float a=ru*ru;
    /* duas luzes de área: a principal e a de contorno, com sombra macia */
    for(int k=0;k<2;k++){vec3 l=normalize((k==0?uSol:uRim)+esf(k==0?.16:.28)),c=k==0?uSolC:uRimC;float nl=dot(n,l);if(nl<=0.)continue;if(livre(p+n*.004,l,3.)<.5)continue;vec3 h=normalize(l+v);float nh=max(dot(n,h),0.),nv=max(dot(n,v),.03),vh=max(dot(v,h),0.),a2=a*a,dn=nh*nh*(a2-1.)+1.,D=a2/(PI*dn*dn+1e-5),kk=(ru+1.)*(ru+1.)/8.,G=(nl/(nl*(1.-kk)+kk))*(nv/(nv*(1.-kk)+kk));vec3 F=F0+(1.-F0)*pow(1.-vh,5.);L+=T*c*nl*((1.-F)*(1.-me)*base/PI+min(D,40.)*G*F/(4.*nl*nv+.02));}
    vec3 F=F0+(1.-F0)*pow(1.-max(dot(n,v),0.),5.);float pf=clamp(max(F.r,max(F.g,F.b)),.08,.95);ro=p+n*.004;
    if(rnd()<pf){rd=normalize(reflect(rd,n)+esf(a*.9));if(dot(rd,n)<=0.)break;T*=F/pf;}else{rd=cosH(n);T*=base*(1.-me)/(1.-pf);}
    if(max(T.r,max(T.g,T.b))<.02)break;}
  return L;}
void main(){
  rs=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uSem*7919.)*26699u+1u;vec3 S=vec3(0);mat2 ry=rt(uCam.x),rx=rt(uCam.y),rz=rt(uCam.z);
  for(int s=0;s<SPP;s++){vec2 uv=((gl_FragCoord.xy-.5+vec2(rnd(),rnd()))*2.-uR)/uR.y;vec3 ro=vec3(0,0,5.2),rd=normalize(vec3(uv*uZoom,-5.2)),f=ro+rd*(uFoco/-rd.z);float a=rnd()*2.*PI,r=sqrt(rnd())*uLente;ro.xy+=vec2(cos(a),sin(a))*r;rd=normalize(f-ro);
    ro.xy*=rz;rd.xy*=rz;ro.yz*=rx;rd.yz*=rx;ro.xz*=ry;rd.xz*=ry;S+=min(traca(ro,rd),vec3(14.));}
  S/=float(SPP);saida=vec4(pow(S/(1.+S*.0),vec3(.4545))/3.,1.);}   // guarda até 3x acima do branco (o acabamento faz a curva de filme)
