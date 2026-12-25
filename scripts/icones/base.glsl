#version 300 es
// Forja dos ícones (25/12): cada peça é uma forma contínua (distância até a superfície) iluminada como nas pinturas do jogo.
// O desenho de cada ícone entra na marca lá embaixo, com a função  vec2 mapa(vec3 p)  → (distância, número do material).
precision highp float;
uniform vec2 uR; uniform vec2 uJ; uniform vec3 uCam; uniform float uZoom; uniform float uSoLuz; uniform vec3 uBorda; uniform vec3 uCor[8]; uniform vec4 uMat[8]; uniform vec3 uBrilho[8];
out vec4 saida;
#define PI 3.14159265
// ---------------- formas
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
float co(vec3 p,float r,float h){vec2 q=vec2(length(p.xz),p.y);float d=dot(q,normalize(vec2(h,r)))-r*h/length(vec2(h,r));return max(d,-p.y);}   // cone de pé: base em y=0
float ch(vec3 p,vec3 a,vec3 b,vec3 c,float r0,float r1){float d=9.;vec3 u=a;for(int i=1;i<=9;i++){float t=float(i)/9.;vec3 v=mix(mix(a,b,t),mix(b,c,t),t);d=min(d,cc(p,u,v,mix(r0,r1,t-.111),mix(r0,r1,t)));u=v;}return d;}   // chifre, raiz, cipó
float link(vec3 p,float l,float R,float r){vec3 q=vec3(p.x,max(abs(p.y)-l,0.),p.z);return length(vec2(length(q.xy)-R,q.z))-r;}
float ex(float d,float z,float h,float r){vec2 w=vec2(d,abs(z)-h)+r;return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
float lam(vec3 p,float w,float t){return (abs(p.x)/w+abs(p.z)/t-1.)*w*t/length(vec2(w,t));}   // corte de lâmina em losango
vec2 pol(vec2 p,float n){float a=atan(p.x,p.y),s=2.*PI/n;a=mod(a+s*.5,s)-s*.5;return length(p)*vec2(sin(a),cos(a));}   // repete em volta: a cópia fica em +y
float risco(float d,float l,float larg,float prof){return max(d,min(larg-abs(l),d+prof));}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// correntes: elos em volta de y (raio R) ou ao longo de uma reta
float elosA(vec3 p,float R,float n,float t){float s=2.*PI/n,a=atan(p.x,p.z),d=9.;float k0=floor(a/s);for(int i=0;i<2;i++){float k=k0+float(i),c=k*s;vec3 q=p;q.xz*=rt(c);q.z-=R;float par=mod(k,2.);if(par>.5)q.yz*=rt(PI*.5);d=min(d,link(q.yxz,t*1.05,t,t*.36));}return d;}
float elosR(vec3 p,vec3 a,vec3 b,float t){vec3 y=normalize(b-a),x=normalize(cross(y,vec3(.13,.2,1.))),z=cross(x,y);vec3 q=p-a;q=vec3(dot(q,x),dot(q,y),dot(q,z));float L=length(b-a),s=t*2.75,k0=floor(q.y/s),d=9.;for(int i=0;i<2;i++){float k=clamp(k0+float(i),0.,floor(L/s));vec3 r=q-vec3(0,k*s,0);if(mod(k,2.)>.5)r.xz=r.zx;d=min(d,link(r,t*.8,t,t*.34));}return d;}
// ---------------- ruído
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float no(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return no(p)*.5+no(p*2.03+7.)*.27+no(p*4.1+3.)*.15+no(p*8.3)*.08;}
vec2 vo(vec3 x){vec3 i=floor(x),f=fract(x);float a=9.,b=9.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int l=-1;l<=1;l++){vec3 g=vec3(l,j,k),o=vec3(h1(i+g),h1(i+g+31.),h1(i+g+57.));vec3 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
//ITEM//
// ---------------- luz
vec3 nor(vec3 p){vec2 e=vec2(1,-1)*.0016;return normalize(e.xyy*mapa(p+e.xyy).x+e.yyx*mapa(p+e.yyx).x+e.yxy*mapa(p+e.yxy).x+e.xxx*mapa(p+e.xxx).x);}
float som(vec3 p,vec3 l){float r=1.,t=.03;for(int i=0;i<22;i++){float d=mapa(p+l*t).x;r=min(r,9.*d/t);t+=clamp(d,.025,.16);if(r<.01||t>2.2)break;}return clamp(r,0.,1.);}
float oca(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=5;i++){float h=.045*float(i);o+=(h-mapa(p+n*h).x)*s;s*=.72;}return clamp(1.-1.5*o,0.,1.);}
vec3 ceu(vec3 r,float ru){   // estúdio: caixa de luz em cima à esquerda, tira de lado, chão escuro
  float up=r.y*.5+.5;vec3 c=mix(vec3(.028,.024,.04),vec3(.30,.33,.42),smoothstep(mix(.47,.2,ru),mix(.56,1.,ru),up));c+=vec3(.10,.085,.075)*smoothstep(.3,.0,up);float k=mix(26.,3.,ru);
  c+=vec3(1.5,1.36,1.15)*pow(max(dot(r,normalize(vec3(-.55,.72,.45))),0.),k)*mix(2.6,.75,ru);c+=vec3(.55,.68,1.)*pow(max(dot(r,normalize(vec3(.9,.12,.35))),0.),k*1.4)*mix(1.5,.4,ru);c+=uBorda*pow(max(dot(r,normalize(vec3(.35,.1,-.95))),0.),max(2.,k*.5))*mix(1.6,.6,ru);return c;}
void main(){
  vec2 uv=((gl_FragCoord.xy+uJ)*2.-uR)/uR.y;vec3 ro=vec3(0,0,5.2),rd=normalize(vec3(uv*uZoom,-5.2));
  mat2 ry=rt(uCam.x),rx=rt(uCam.y),rz=rt(uCam.z);ro.xy*=rz;rd.xy*=rz;ro.yz*=rx;rd.yz*=rx;ro.xz*=ry;rd.xz*=ry;
  float t=2.6;vec2 h=vec2(1.,-1.);bool hit=false;for(int i=0;i<150;i++){h=mapa(ro+rd*t);if(h.x<.0012){hit=true;break;}t+=h.x*.72;if(t>8.)break;}
  if(!hit){saida=vec4(0);return;}
  vec3 p=ro+rd*t,n=nor(p),v=-rd;int m=int(h.y+.5);vec3 base=uCor[m],em=uBrilho[m];float me=uMat[m].x,ru=uMat[m].y,tipo=uMat[m].z,fino=uMat[m].w;
  float f1=fb(p*5.*fino),f2=fb(p*17.*fino+4.),conv=clamp((mapa(p-n*.045).x+.045)*18.,0.,1.),conc=clamp((.07-mapa(p+n*.07).x)*11.,0.,1.);
  /* superfícies: 0 metal batido, 1 rachado com fogo dentro, 2 céu de estrelas, 3 porcelana com veios de ouro, 4 osso, 5 couro, 6 papel, 7 pano, 8 madeira, 9 gema, 10 pele viva, 11 pedra, 12 gelo */
  vec3 luzP=em;
  if(tipo<.5){base*=.5+.86*f1;base=mix(base,base*2.1+.06,conv*.9);base*=1.-.45*conc;ru=clamp(ru+(f2-.5)*.35,.08,1.);n=normalize(n+(vec3(no(p*31.),no(p*31.+9.),no(p*31.+17.))-.5)*.13);}
  else if(tipo<1.5){vec2 c=vo(p*3.4*fino+f1*.7);float man=smoothstep(.36,.62,fb(p*1.9*fino+11.)),r=smoothstep(.075,.0,c.y-c.x)*man,r2=smoothstep(.26,.0,c.y-c.x)*man;base*=.42+.95*f1;base=mix(base,base*2.1+.05,conv*.85);luzP=em*(r*2.6+r2*.28);base*=1.-r;}
  else if(tipo<2.5){vec3 q=p*7.*fino;float s=0.;for(int i=0;i<3;i++){vec3 g=floor(q),o=vec3(h1(g),h1(g+7.),h1(g+13.));float d=length(fract(q)-.15-.7*o);s+=smoothstep(.13,.0,d)*step(.45,h1(g+3.));q=q*1.7+5.;}float neb=smoothstep(.42,.8,fb(p*2.1+1.));base=mix(base*(.6+.6*f1),em*.5,neb*.55);luzP=vec3(.9,.92,1.)*s*1.5+em*neb*.28;}
  else if(tipo<3.5){vec2 c=vo(p*2.1*fino+f1*.45);float r=smoothstep(.042,.012,c.y-c.x)*smoothstep(.34,.52,fb(p*1.7+3.));base*=.84+.26*f1;base=mix(base,vec3(.95,.66,.2),r);me=mix(me,.9,r);ru=mix(ru,.25,r);luzP=em*r*.45;}
  else if(tipo<4.5){base*=.6+.62*f1;base=mix(base,base*vec3(.5,.36,.24),conc*.75);base*=1.-.35*smoothstep(.52,.72,fb(p*vec3(9.,3.,9.)*fino));}
  else if(tipo<5.5){float g=vo(p*9.*fino).x;base*=.62+.45*f1+.3*g;base=mix(base,base*1.8+.03,conv*.75);n=normalize(n+(vec3(no(p*22.),no(p*22.+5.),no(p*22.+11.))-.5)*.3);}
  else if(tipo<6.5){base*=.78+.35*f1;float l=smoothstep(.35,.5,abs(fract(p.y*8.5*fino)-.5))*step(.32,no(vec3(p.x*16.*fino,floor(p.y*8.5*fino),2.)));base=mix(base,base*.38,l*.6);base=mix(base,base*vec3(.72,.52,.32),smoothstep(.55,.8,f1)*.6);}
  else if(tipo<7.5){base*=.7+.5*f1;base*=.94+.1*sin(p.x*70.*fino)*sin(p.y*70.*fino)+.22*(no(vec3(p.x*7.,p.y*2.,p.z*7.)*fino)-.5);base=mix(base,base*1.5,conv*.6);}
  else if(tipo<8.5){float a=no(vec3(p.x*18.,p.y*2.6,p.z*18.)*fino);base*=.5+.75*a;base=mix(base,base*1.6,conv*.6);}
  else if(tipo<9.5){float fr=pow(1.-max(dot(n,v),0.),2.);vec3 q=p+rd*.16;float in1=fb(q*4.*fino),fac=pow(max(dot(reflect(rd,n),normalize(vec3(-.4,.7,.5))),0.),22.);base=base*(.28+.9*in1)+em*.18;luzP=em*(.22+.85*pow(in1,2.)*1.6+.5*(1.-fr))+vec3(1.)*fac*.75;ru=.06;}
  else if(tipo<10.5){base*=.66+.6*f1;base=mix(base,base*vec3(1.35,.55,.5),smoothstep(.5,.75,f2)*.5);luzP=em*(.3+.7*f1);ru*=.8;}
  else if(tipo<11.5){vec2 c=vo(p*2.6*fino);base*=.55+.7*f1;base*=.55+.45*smoothstep(.02,.12,c.y-c.x);base=mix(base,base*1.5+.03,conv*.6);n=normalize(n+(vec3(no(p*14.),no(p*14.+5.),no(p*14.+11.))-.5)*.35);}
  else {float in1=fb((p+rd*.22)*3.4*fino),in2=smoothstep(.45,.75,fb((p+rd*.1)*7.*fino+4.));base=base*(.35+.9*in1)+vec3(.35,.42,.5)*in2*.5;base=mix(base,base*1.8+.12,conv*.8);luzP=em*(.05+.55*in1*in1)+conv*.12*em;ru=.07;}
  if(uSoLuz>.5){float l=max(luzP.r,max(luzP.g,luzP.b));saida=vec4(luzP*smoothstep(.12,.5,l),1.);return;}
  float ao=oca(p,n);vec3 L1=normalize(vec3(-.55,.78,.62)),L2=normalize(vec3(.85,.15,.5)),L3=normalize(vec3(.55,.35,-.8)),L4=normalize(vec3(-.8,.1,-.6));
  float s1=som(p+n*.012,L1),d1=max(dot(n,L1),0.)*s1,d2=max(dot(n,L2),0.),fr=pow(1.-max(dot(n,v),0.),4.);
  vec3 dif=base*(1.-me)*(vec3(2.25,2.08,1.82)*d1+vec3(.42,.52,.75)*d2+mix(vec3(.13,.11,.16),vec3(.34,.35,.42),n.y*.5+.5)*ao);
  vec3 F=mix(vec3(.045),base,me);F+=(1.-F)*fr*(1.-ru)*.8;vec3 r=reflect(rd,n);vec3 esp=ceu(r,ru)*F*mix(.45,1.,ao)*mix(.55,1.,s1*.6+.4);
  vec3 hv=normalize(L1+v);float gl=pow(max(dot(n,hv),0.),mix(260.,9.,ru))*mix(3.2,.5,ru);esp+=F*gl*s1*vec3(1.,.95,.86);
  float bo=pow(1.-max(dot(n,v),0.),2.6);vec3 rim=uBorda*(bo*smoothstep(-.15,.6,dot(n,L3))*2.1+bo*smoothstep(.0,.8,dot(n,L4))*1.1)*mix(.5,1.,ao);
  vec3 c=dif+esp+rim*(.35+.65*max(max(base.r,base.g),base.b))+luzP*1.15;c*=mix(vec3(.62,.55,.66),vec3(1.),smoothstep(-.1,1.,ao));
  c=c*(1.+c*.12)/(1.+c*.62);c=pow(max(c,0.),vec3(.4545));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.16);c=clamp((c-.5)*1.12+.5,0.,1.);saida=vec4(c,1.);}
