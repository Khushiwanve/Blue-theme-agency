// /* river-shader.js
//    Responsive realistic ocean-blue river shader (riverbed, caustics, wet banks)
//    Desktop + Tablet + Mobile
// */
/* river-shader.js
   Big S-shaped slow-flowing river shader (deep emerald-teal water, mottled texture, soft sparkle, wet banks)
   Desktop + Tablet + Mobile
*/

window.RIVER_FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

#ifndef OCT
#define OCT 5
#endif

uniform vec2 R,ms;
uniform float dpr,sy,t,H,Wd,N,mv,P;

float hash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*.1031);
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}

vec2 hash22(vec2 p){
    return vec2(hash(p),hash(p+37.7));
}

float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);

    return mix(
        mix(hash(i),hash(i+vec2(1.,0.)),f.x),
        mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),
        f.y
    );
}

float fbm(vec2 p,int o){
    float v=0.,a=.5;

    for(int i=0;i<5;i++){
        if(i>=o||i>=OCT)break;
        v+=a*noise(p);
        p=p*2.03+17.1;
        a*=.5;
    }

    /* when OCT caps the octaves (phones), scale back up so brightness and contrast stay the same */
    return v*(1.-exp2(-float(o)))/(1.-exp2(-min(float(o),float(OCT))));
}

vec2 vor(vec2 p){
    vec2 g=floor(p),f=fract(p);
    float md=8.,id=0.;

    for(int j=-1;j<=1;j++){
        for(int i=-1;i<=1;i++){
            vec2 o=vec2(float(i),float(j));
            vec2 r=o+hash22(g+o)-f;
            float d=dot(r,r);

            if(d<md){
                md=d;
                id=hash(g+o);
            }
        }
    }

    return vec2(sqrt(md),id);
}

/* Smooth S-shaped river path: one clean sine sweep, plus a very gentle low-frequency drift.
   ORIGINAL sizes and shape. Only change: the bend length P (px) is a frozen uniform, not live page height,
   so the river can no longer slide when the page height changes while scrolling. */
float cx(float y){
    float u=y/P;
    float A=Wd*(Wd<700. ? .26 : .27);

    return Wd*.58
        +A*sin(3.14159*1.3*u+.5)
        +Wd*.02*sin(u*3.1+1.);
}

/* Responsive river width (bigger) */
float hw(float y){
    float u=y/P;

    float b=Wd<480.
        ? clamp(Wd*.17,84.,124.)
        : Wd<700.
        ? clamp(Wd*.15,90.,130.)
        : clamp(Wd*.085,86.,128.);

    /* slightly narrower at the bends */
    float middle=1.0-
        0.06*pow(abs(sin(3.14159*1.3*u+.5)),2.0);

    /* gentle width breathing */
    float elastic=
        .94
        +.07*sin(u*2.6+.5)
        +.025*sin(u*6.0+2.);

    return b*middle*elastic;
}

/* Slow, smooth water movement */
float rip(vec2 w){
    float a=fbm(
        vec2(w.x*.05,(w.y-t*6.)*.02),
        4
    );

    float b=fbm(
        vec2(w.x*.09+5.,(w.y-t*10.)*.04),
        3
    );

    return a*.8+b*.2;
}

