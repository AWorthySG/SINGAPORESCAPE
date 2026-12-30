// Each body section is [height, half-width, nose, tail, corner radius, enamel].
// Blend the normals along both curves. Keep a sharp transition at the sills.
export function shell(m,stations,steps=5){
  const last=stations.length-1;
  let prev;
  for(let i=0;i<=last;i++){
    const band=stations[i],a=stations[Math.max(i-1,0)],b=stations[Math.min(i+1,last)];
    const row=[];
    for(let corner=0;corner<4;corner++){
      const side=corner<2?1:-1,end=corner===0||corner===3?1:-1;
      for(let s=0;s<=steps;s++){
        const angle=(corner+s/steps)*Math.PI/2,u=Math.sin(angle),v=Math.cos(angle);
        const x=r=>side*r[1]+r[4]*(u-side),z=r=>end*r[end===1?2:3]+r[4]*(v-end);
        const slope=((x(a)-x(b))*u+(z(a)-z(b))*v)/(b[0]-a[0]);
        row.push([x(band),band[0],z(band),u,slope,v,band[5]]);
      }
    }
    if(prev)for(let j=0;j<row.length;j++){
      const k=(j+1)%row.length;
      m.vertex(...prev[j]);m.vertex(...prev[k]);m.vertex(...row[k]);
      m.vertex(...prev[j]);m.vertex(...row[k]);m.vertex(...row[j]);
    }
    if(i===0||i===last){
      const p=i?1:-1;
      for(let j=0;j<row.length;j++){
        const k=(j+row.length+p)%row.length;
        m.vertex(0,band[0],(band[2]-band[3])*.5,0,p,0,band[5]);
        m.vertex(row[j][0],band[0],row[j][2],0,p,0,band[5]);
        m.vertex(row[k][0],band[0],row[k][2],0,p,0,band[5]);
      }
    }
    prev=row;
  }
}

