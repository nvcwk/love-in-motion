// One instanced draw call per kind of plant. The second pass diffuses the
// brightest petals while preserving the fine detail of the flower centres.
window.createGarden = (canvas, images) => {
  const gl=canvas.getContext('webgl2',{
    alpha:false, antialias:false, depth:false, preserveDrawingBuffer:false
  });
  if (!gl) throw new Error('WebGL 2 unavailable');
  const {plantGarden,layers,fullScreen,background,vertex,fragment,composite}=Meadow;
  const garden=plantGarden();
  function program(vs,fs) {
    const p=gl.createProgram();
    for (const [src,type] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      gl.attachShader(p,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p,gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(p) || 'Shader link failed');
    }
    const uniforms={};
    for (const key of ['eye','view','lens','sky','pixel','plant']) {
      uniforms[key]=gl.getUniformLocation(p,key);
    }
    return cam=>{
      gl.useProgram(p);
      gl.uniform3fv(uniforms.eye,cam.eye);
      gl.uniform4fv(uniforms.view,cam.view);
      gl.uniform4fv(uniforms.lens,cam.lens);
      gl.uniform4fv(uniforms.sky,cam.sky);
      return uniforms;
    };
  }
  const sky=program(fullScreen,background), plants=program(vertex,fragment);
  const halo=program(fullScreen,composite);
  function texture(image) {
    const id=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,id);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if (image) {
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    return id;
  }
  const atlas={};
  for (const path of Object.keys(images)) atlas[path]=texture(images[path]);
  const target=gl.createFramebuffer(), depth=gl.createRenderbuffer(), frame=texture();
  const beds=Array.from({length:3},()=>{
    const vao=gl.createVertexArray(), buffer=gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(let i=0;i<2;i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);
      gl.vertexAttribDivisor(i,1);
    }
    gl.bindVertexArray(null);
    return {vao,buffer};
  });
  let width=0,height=0,last;
  function size(w,h) {
    width=w;
    height=h;
    gl.viewport(0,0,w,h);
    gl.bindTexture(gl.TEXTURE_2D,frame);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,frame,0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
      throw new Error('Offscreen rendering unavailable');
    last=null;
  }
  // Reuse the visible set until the camera approaches a tile boundary.
  function refresh(cam) {
    const state=[cam.eye[0],cam.eye[2],cam.view[1]*55,cam.lens[0]*16];
    if (last&&state.every((v,i)=>Math.abs(v-last[i])<.41)) return;
    last=state;
    for(const [i,{data,plant,sheet}] of layers(garden,cam).entries()) {
      const bed=beds[i];
      gl.bindBuffer(gl.ARRAY_BUFFER,bed.buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
      bed.plant=plant;
      bed.atlas=atlas[sheet];
      bed.count=data.length/8;
    }
  }
  return cam=>{
    if(width!==canvas.width||height!==canvas.height) size(canvas.width,canvas.height);
    refresh(cam);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    sky(cam);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.DEPTH_TEST);
    const u=plants(cam);
    for(const bed of beds) {
      gl.uniform1f(u.plant,bed.plant);
      gl.bindTexture(gl.TEXTURE_2D,bed.atlas);
      gl.bindVertexArray(bed.vao);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,bed.count);
    }
    gl.bindVertexArray(null);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,frame);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform2f(halo(cam).pixel,1/width,1/height);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
};
