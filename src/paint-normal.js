// A single pass when the model loads. Average lighting across gentle curves,
// keeping sharp creases, seams, vertex positions, skinning and silhouettes intact.
export function softenNormals(g) {
  const normal=g.attributes.normal, indices=g.index.array;
  const v=normal.array, sum=new Float32Array(v.length);
  function edge(i,j) {
    i*=3; j*=3;
    const dot=(v[i]*v[j]+v[i+1]*v[j+1]+v[i+2]*v[j+2])/(127*127);
    if (dot < .66) return;
    const w=(dot-.66)*.39;
    for(let k=0;k<3;k++){
      const d=(v[j+k]-v[i+k])*w;
      sum[i+k]+=d; sum[j+k]-=d;
    }
  }
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2];
    edge(a,b);edge(b,c);edge(c,a);
  }
  for(let i=0;i<v.length;i+=3){
    const scale=Math.min(.45,15/(Math.hypot(sum[i],sum[i+1],sum[i+2])||1));
    const x=v[i]+sum[i]*scale,y=v[i+1]+sum[i+1]*scale,z=v[i+2]+sum[i+2]*scale;
    const k=127/(Math.hypot(x,y,z)||1);
    v[i]=Math.round(x*k);v[i+1]=Math.round(y*k);v[i+2]=Math.round(z*k);
  }
}
