export const art={};
export const loaded=typeof Image==='undefined'?Promise.resolve():Promise.all(['tiger','afterglow','asphalt','lounge'].map(async name=>{
 const i=new Image();i.src=name+'.webp';
 try{await i.decode();art[name]=i}catch{}
}));
