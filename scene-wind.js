'use strict';

const sceneWind = (() => {
  const layersByImage = new WeakMap();
  const flora = new Image();
  flora.src = 'assets/flora-ambiente.webp';
  const floraCell = 64;

  function windAt(time,anchor) {
    return Math.sin(time*1.53-anchor*.014)*.64 +
      Math.sin(time*2.49-anchor*.023+.7)*.26 +
      Math.sin(time*.71-anchor*.007+1.2)*.22;
  }

  function trace(ctx,points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i=1;i<points.length;i++) ctx.lineTo(...points[i]);
    ctx.closePath();
  }

  function makeCanvas(width,height,read=false) {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    const context = surface.getContext('2d',{willReadFrequently:read});
    context.imageSmoothingEnabled = false;
    return context;
  }

  function separatedPixel(type,r,g,b) {
    const green = g>25 && g>=r*.96 && g-b>11 && (g-r>5 || g-b>23);
    const red = r>42 && r-g>19 && r>g*1.23 && r>=b*1.02;
    const pink = r>61 && b>49 && r-g>25 && b-g>12 && r>b*1.07;
    switch (type) {
      case 'tree': return green && (g>=r+4 || (g>=r && g-b>31));
      case 'banner': return red || (r>55 && r-g>11 && g>b*1.29);
      case 'flag': return green || red || pink || (r>78 && r-b>22) || (b>62 && b-r>26 && g>r*1.22);
      case 'awning': return green || (r>90 && r-g>10 && r-b>36);
      case 'curtain': return red || (green && g<158) || (r>52 && g>b*1.44 && r-g>6);
      default: return red || pink || green;
    }
  }

  function isPetal(r,g,b,palette) {
    if (palette==='cream') {
      return r>=151 && g>=134 && b>=105 && r-g<36 && g-b<45 && b<=g+12;
    }
    const scarlet = r>=103 && g<r*.54 && b>=g+3 && b<=r*.84;
    const pink = r>=104 && r-g>=48 && b-g>=13 && g<r*.51 && b<=r*1.12;
    const violet = palette==='violet' && r>=69 && r-g>25 && b-g>36 && b<=r*1.77;
    const orangeRed = palette==='warm' && r>=110 && g<r*.53 && g>=b*1.08 && r-b>=61;
    return scarlet || pink || violet || orangeRed;
  }

  function sprigKind(type,palette,r,g,b,seed) {
    if (type==='tree') {
      if (palette==='dry') return 3;
      if (palette==='tropical') return [2,11,10][seed%3];
      return g-b<31 ? 1 : [0,10,11][seed%3];
    }
    if (palette==='cream') return 7;
    if (palette==='violet' && b>r) return 6;
    if (palette==='warm' && g>b) return 8;
    return b>r*.35 ? [5,9,5][seed%3] : 4;
  }

  function findSprigs(img,[x,y,w,h,type,outline,palette]) {
    const width = Math.max(1,Math.ceil(w));
    const height = Math.max(1,Math.ceil(h*.68));
    const sample = makeCanvas(width,height,true);
    if (outline) {
      trace(sample,outline.map(([px,py])=>[px-x,(py-y)*height/h]));
      sample.clip();
    }
    sample.drawImage(img,x*img.naturalWidth/1000,y*img.naturalHeight/1000,
      w*img.naturalWidth/1000,h*img.naturalHeight/1000,0,0,width,height);
    let pixels;
    try { pixels = sample.getImageData(0,0,width,height).data; }
    catch (error) {
      if (error.name!=='SecurityError') throw error;
      return [];
    }
    const flower = type==='flower';
    const columns = Math.min(8,Math.max(2,Math.ceil(w/(flower?36:47))));
    const rows = Math.min(4,Math.max(1,Math.ceil(h/(flower?82:108))));
    const seeds = [];
    for (let row=0;row<rows;row++) for (let column=0;column<columns;column++) {
      const left = Math.floor(width*column/columns);
      const right = Math.floor(width*(column+1)/columns);
      const top = Math.floor(height*row/rows);
      const bottom = Math.floor(height*(row+1)/rows);
      const eligible = [];
      let totalX = 0;
      let totalY = 0;
      for (let py=top;py<bottom;py++) for (let px=left;px<right;px++) {
        const p = (py*width+px)*4;
        const r=pixels[p], g=pixels[p+1], b=pixels[p+2];
        const dry = palette==='dry' && r>=83 && r>g*1.07 && g>b*1.55;
        const lit = palette==='lamplight' && g>25 && g<130 && r<=g*1.38 && g>b*1.49 && g-b>12;
        const match = flower ? isPetal(r,g,b,palette) : dry || lit || separatedPixel(type,r,g,b);
        if (pixels[p+3]<230 || !match) continue;
        eligible.push(p);
        totalX += px;
        totalY += py;
      }
      const minimum = Math.max(3,Math.floor((right-left)*(bottom-top)*(flower?.023:.066)));
      if (eligible.length<minimum) continue;
      const middleX = totalX/eligible.length;
      const middleY = totalY/eligible.length;
      let closest = Infinity;
      let planted = eligible[0];
      for (const p of eligible) {
        const at = p/4;
        const distance = (at%width-middleX)**2+(Math.floor(at/width)-middleY)**2;
        if (distance>=closest) continue;
        planted = p;
        closest = distance;
      }
      const at = planted/4;
      const px = x+(at%width)*w/width;
      const py = y+Math.floor(at/width)*h/height;
      const n = Math.floor(px*17+py*13);
      seeds.push({x:px,y:py,art:sprigKind(type,palette,pixels[planted],pixels[planted+1],pixels[planted+2],n),
        phase:n*.127,size:.78+(n%11)*.044});
    }
    return seeds;
  }

  function drawFlora(ctx,art,x,y,size,time,phase,night,alpha=1,projection=null,loose=false) {
    if (!flora.complete || !flora.naturalWidth) return;
    const breeze = time ? windAt(time+phase*.018,phase*4) : 0;
    const detail = time ? Math.sin(time*(loose?3.4:2.7)+phase) : 0;
    const bend = loose ? detail*.73+breeze*.19 : detail*.13+breeze*.16;
    const width = loose ? .63+Math.abs(Math.cos(time*3.1+phase))*.37 : 1-detail*.085;
    ctx.save();
    ctx.translate(x,y);
    if (projection) ctx.scale(1/projection.a,1/projection.d);
    ctx.rotate(bend);
    ctx.scale(width,1);
    ctx.globalAlpha *= alpha;
    const atlasY = Math.floor(art/4)*floraCell+(night?256:0);
    ctx.drawImage(flora,(art%4)*floraCell,atlasY,floraCell,floraCell,-size*.5,-size*(loose?.5:.92),size,size);
    ctx.restore();
  }

  function makeLayer(img,[x,y,w,h,type,outline,palette]) {
    const scaleX = img.naturalWidth/1000;
    const scaleY = img.naturalHeight/1000;
    const pad = 4;
    const width = Math.max(1,Math.round(w*scaleX));
    const height = Math.max(1,Math.round(h*scaleY));
    const bounded = outline && (palette==='draped' || palette==='bounded');
    const crop = makeCanvas(width,height);
    if (bounded) {
      trace(crop,outline.map(([px,py])=>[(px-x)*scaleX,(py-y)*scaleY]));
      crop.clip();
      crop.drawImage(img,x*scaleX,y*scaleY,width,height,0,0,width,height);
      return {x,y,w,h,type,front:crop.canvas,outline,draped:palette==='draped'};
    }
    const sample = makeCanvas(width+2*pad,height,true);
    sample.drawImage(img,x*scaleX-pad,y*scaleY,width+2*pad,height,0,0,width+2*pad,height);
    if (outline) {
      trace(crop,outline.map(([px,py])=>[(px-x)*scaleX,(py-y)*scaleY]));
      crop.clip();
    }
    crop.drawImage(sample.canvas,pad,0,width,height,0,0,width,height);
    let source;
    let selected;
    try {
      source = sample.getImageData(0,0,width+2*pad,height);
      selected = crop.getImageData(0,0,width,height);
    } catch (error) {
      // Pages opened directly from disk can display the art but cannot read its pixels.
      if (error.name!=='SecurityError') throw error;
      return outline ? {x,y,w,h,type,front:crop.canvas} : null;
    }

    const repair = type==='banner' || Boolean(outline);
    const backdrop = repair ? makeCanvas(width,height) : null;
    const under = repair ? backdrop.createImageData(width,height) : null;
    const picked = new Uint8Array(width*height);
    const pixels = selected.data;
    for (let i=0, p=0;i<picked.length;i++,p+=4) {
      if (pixels[p+3]<128) continue;
      const r = pixels[p], g = pixels[p+1], b = pixels[p+2];
      if (outline || separatedPixel(type,r,g,b)) picked[i] = 1;
    }
    for (let i=0,p=3;i<picked.length;i++,p+=4) {
      if (!picked[i]) pixels[p] = 0;
    }
    if (!picked.some(value=>value!==0)) return null;

    if (under) {
      const spread = outline ? 2 : 0;
      for (let row=0;row<height;row++) restoreRow(row,spread);
      backdrop.putImageData(under,0,0);
    }
    crop.putImageData(selected,0,0);
    return { x,y,w,h,type,front:crop.canvas,back:backdrop?.canvas };

    function restoreRow(row,padding) {
      const start = row*width;
      const covered = padding ? new Uint8Array(width) : picked.subarray(start,start+width);
      for (let offset=-padding;padding && offset<=padding;offset++) {
        const from = row+offset;
        if (from<0 || from>=height) continue;
        for (let col=0;col<width;col++) {
          if (picked[from*width+col]) covered.fill(1,Math.max(0,col-padding),Math.min(width,col+padding+1));
        }
      }
      let col = 0;
      while (col<width) {
        if (!covered[col]) {
          col++;
          continue;
        }
        let end = col+1;
        while (end<width && covered[end]) end++;
        const stride = width+2*pad;
        const left = (row*stride+Math.max(0,col+pad-2))*4;
        const right = (row*stride+Math.min(stride-1,end+pad+1))*4;
        for (let j=col;j<end;j++) {
          const pixel = (row*width+j)*4;
          // A narrow sample of nearby stone or sky fills the uncovered area.
          const blend = outline ? 1 : (j-col+.5)/(end-col);
          for (let k=0;k<3;k++) {
            under.data[pixel+k] = source.data[left+k]*(1-blend)+source.data[right+k]*blend;
          }
          under.data[pixel+3] = 255;
        }
        col = end;
      }
    }
  }

  function stripPositions(x,y,w,h,type,time,flag,draped) {
    const flex = flag ? Math.min(24,h*.17) : type==='banner' ? Math.min(16,w*.31) :
      draped ? 5.8 : type==='bag' ? 4.8 : 7.5;
    const breeze = windAt(time,x);
    return position => {
      // The gabinete curtains are held in place by their tiebacks.
      const anchor = type==='curtain' && draped ? Math.min(1,Math.abs(position-.60)*5) : 1;
      const free = position**1.28*anchor;
      const cadence = time*(flag?4.0:2.7)-position*(flag?7.2:3.9)+x*.016;
      const bend = free*flex*(.56*breeze+.45*Math.sin(cadence)+.17*Math.sin(cadence*1.66+.4));
      const tuck = free*flex*(.19*Math.cos(cadence+.6)+.13*Math.sin(time*1.4+x*.018));
      return flag ? [x+w*position+tuck,y+bend] : [x+bend,y+h*position+tuck*.47];
    };
  }

  function paintLayer(ctx,layer,time,base) {
    const {x,y,w,h,type,front,back,outline,draped} = layer;
    const flag = type==='flag' && !draped;
    if (outline) {
      // Keep the moving folds inside the fabric's stationary outline.
      ctx.save();
      trace(ctx,outline);
      ctx.clip();
    }
    if (back) {
      ctx.globalAlpha = base;
      ctx.drawImage(back,x,y,w,h);
    }
    ctx.globalAlpha = base*(back?1:.86);
    const pose = stripPositions(x,y,w,h,type,time,flag,draped);
    const textureSize = flag ? front.width : front.height;
    const stripCount = Math.max(1,Math.min(flag?23:17,Math.ceil(textureSize/3)));
    let [prevX,prevY] = pose(0);
    for (let i=0;i<stripCount;i++) {
      const start = Math.round((flag?front.width:front.height)*i/stripCount);
      const end = Math.round((flag?front.width:front.height)*(i+1)/stripCount);
      const [nextX,nextY] = pose((i+1)/stripCount);
      if (flag) {
        ctx.save();
        ctx.transform(1,(nextY-prevY)/Math.max(.4,nextX-prevX),0,1,prevX,prevY);
        ctx.drawImage(front,start,0,end-start,front.height,0,0,Math.max(.4,nextX-prevX)+.15,h);
        ctx.restore();
      } else {
        ctx.save();
        ctx.transform(1,0,(nextX-prevX)/Math.max(.4,nextY-prevY),1,prevX,prevY);
        ctx.drawImage(front,0,start,front.width,end-start,0,0,w,Math.max(.4,nextY-prevY)+.22);
        ctx.restore();
      }
      prevX = nextX;
      prevY = nextY;
    }
    if (outline) ctx.restore();
  }

  function draw(ctx,img,designs,time,base,visible,night=false) {
    let layers = layersByImage.get(img);
    if (!layers) layersByImage.set(img,layers=new Map());
    const projection = ctx.getTransform();
    for (const design of designs) {
      const [x,y,w,h,type] = design;
      if (x+w+28<visible.left || x-28>visible.right || y+h+30<visible.top || y-30>visible.bottom) continue;
      if (type==='flower' || type==='tree') {
        if (!flora.complete || !flora.naturalWidth) continue;
        if (!layers.has(design)) layers.set(design,findSprigs(img,design));
        const size = type==='tree' ? Math.max(9,Math.min(20,h*projection.d*.15)) :
          Math.max(6,Math.min(17,Math.min(w*projection.a,h*projection.d)*.41));
        ctx.globalAlpha = base;
        for (const sprig of layers.get(design)) {
          if (sprig.x+20<visible.left || sprig.x-20>visible.right || sprig.y+35<visible.top || sprig.y-35>visible.bottom) continue;
          const height = size*sprig.size;
          drawFlora(ctx,sprig.art,sprig.x,sprig.y+height*.39/projection.d,height,time,sprig.phase,night,.84,projection);
        }
        continue;
      }
      if (!layers.has(design)) layers.set(design,makeLayer(img,design));
      const layer = layers.get(design);
      if (layer) paintLayer(ctx,layer,time,base);
    }
    ctx.globalAlpha = base;
  }

  return { draw, drawFlora, windAt, flora };
})();
