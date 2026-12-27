// Labels for read-only work studies in the Skills tab and Harbour Gallery.
export const fieldMoves={
  tree:['woodcut','Chop'],rock:['mine','Mine'],forage:['forage','Pick'],garden:['forage','Harvest'],
  raincap:['forage','Pick'],hunt:['hunt','Track'],reclaim:['forage','Search'],dig:['excavate','Dig'],dive:['dive','Dive'],
};
export const fieldPeriod=4.36;
export const recovers=d=>!d.endless&&(d.type==='tree'?d.depleteChance>0:['rock','reclaim','garden','hunt','forage'].includes(d.type));