void main(){

    vec2 p=vec2(
        gl_FragCoord.x/dpr,
        R.y-gl_FragCoord.y/dpr+sy
    );

    float c=cx(p.y);
    float h=hw(p.y);

    float sl=(cx(p.y+3.)-cx(p.y-3.))/6.;
    float off=(p.x-c)*inversesqrt(1.+sl*sl);

    float wob=
        (fbm(vec2(p.y*.015,sign(off)*3.+off*.01),3)-.5)*11.
        +(fbm(p*.04,2)-.5)*2.5;

    float sd=abs(off)-h+wob;

    vec3 cream=vec3(.953,.976,.996);

    /* bank: pearl base, faint aqua halo and a warm wet-sand band hugging the shore */
    vec3 bank=cream*(.975+.05*noise(p*.7));
    float sdp=max(sd,0.);
    bank=mix(bank,vec3(.70,.84,.97),exp(-sdp/42.)*.12);
    bank=mix(bank,vec3(.87,.84,.75),exp(-sdp/13.)*.42);
    bank*=1.-.07*exp(-sdp/9.);
    vec3 col=bank;

    if(sd<2.){

        float sw=min(sd,0.);

        float dn=clamp(
            -sw/h+(fbm(p*.02,3)-.5)*.35,
            0.,
            1.
        );

        vec2 w=vec2(off,p.y);
        float r0=rip(w);

        vec2 g=vec2(
            rip(w+vec2(1.5,0.))-r0,
            rip(w+vec2(0.,1.5))-r0
        )/1.5;

        vec3 n=normalize(vec3(-g*6.5,1.));

        vec2 md=p-ms;
        float dm=length(md);

        n.xy+=md/(dm+.001)
            *sin(dm*.4-t*3.)
            *exp(-dm*.025)
            *mv*.25;

        n=normalize(n);

        /* water: deep emerald-teal, mottled like aerial river photography */
        vec3 c1=vec3(.40,.64,.60);
        vec3 c2=vec3(.07,.45,.43);
        vec3 c3=vec3(.01,.28,.28);
        vec3 c4=vec3(.01,.17,.18);

        vec2 fl=vec2(off,p.y-t*5.);
        float m1=fbm(fl*vec2(.020,.012)+g*2.,4);
        float m2=fbm(fl*vec2(.060,.035)+vec2(7.,3.)+g*3.,4);
        float mott=m1*.65+m2*.35;

        float depth=smoothstep(0.,.25,dn);
        vec3 wc=mix(c1,c2,smoothstep(0.,.22,dn));
        wc=mix(wc,c3,smoothstep(.15,.7,dn)*.95);
        wc=mix(wc,c4,smoothstep(.50,.80,mott)*.6*depth);
        wc=mix(wc,c2*1.2,smoothstep(.42,.18,mott)*.5*depth);

        /* soft light-teal filaments swirling in the current */
        float rv=1.-abs(fbm(fl*vec2(.05,.03)+vec2(3.,9.)+g*4.,4)*2.-1.);
        rv=pow(rv,6.);
        wc+=vec3(.08,.30,.28)*rv*.5*(.4+.6*depth);

        col=wc;

        /* thin white sparkle streaks, sparse and slow */
        float sk=1.-abs(fbm(fl*vec2(.11,.035)+vec2(11.,5.)+g*6.,3)*2.-1.);
        float skm=smoothstep(.45,.7,fbm(fl*.05+9.,2));
        sk=smoothstep(.945,.997,sk)*(.25+.75*skm);
        col+=vec3(.90,1.,.97)*sk*.7;

        /* very gentle sky tint and soft highlight */
        col=mix(col,vec3(.45,.70,.68),clamp((1.-n.z)*2.5,0.,.12));

        float sp=pow(
            max(
                dot(
                    n,
                    normalize(
                        normalize(vec3(-.45,-.35,.8))
                        +vec3(0.,0.,1.)
                    )
                ),
                0.
            ),
            90.
        );

        col+=vec3(.85,1.,.95)*sp*.15;

        /* light shoreline rim */
        float fm=
            (1.-smoothstep(0.,8.,-sw))
            *(.35+.65*fbm(
                vec2(off*.12,(p.y-t*5.)*.06),
                3
            ));

        col=mix(
            col,
            vec3(.80,.90,.86),
            clamp(fm*.5,0.,.38)
        );

        col*=mix(.93,1.,smoothstep(0.,18.,-sw));

        /* antialiased shore line */
        col=mix(bank,col,smoothstep(1.6,-1.6,sd));

    }

    col*=1.-.04*smoothstep(
        .45,.7,
        fbm(p*.0015+vec2(t*.01,0.),3)
    );

    float pr=clamp(sy/max(H-R.y,1.),0.,1.);

    vec3 tn=mix(
        vec3(.97,.99,1.03),
        vec3(.99,.99,1.),
        smoothstep(0.,.5,pr)
    );

    tn=mix(
        tn,
        vec3(.94,.97,1.06),
        smoothstep(.6,1.,pr)
    );

    gl_FragColor=vec4(
        col*mix(vec3(1.),tn,.06),
        1.
    );
}`;
// /* river-shader.js
//    Big S-shaped slow-flowing river shader (light teal water, sandy riverbed, soft caustics, wet banks)
//    Desktop + Tablet + Mobile
// */

// window.RIVER_FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
// precision highp float;
// #else
// precision mediump float;
// #endif

// uniform vec2 R,ms;
// uniform float dpr,sy,t,H,Wd,N,mv;

// float hash(vec2 p){
//     vec3 q=fract(vec3(p.xyx)*.1031);
//     q+=dot(q,q.yzx+33.33);
//     return fract((q.x+q.y)*q.z);
// }

// vec2 hash22(vec2 p){
//     return vec2(hash(p),hash(p+37.7));
// }

// float noise(vec2 p){
//     vec2 i=floor(p),f=fract(p);
//     f=f*f*(3.-2.*f);

//     return mix(
//         mix(hash(i),hash(i+vec2(1.,0.)),f.x),
//         mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),
//         f.y
//     );
// }

// float fbm(vec2 p,int o){
//     float v=0.,a=.5;

//     for(int i=0;i<5;i++){
//         if(i>=o)break;
//         v+=a*noise(p);
//         p=p*2.03+17.1;
//         a*=.5;
//     }

//     return v;
// }

// vec2 vor(vec2 p){
//     vec2 g=floor(p),f=fract(p);
//     float md=8.,id=0.;

//     for(int j=-1;j<=1;j++){
//         for(int i=-1;i<=1;i++){
//             vec2 o=vec2(float(i),float(j));
//             vec2 r=o+hash22(g+o)-f;
//             float d=dot(r,r);

//             if(d<md){
//                 md=d;
//                 id=hash(g+o);
//             }
//         }
//     }

//     return vec2(sqrt(md),id);
// }

// /* Smooth S-shaped river path: one clean sine sweep, plus a very gentle low-frequency drift */
// float cx(float y){
//     float u=y/H*N;
//     float A=Wd*(Wd<700. ? .26 : .27);

//     return Wd*.58
//         +A*sin(3.14159*1.3*u+.5)
//         +Wd*.02*sin(u*3.1+1.);
// }

// /* Responsive river width (bigger) */
// float hw(float y){
//     float u=y/H*N;

//     float b=Wd<480.
//         ? clamp(Wd*.17,84.,124.)
//         : Wd<700.
//         ? clamp(Wd*.15,90.,130.)
//         : clamp(Wd*.085,86.,128.);

//     /* slightly narrower at the bends */
//     float middle=1.0-
//         0.06*pow(abs(sin(3.14159*1.3*u+.5)),2.0);

//     /* gentle width breathing */
//     float elastic=
//         .94
//         +.07*sin(u*2.6+.5)
//         +.025*sin(u*6.0+2.);

//     return b*middle*elastic;
// }

// /* Slow, smooth water movement */
// float rip(vec2 w){
//     float a=fbm(
//         vec2(w.x*.05,(w.y-t*6.)*.02),
//         4
//     );

//     float b=fbm(
//         vec2(w.x*.09+5.,(w.y-t*10.)*.04),
//         3
//     );

//     return a*.8+b*.2;
// }

// void main(){

//     vec2 p=vec2(
//         gl_FragCoord.x/dpr,
//         R.y-gl_FragCoord.y/dpr+sy
//     );

//     float c=cx(p.y);
//     float h=hw(p.y);

//     float sl=(cx(p.y+3.)-cx(p.y-3.))/6.;
//     float off=(p.x-c)*inversesqrt(1.+sl*sl);

//     float wob=
//         (fbm(vec2(p.y*.015,sign(off)*3.+off*.01),3)-.5)*11.
//         +(fbm(p*.04,2)-.5)*2.5;

//     float sd=abs(off)-h+wob;

//     vec3 cream=vec3(.949,.969,.980);

//     /* bank: pearl base, faint aqua halo and a warm wet-sand band hugging the shore */
//     vec3 bank=cream*(.975+.05*noise(p*.7));
//     float sdp=max(sd,0.);
//     bank=mix(bank,vec3(.66,.82,.88),exp(-sdp/42.)*.12);
//     bank=mix(bank,vec3(.87,.84,.75),exp(-sdp/13.)*.42);
//     bank*=1.-.07*exp(-sdp/9.);
//     vec3 col=bank;

//     if(sd<2.){

//         float sw=min(sd,0.);

//         float dn=clamp(
//             -sw/h+(fbm(p*.02,3)-.5)*.35,
//             0.,
//             1.
//         );

//         vec2 w=vec2(off,p.y);
//         float r0=rip(w);

//         vec2 g=vec2(
//             rip(w+vec2(1.5,0.))-r0,
//             rip(w+vec2(0.,1.5))-r0
//         )/1.5;

//         vec3 n=normalize(vec3(-g*6.5,1.));

//         vec2 md=p-ms;
//         float dm=length(md);

//         n.xy+=md/(dm+.001)
//             *sin(dm*.4-t*3.)
//             *exp(-dm*.025)
//             *mv*.25;

//         n=normalize(n);

//         /* water body: light aqua at the shore to soft teal mid-stream */
//         vec3 shallow=vec3(.72,.86,.82);
//         vec3 mid=vec3(.38,.66,.71);
//         vec3 deep=vec3(.20,.48,.60);
//         vec3 wc=mix(
//             mix(shallow,mid,smoothstep(0.,.45,dn)),
//             deep,
//             smoothstep(.45,1.,dn)
//         );

//         /* riverbed: fine sandy pebbles seen through the shallows */
//         vec2 pv=vor((w+g*24.)*.11);
//         vec3 bed=mix(
//             vec3(.80,.77,.66)*(.88+.22*pv.y),
//             vec3(.60,.62,.56),
//             smoothstep(.15,.85,pv.x)*.55
//         );

//         float vis=1.-smoothstep(
//             .0,.9,dn+(r0-.5)*.25
//         );

//         col=mix(wc,mix(bed,wc,.30),vis*.9);

//         /* soft sunlight caustics over the bed */
//         vec2 cv=vor((w+g*20.+vec2(0.,-t*3.))*.045);
//         float ca=pow(max(0.,1.-cv.x*1.55),3.);
//         col+=vec3(.85,.98,1.)*ca*vis*.20;

//         /* gentle sky reflection */
//         vec3 Rf=reflect(vec3(0.,0.,-1.),n);

//         float cl=smoothstep(
//             .45,.75,
//             fbm(Rf.xy*3.+vec2(t*.02,0.)+p*.0008,3)
//         );

//         col=mix(
//             col,
//             mix(vec3(.74,.88,.95),vec3(.95,.98,1.),cl),
//             clamp(.10+(1.-n.z)*4.,0.,.34)
//         );

//         float sp=pow(
//             max(
//                 dot(
//                     n,
//                     normalize(
//                         normalize(vec3(-.45,-.35,.8))
//                         +vec3(0.,0.,1.)
//                     )
//                 ),
//                 0.
//             ),
//             90.
//         );

//         col+=vec3(.95,.99,1.)*sp*.2;

//         /* soft shoreline foam */
//         float fm=
//             (1.-smoothstep(0.,9.,-sw))
//             *(.35+.65*fbm(
//                 vec2(off*.12,(p.y-t*6.)*.06),
//                 3
//             ));

//         col=mix(
//             col,
//             vec3(.97,.98,.97),
//             clamp(fm*.95,0.,.6)
//         );

//         col*=mix(.93,1.,smoothstep(0.,18.,-sw));

//         /* antialiased shore line */
//         col=mix(bank,col,smoothstep(1.6,-1.6,sd));

//     }

//     col*=1.-.04*smoothstep(
//         .45,.7,
//         fbm(p*.0015+vec2(t*.01,0.),3)
//     );

//     float pr=clamp(sy/max(H-R.y,1.),0.,1.);

//     vec3 tn=mix(
//         vec3(.97,.99,1.03),
//         vec3(.99,.99,1.),
//         smoothstep(0.,.5,pr)
//     );

//     tn=mix(
//         tn,
//         vec3(.94,.97,1.06),
//         smoothstep(.6,1.,pr)
//     );

//     gl_FragColor=vec4(
//         col*mix(vec3(1.),tn,.06),
//         1.
//     );
// }`;
// /* river-shader.js
//    Big S-shaped slow-flowing river shader (light teal water, sandy riverbed, soft caustics, wet banks)
//    Desktop + Tablet + Mobile
// */

