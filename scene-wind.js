'use strict';

const sceneWind = (() => {
  const layersByImage = new WeakMap();
  const planterTops = new WeakMap();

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

  function tracePetals(mask,width,height) {
    // Keep connected patches of pigment. Single pixels on the surrounding
    // masonry and compression flecks have no visible shape to animate.
    const queue = new Int32Array(mask.length);
    for (let start=0;start<mask.length;start++) {
      if (mask[start]!==1) continue;
      mask[start] = 2;
      queue[0] = start;
      let read = 0;
      let count = 1;
      while (read<count) {
        const at = queue[read++];
        const x = at%width;
        const y = Math.floor(at/width);
        for (let row=Math.max(0,y-1);row<=Math.min(height-1,y+1);row++) {
          for (let col=Math.max(0,x-1);col<=Math.min(width-1,x+1);col++) {
            const next = row*width+col;
            if (mask[next]!==1) continue;
            mask[next] = 2;
            queue[count++] = next;
          }
        }
      }
      if (count<4) for (let i=0;i<count;i++) mask[queue[i]] = 0;
    }
  }

  function makeLayer(img,[x,y,w,h,type,outline,palette]) {
    const scaleX = img.naturalWidth/1000;
    const scaleY = img.naturalHeight/1000;
    const pad = 4;
    const width = Math.max(1,Math.round(w*scaleX));
    const height = Math.max(1,Math.round(h*scaleY));
    const flower = type==='flower';
    const boundedFlag = type==='flag' && (palette==='draped' || palette==='bounded');
    const crop = makeCanvas(width,height);
    if (boundedFlag) {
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
      return outline && !flower ? {x,y,w,h,type,front:crop.canvas} : null;
    }

    const repair = flower || type==='banner' || Boolean(outline);
    const backdrop = repair ? makeCanvas(width,height) : null;
    const under = repair ? backdrop.createImageData(width,height) : null;
    const picked = new Uint8Array(width*height);
    const pixels = selected.data;
    for (let i=0, p=0;i<picked.length;i++,p+=4) {
      if (pixels[p+3]<128) continue;
      const r = pixels[p], g = pixels[p+1], b = pixels[p+2];
      if (flower ? isPetal(r,g,b,palette) : outline || separatedPixel(type,r,g,b)) picked[i] = 1;
    }
    if (flower) tracePetals(picked,width,height);
    for (let i=0,p=3;i<picked.length;i++,p+=4) {
      if (!picked[i]) pixels[p] = 0;
    }
    if (!picked.some(value=>value!==0)) return null;

    if (under) {
      const spread = outline && !flower ? 2 : 0;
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
          const blend = outline && !flower ? 1 : (j-col+.5)/(end-col);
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
    const foliage = type==='tree' || type==='flower' || type==='planter';
    const flex = flag ? Math.min(24,h*.17) : type==='banner' ? Math.min(16,w*.31) :
      draped ? 5.8 : type==='flower' ? 5.2 : type==='tree' ? 7.4 : type==='planter' ? 5.1 : type==='bag' ? 4.8 : 7.5;
    const breeze = windAt(time,x);
    return position => {
      // Flags are tied to a mast. Drapes hang from a bar. Plants bend from their base.
      const free = (foliage ? 1-position : position)**1.28;
      const cadence = time*(flag?4.0:2.7)-position*(flag?7.2:3.9)+x*.016;
      const bend = free*flex*(.56*breeze+.45*Math.sin(cadence)+.17*Math.sin(cadence*1.66+.4));
      const tuck = free*flex*(.19*Math.cos(cadence+.6)+.13*Math.sin(time*1.4+x*.018));
      return flag ? [x+w*position+tuck,y+bend] : [x+bend,y+h*position+tuck*.47];
    };
  }

  function paintLayer(ctx,layer,time,base) {
    const {x,y,w,h,type,front,back,outline,draped} = layer;
    const flag = type==='flag' && !draped;
    const foliage = type==='tree' || type==='flower';
    if (outline) {
      // Moving folds stay within the visible fabric. The mast, mural and
      // window reflections in the Assembly remain on the original plane.
      ctx.save();
      trace(ctx,outline);
      ctx.clip();
    }
    if (back) {
      ctx.globalAlpha = base;
      ctx.drawImage(back,x,y,w,h);
    }
    ctx.globalAlpha = base*(back?1:foliage?.89:.86);
    const pose = stripPositions(x,y,w,h,type,time,flag,draped);
    const textureSize = flag ? front.width : front.height;
    const stripCount = Math.max(1,Math.min(flag?23:foliage?13:17,Math.ceil(textureSize/3)));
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

  function draw(ctx,img,designs,time,base,visible) {
    let layers = layersByImage.get(img);
    if (!layers) layersByImage.set(img,layers=new Map());
    for (const design of designs) {
      const [x,y,w,h] = design;
      if (x+w+28<visible.left || x-28>visible.right || y+h+30<visible.top || y-30>visible.bottom) continue;
      if (!layers.has(design)) layers.set(design,makeLayer(img,design));
      const layer = layers.get(design);
      if (layer) paintLayer(ctx,layer,time,base);
    }
    ctx.globalAlpha = base;
  }

  function drawPlanter(ctx,img,sx,sy,x,y,w,h,cut,time,phase) {
    let front = planterTops.get(img);
    if (!front) {
      const crop = makeCanvas(256,cut);
      crop.drawImage(img,sx,sy,256,cut,0,0,256,cut);
      front = crop.canvas;
      planterTops.set(img,front);
    }
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(w/256,h/224);
    ctx.drawImage(img,sx,sy+cut,256,224-cut,0,cut,256,224-cut);
    paintLayer(ctx,{x:0,y:0,w:256,h:cut,type:'planter',front},time+phase,ctx.globalAlpha);
    ctx.restore();
  }

  return { draw, drawPlanter, windAt };
})();
