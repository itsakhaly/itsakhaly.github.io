const bubbleMat = hex => new THREE.ShaderMaterial({
  transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  uniforms:{uColor:{value:new THREE.Color(hex)}, uAlpha:{value:0}, uGlow:{value:0}, uTime:{value:0}},
  vertexShader:`uniform float uTime; varying vec3 vN; varying vec3 vV;
    void main(){ vec3 p=position;
      p+=normal*(sin(uTime*1.4+position.y*3.1)*.018+sin(uTime*1.1+position.x*3.7)*.014);
      vec4 mv=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
  fragmentShader:`uniform vec3 uColor; uniform float uAlpha; uniform float uGlow; varying vec3 vN; varying vec3 vV;
    void main(){ float f=pow(1.-abs(dot(vN,vV)),2.2);
      vec3 irid=.5+.5*cos(6.2831*(f*1.3+vec3(0.,.33,.67)));
      vec3 L=normalize(vec3(-.5,.7,.6)); float spec=pow(max(dot(reflect(-L,vN),vV),0.),38.);
      vec3 c=uColor*(.13+uGlow*.12)+mix(uColor,irid,.35)*f*(1.25+uGlow*.8)+vec3(spec)*.9;
      gl_FragColor=vec4(c,(f*.85+.1+spec)*uAlpha); }`
});