// window.RIVER_FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
// precision highp float;
// #else
// precision mediump float;
// #endif

// uniform vec2 R,ms;
// uniform float dpr,sy,t,H,Wd,N,mv;

// float hash(vec2 p){
//     vec3 q=fract(vec3(p.xyx)*.1031);
//     q+=dot(q,q.yzx+33.33);
//     return fract((q.x+q.y)*q.z);
// }

// vec2 hash22(vec2 p){
//     return vec2(hash(p),hash(p+37.7));
// }

// float noise(vec2 p){
//     vec2 i=floor(p),f=fract(p);
//     f=f*f*(3.-2.*f);

//     return mix(
//         mix(hash(i),hash(i+vec2(1.,0.)),f.x),
//         mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),
//         f.y
//     );
// }

// float fbm(vec2 p,int o){
//     float v=0.,a=.5;

//     for(int i=0;i<5;i++){
//         if(i>=o)break;
//         v+=a*noise(p);
//         p=p*2.03+17.1;
//         a*=.5;
//     }

//     return v;
// }

// vec2 vor(vec2 p){
//     vec2 g=floor(p),f=fract(p);
//     float md=8.,id=0.;

//     for(int j=-1;j<=1;j++){
//         for(int i=-1;i<=1;i++){
//             vec2 o=vec2(float(i),float(j));
//             vec2 r=o+hash22(g+o)-f;
//             float d=dot(r,r);

