// At most ten successful reservations per five-minute window, even across instances.
// A storage failure never disables the limit. Files are intentionally immutable.
export function createAdminLimiter({prefix,list,create,exists,limit=10,windowMs=300000}){
 return async (now=Date.now())=>{
  const base=prefix()+Math.floor(now/windowMs)+'/';
  const used=new Set(await list(base));
  for(let i=0;i<limit;i++){
   const path=base+String(i).padStart(2,'0')+'.json';
   if(used.has(path))continue;
   try{await create(path);return true;}
   catch(error){if(!await exists(path))throw error;}
  }
  return false;
 };
}
