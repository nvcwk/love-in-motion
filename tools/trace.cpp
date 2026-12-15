#include <cmath>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <iostream>
#include <algorithm>
#include <vector>
using namespace std;
struct RGB {uint8_t r,g,b;};
constexpr int W=448,H=800;
RGB src[H][W];
enum Brush {Letters,Dot,Tile,Wing,Bead};
int brushAt(int f){
 if(f<305)return Letters;
 if(f<524)return Dot;
 if(f<537)return Tile;
 if(f<567)return Wing;
 if(f<626)return Bead;
 if(f<703)return Letters;
 if(f<752)return Tile;
 if(f<770)return Wing;
 if(f<791)return Bead;
 if(f<807)return Dot;
 if(f<950)return Letters;
 if(f<992)return Dot;
 if(f<1109)return Letters;
 if(f<1145)return Dot;
 if(f<1279)return Letters;
 if(f<1455)return Dot;
 return Letters;
}
void single(int n){putchar(n&255);}
void word(int n){single(n);single(n>>8);}
void fixed16(double v){word(round(v*64));}
double fract(double v){return v-floor(v);}
int main(){
 ifstream in("grid.tsv");string header;getline(in,header);
 int n=0;
 while (fread(src,1,sizeof src,stdin)==sizeof src){
  int f;double p,xo,yo,s,sx,sy;
  if(!(in>>f>>p>>xo>>yo>>s>>sx>>sy)||f!=n++)return 2;
  int mode=brushAt(f);
  if(mode==Wing){p=3;xo=yo=1.5;}
  if(mode==Bead && f<581){p=8.98;xo=2;yo=6.2;}
  if(mode==Letters && p<10 && (f<272||f>=1673||(f>=814&&f<830))){xo=6.55;yo=3.5;}
  if(f>=272 && f<305){xo=13;yo=12.8;}
  if(f>=878&&f<947){xo=6.55;yo=5.8;}
  if(f>=1479&&f<1599){xo=6.57;yo=5.95;}
  if(mode==Dot && f>=317&&f<345){xo=.85;yo=12.65;}
  // Preserve a stable lattice on clips whose apparent phase crosses the origin.
  xo=fract((xo+.5)/p)*p; yo=fract((yo+.5)/p)*p;
  const int cols=ceil((W-xo)/p+.35),rows=ceil((H-yo)/p+.35);
  single(mode); fixed16(p);fixed16(xo);fixed16(yo);word(cols);
  int skipped=0;
  auto skip=[&](){if(skipped>0){single(0);word(skipped);skipped=0;}};
  bool sparse=(mode==Letters&&(p>15||s>.20||f>=992&&f<1109||f>=1145&&f<1279));
  double reach=p*(mode==Dot?.275:mode==Wing?.49:mode==Bead?.36:mode==Tile?.40:.495);
  for(int j=0;j<rows;j++) for(int i=0;i<cols;i++){
   double x=xo+i*p,y=yo+j*p,red=0,green=0,blue=0,sum=0;
   int count=0,hi=0,hits=0;
   for(int v=max(0,int(ceil(y-reach-.5)));v<min(H,int(floor(y+reach-.5))+1);v++)
    for(int u=max(0,int(ceil(x-reach-.5)));u<min(W,int(floor(x+reach-.5))+1);u++){
     const auto &c=src[v][u];int peak=max({c.r,c.g,c.b});hi=max(hi,peak);
     double weight=(mode==Letters||mode==Bead)?peak*peak+.05:1;
     red+=weight*c.r;green+=weight*c.g;blue+=weight*c.b;
     hits+=peak>22;sum+=weight;count++;
    }
   if(count==0||hi<18||hits<max(1,int(count*(sparse?.025:.064)))){skipped++;continue;}
   double gain=mode==Letters?(sparse?1.36:1.095):mode==Bead?1.08:1.015;
   if (mode==Letters && !sparse && hits<.3*count)gain*=.8;
   auto ch=[&](double level){return clamp((int)round(level*gain/sum),0,255);};
   const int r=ch(red),g=ch(green),b=ch(blue);
   if(max({r,g,b})<20){skipped++;continue;}
   skip(); single(max(1,r));single(g);single(b);
  }
  single(0);word(0);
 }
 cerr<<n<<" particle frames processed"<<endl;
}