//             if(d<md){
//                 md=d;
//                 id=hash(g+o);
//             }
//         }
//     }

//     return vec2(sqrt(md),id);
// }

// /* Smooth S-shaped river path: one clean sine sweep, plus a very gentle low-frequency drift */
// float cx(float y){
//     float u=y/H*N;
//     float A=Wd*(Wd<700. ? .26 : .27);

//     return Wd*.58
//         +A*sin(3.14159*1.3*u+.5)
//         +Wd*.02*sin(u*3.1+1.);
// }

// /* Responsive river width (bigger) */
// float hw(float y){
//     float u=y/H*N;

//     float b=Wd<480.
//         ? clamp(Wd*.17,84.,124.)
//         : Wd<700.
//         ? clamp(Wd*.15,90.,130.)
//         : clamp(Wd*.085,86.,128.);

//     /* slightly narrower at the bends */
//     float middle=1.0-
//         0.06*pow(abs(sin(3.14159*1.3*u+.5)),2.0);

//     /* gentle width breathing */
//     float elastic=
//         .94
//         +.07*sin(u*2.6+.5)
//         +.025*sin(u*6.0+2.);

//     return b*middle*elastic;
// }

// /* Slow, smooth water movement */
// float rip(vec2 w){
//     float a=fbm(
//         vec2(w.x*.05,(w.y-t*6.)*.02),
//         4
//     );

//     float b=fbm(
//         vec2(w.x*.09+5.,(w.y-t*10.)*.04),
//         3
//     );

//     return a*.8+b*.2;
// }

// void main(){

//     vec2 p=vec2(
//         gl_FragCoord.x/dpr,
//         R.y-gl_FragCoord.y/dpr+sy
//     );

//     float c=cx(p.y);
//     float h=hw(p.y);

//     float sl=(cx(p.y+3.)-cx(p.y-3.))/6.;
//     float off=(p.x-c)*inversesqrt(1.+sl*sl);

//     float wob=
//         (fbm(vec2(p.y*.015,sign(off)*3.+off*.01),3)-.5)*11.
//         +(fbm(p*.04,2)-.5)*2.5;

//     float sd=abs(off)-h+wob;

//     vec3 cream=vec3(.949,.969,.980);

//     /* bank: pearl base, faint aqua halo and a warm wet-sand band hugging the shore */
//     vec3 bank=cream*(.975+.05*noise(p*.7));
//     float sdp=max(sd,0.);
//     bank=mix(bank,vec3(.66,.82,.88),exp(-sdp/42.)*.12);
//     bank=mix(bank,vec3(.87,.84,.75),exp(-sdp/13.)*.42);
//     bank*=1.-.07*exp(-sdp/9.);
//     vec3 col=bank;

//     if(sd<2.){

//         float sw=min(sd,0.);

//         float dn=clamp(
//             -sw/h+(fbm(p*.02,3)-.5)*.35,
//             0.,
//             1.
//         );

//         vec2 w=vec2(off,p.y);
//         float r0=rip(w);

//         vec2 g=vec2(
//             rip(w+vec2(1.5,0.))-r0,
//             rip(w+vec2(0.,1.5))-r0
//         )/1.5;

//         vec3 n=normalize(vec3(-g*6.5,1.));

//         vec2 md=p-ms;
//         float dm=length(md);

//         n.xy+=md/(dm+.001)
//             *sin(dm*.4-t*3.)
//             *exp(-dm*.025)
//             *mv*.25;

//         n=normalize(n);

//         /* water body: light aqua at the shore to soft teal mid-stream */
//         vec3 shallow=vec3(.72,.86,.82);
//         vec3 mid=vec3(.38,.66,.71);
//         vec3 deep=vec3(.20,.48,.60);
//         vec3 wc=mix(
//             mix(shallow,mid,smoothstep(0.,.45,dn)),
//             deep,
//             smoothstep(.45,1.,dn)
//         );

//         /* riverbed: fine sandy pebbles seen through the shallows */
//         vec2 pv=vor((w+g*24.)*.11);
//         vec3 bed=mix(
//             vec3(.80,.77,.66)*(.88+.22*pv.y),
//             vec3(.60,.62,.56),
//             smoothstep(.15,.85,pv.x)*.55
//         );

//         float vis=1.-smoothstep(
//             .0,.9,dn+(r0-.5)*.25
//         );

//         col=mix(wc,mix(bed,wc,.30),vis*.9);

//         /* soft sunlight caustics over the bed */
//         vec2 cv=vor((w+g*20.+vec2(0.,-t*3.))*.045);
//         float ca=pow(max(0.,1.-cv.x*1.55),3.);
//         col+=vec3(.85,.98,1.)*ca*vis*.20;

//         /* gentle sky reflection */
//         vec3 Rf=reflect(vec3(0.,0.,-1.),n);

//         float cl=smoothstep(
//             .45,.75,
//             fbm(Rf.xy*3.+vec2(t*.02,0.)+p*.0008,3)
//         );

//         col=mix(
//             col,
//             mix(vec3(.74,.88,.95),vec3(.95,.98,1.),cl),
//             clamp(.10+(1.-n.z)*4.,0.,.34)
//         );

//         float sp=pow(
//             max(
//                 dot(
//                     n,
//                     normalize(
//                         normalize(vec3(-.45,-.35,.8))
//                         +vec3(0.,0.,1.)
//                     )
//                 ),
//                 0.
//             ),
//             90.
//         );

//         col+=vec3(.95,.99,1.)*sp*.2;

//         /* soft shoreline foam */
//         float fm=
//             (1.-smoothstep(0.,9.,-sw))
//             *(.35+.65*fbm(
//                 vec2(off*.12,(p.y-t*6.)*.06),
//                 3
//             ));

//         col=mix(
//             col,
//             vec3(.97,.98,.97),
//             clamp(fm*.95,0.,.6)
//         );

//         col*=mix(.93,1.,smoothstep(0.,18.,-sw));

//         /* antialiased shore line */
//         col=mix(bank,col,smoothstep(1.6,-1.6,sd));

//     }

//     col*=1.-.04*smoothstep(
//         .45,.7,
//         fbm(p*.0015+vec2(t*.01,0.),3)
//     );

//     float pr=clamp(sy/max(H-R.y,1.),0.,1.);

//     vec3 tn=mix(
//         vec3(.97,.99,1.03),
//         vec3(.99,.99,1.),
//         smoothstep(0.,.5,pr)
//     );

//     tn=mix(
//         tn,
//         vec3(.94,.97,1.06),
//         smoothstep(.6,1.,pr)
//     );

//     gl_FragColor=vec4(
//         col*mix(vec3(1.),tn,.06),
//         1.
//     );
// }`;
